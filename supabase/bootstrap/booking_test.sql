-- Test-only upgrade for the reduced mentorshape_app schema.
begin;
set local search_path = mentorshape_app, pg_catalog;
set local lock_timeout = '5s';
alter table mentor_offers add column payment_required boolean not null default false,
  add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now();
alter table profiles add column timezone text not null default 'UTC';
alter table goals add column current_challenges text, add column motivation text;
ALTER TABLE mentorshape_app.collaborations 
  ADD COLUMN IF NOT EXISTS offer_id UUID REFERENCES mentorshape_app.mentor_offers(id),
  ADD COLUMN IF NOT EXISTS request_message TEXT,
  ADD COLUMN IF NOT EXISTS response_message TEXT,
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES mentorshape_app.profiles(id),
  ADD COLUMN IF NOT EXISTS cancellation_reason TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
alter table collaborations add check (mentor_profile_id <> mentee_profile_id);
create unique index collaborations_open_request on collaborations(goal_id,mentor_profile_id)
where status in ('pending','accepted','active');
CREATE TABLE IF NOT EXISTS mentorshape_app.focuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collaboration_id UUID NOT NULL REFERENCES mentorshape_app.collaborations(id) ON DELETE CASCADE,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  status TEXT NOT NULL DEFAULT 'scheduled',
  meeting_url TEXT,
  meeting_id TEXT,
  meeting_provider TEXT DEFAULT 'zoom',
  recording_url TEXT,
  transcript_url TEXT,
  mentor_calendar_event_id TEXT,
  mentee_calendar_event_id TEXT,
  cancelled_at TIMESTAMPTZ,
  cancelled_by UUID REFERENCES mentorshape_app.profiles(id),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT focuses_valid_status CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'no_show'))
);
CREATE TABLE IF NOT EXISTS mentorshape_app.focus_agendas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  focus_id UUID NOT NULL REFERENCES mentorshape_app.focuses(id) ON DELETE CASCADE UNIQUE,
  topics JSONB NOT NULL DEFAULT '[]',
  questions JSONB NOT NULL DEFAULT '[]',
  previous_action_items JSONB NOT NULL DEFAULT '[]',
  preparation_tips TEXT[],
  mentee_notes TEXT,
  mentor_notes TEXT,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS mentorshape_app.focus_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  focus_id UUID NOT NULL REFERENCES mentorshape_app.focuses(id) ON DELETE CASCADE UNIQUE,
  summary TEXT NOT NULL,
  key_decisions JSONB NOT NULL DEFAULT '[]',
  mentee_action_items JSONB NOT NULL DEFAULT '[]',
  mentor_action_items JSONB NOT NULL DEFAULT '[]',
  milestone_updates JSONB NOT NULL DEFAULT '[]',
  mood_rating INTEGER,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT focus_summaries_valid_mood CHECK (mood_rating IS NULL OR (mood_rating >= 1 AND mood_rating <= 5))
);
CREATE TABLE IF NOT EXISTS mentorshape_app.action_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  focus_id UUID REFERENCES mentorshape_app.focuses(id) ON DELETE SET NULL,
  collaboration_id UUID NOT NULL REFERENCES mentorshape_app.collaborations(id) ON DELETE CASCADE,
  assignee_profile_id UUID NOT NULL REFERENCES mentorshape_app.profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT action_items_valid_status CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled'))
);
CREATE TABLE mentorshape_app.calendar_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES mentorshape_app.profiles(id) ON DELETE CASCADE UNIQUE,
  provider TEXT NOT NULL DEFAULT 'google',
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ NOT NULL,
  calendar_id TEXT,
  webhook_channel_id TEXT,
  webhook_expiration TIMESTAMPTZ,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_provider CHECK (provider IN ('google', 'microsoft'))
);
CREATE TABLE mentorshape_app.calendar_busy_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES mentorshape_app.profiles(id) ON DELETE CASCADE,
  calendar_event_id TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  summary TEXT,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(profile_id, calendar_event_id)
);
-- Participant identities are resolved by the authenticated server route.
-- Only the service role may call this transaction or access its receipts.
alter table mentorshape_app.focus_summaries add column note_source text not null default 'ai' check (note_source in ('ai','typed'));

create table mentorshape_app.summary_reviews (
  focus_id uuid primary key references mentorshape_app.focuses(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  mentor_at timestamptz,
  mentee_at timestamptz
);
revoke all on mentorshape_app.summary_reviews from public, anon, authenticated;

grant select, insert, update on mentorshape_app.summary_reviews to service_role;

create function mentorshape_app.invalidate_review() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from mentorshape_app.summary_reviews
             where focus_id = old.focus_id and mentor_at is not null and mentee_at is not null) then
    raise exception 'Both participants already confirmed these notes' using errcode = 'PT409';
  end if;
  update mentorshape_app.summary_reviews set revision = gen_random_uuid(), mentor_at = null, mentee_at = null
    where focus_id = old.focus_id;
  return new;
end $$;
revoke all on function mentorshape_app.invalidate_review() from public;
create trigger invalidate_summary_review before update on mentorshape_app.focus_summaries
for each row when ((new.summary, new.key_decisions, new.mentee_action_items, new.mentor_action_items, new.milestone_updates)
 is distinct from (old.summary, old.key_decisions, old.mentee_action_items, old.mentor_action_items, old.milestone_updates))
execute function mentorshape_app.invalidate_review();

create function mentorshape_app.review_session_notes(p_focus uuid, p_profile uuid, p_action text,
  p_revision uuid default null, p_text text default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  session_record record;
  notes mentorshape_app.focus_summaries;
  receipt mentorshape_app.summary_reviews;
begin
  select f.status, c.id as collab, c.mentor_profile_id as mentor, c.mentee_profile_id as mentee
    into session_record from mentorshape_app.focuses f join mentorshape_app.collaborations c on c.id = f.collaboration_id
    where f.id = p_focus and p_profile in (c.mentor_profile_id, c.mentee_profile_id) for update of f;
  if not found then raise exception 'Session unavailable' using errcode = 'PT404'; end if;
  if session_record.status <> 'completed' or session_record.mentor = session_record.mentee then
    raise exception 'Two distinct participants and a completed session are required' using errcode = 'PT409';
  end if;
  select * into notes from mentorshape_app.focus_summaries where focus_id = p_focus for update;
  if not found then
    if p_action = 'read' then return null; end if;
    if p_action <> 'edit' or p_revision is not null then
      raise exception 'Reload the notes first' using errcode = 'PT409';
    end if;
  end if;
  if p_action = 'edit' and (p_text is null or length(trim(p_text)) not between 1 and 10000) then
    raise exception 'Enter session notes' using errcode = 'PT400';
  end if;
  insert into mentorshape_app.summary_reviews (focus_id) values (p_focus) on conflict do nothing;
  select * into strict receipt from mentorshape_app.summary_reviews where focus_id = p_focus for update;
  if p_action <> 'read' and notes.id is not null and receipt.revision is distinct from p_revision then
    raise exception 'Notes changed. Reload and review the latest version.' using errcode = 'PT409';
  end if;
  if p_action = 'edit' then
    if notes.id is null then
      insert into mentorshape_app.focus_summaries (focus_id, summary, note_source) values (p_focus, trim(p_text), 'typed');
    else
      update mentorshape_app.focus_summaries set summary = trim(p_text) where id = notes.id;
    end if;
  elsif p_action = 'confirm' then
    if receipt.mentor_at is null or receipt.mentee_at is null then
      update mentorshape_app.summary_reviews set
        mentor_at = case when p_profile = session_record.mentor then coalesce(mentor_at,now()) else mentor_at end,
        mentee_at = case when p_profile = session_record.mentee then coalesce(mentee_at,now()) else mentee_at end
        where focus_id = p_focus returning * into receipt;
      if receipt.mentor_at is not null and receipt.mentee_at is not null then
        insert into mentorshape_app.action_items (focus_id, collaboration_id, assignee_profile_id, title, description, due_date)
          select p_focus, session_record.collab, items.owner, item->>'title', item->>'description',
            current_date + (item->>'suggested_due_days')::integer
          from (values (session_record.mentor,notes.mentor_action_items),
                       (session_record.mentee,notes.mentee_action_items)) as items(owner,steps)
          cross join lateral jsonb_array_elements(items.steps) as item
          where nullif(trim(item->>'title'),'') is not null and not exists
            (select 1 from mentorshape_app.action_items a where a.focus_id = p_focus and
              a.assignee_profile_id = items.owner and a.title = item->>'title');
      end if;
    end if;
  elsif p_action <> 'read' then
    raise exception 'Unknown review action' using errcode = 'PT400';
  end if;
  select * into strict receipt from mentorshape_app.summary_reviews where focus_id = p_focus;
  select * into strict notes from mentorshape_app.focus_summaries where focus_id = p_focus;
  return jsonb_build_object('revision',receipt.revision,'mentor_at',receipt.mentor_at,
    'mentee_at',receipt.mentee_at,'notes',to_jsonb(notes));
end $$;
revoke all on function mentorshape_app.review_session_notes(uuid,uuid,text,uuid,text) from public, anon, authenticated;
grant execute on function mentorshape_app.review_session_notes(uuid,uuid,text,uuid,text) to service_role;
alter table focuses enable row level security;
revoke all on focuses from public, anon, authenticated;
grant select, insert, update, delete on focuses to service_role;
alter table focus_agendas enable row level security;
revoke all on focus_agendas from public, anon, authenticated;
grant select, insert, update, delete on focus_agendas to service_role;
alter table focus_summaries enable row level security;
revoke all on focus_summaries from public, anon, authenticated;
grant select, insert, update, delete on focus_summaries to service_role;
alter table action_items enable row level security;
revoke all on action_items from public, anon, authenticated;
grant select, insert, update, delete on action_items to service_role;
alter table summary_reviews enable row level security;
revoke all on summary_reviews from public, anon, authenticated;
grant select, insert, update, delete on summary_reviews to service_role;
alter table calendar_connections enable row level security;
revoke all on calendar_connections from public, anon, authenticated;
grant select, insert, update, delete on calendar_connections to service_role;
alter table calendar_busy_blocks enable row level security;
revoke all on calendar_busy_blocks from public, anon, authenticated;
grant select, insert, update, delete on calendar_busy_blocks to service_role;
-- Serialize simultaneous bookings sharing either participant.
create function mentorshape_app.check_session_overlap() returns trigger
language plpgsql set search_path = mentorshape_app, pg_catalog as $$
declare c collaborations%rowtype;
begin
  if new.status not in ('scheduled','in_progress') then return new; end if;
  select * into strict c from collaborations where id = new.collaboration_id;
  perform id from profiles where id in (c.mentor_profile_id,c.mentee_profile_id) order by id for update;
  if exists (select 1 from focuses f join collaborations other on other.id=f.collaboration_id
    where f.id<>new.id and f.status in ('scheduled','in_progress')
    and (other.mentor_profile_id in (c.mentor_profile_id,c.mentee_profile_id)
      or other.mentee_profile_id in (c.mentor_profile_id,c.mentee_profile_id))
    and f.scheduled_at < new.scheduled_at + make_interval(mins=>new.duration_minutes)
    and new.scheduled_at < f.scheduled_at + make_interval(mins=>f.duration_minutes))
    then raise exception 'Session overlaps another booking' using errcode='PT409'; end if;
  return new;
end $$;
create trigger guard_session_overlap before insert or update of scheduled_at,duration_minutes,status on focuses
for each row execute function check_session_overlap();
notify pgrst, 'reload schema';
commit;
