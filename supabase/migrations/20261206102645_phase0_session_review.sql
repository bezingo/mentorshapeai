-- Participant identities are resolved by the authenticated server route.
-- Only the service role may call this transaction or access its receipts.
alter table public.focus_summaries add column note_source text not null default 'ai' check (note_source in ('ai','typed'));
create schema if not exists mentorshape_internal;
create table mentorshape_internal.summary_reviews (
  focus_id uuid primary key references public.focuses(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  mentor_at timestamptz,
  mentee_at timestamptz
);
revoke all on mentorshape_internal.summary_reviews from public, anon, authenticated;
grant usage on schema mentorshape_internal to service_role;
grant select, insert, update on mentorshape_internal.summary_reviews to service_role;

create function mentorshape_internal.invalidate_review() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from mentorshape_internal.summary_reviews
             where focus_id = old.focus_id and mentor_at is not null and mentee_at is not null) then
    raise exception 'Both participants already confirmed these notes' using errcode = 'PT409';
  end if;
  update mentorshape_internal.summary_reviews set revision = gen_random_uuid(), mentor_at = null, mentee_at = null
    where focus_id = old.focus_id;
  return new;
end $$;
revoke all on function mentorshape_internal.invalidate_review() from public;
create trigger invalidate_summary_review before update on public.focus_summaries
for each row when ((new.summary, new.key_decisions, new.mentee_action_items, new.mentor_action_items, new.milestone_updates)
 is distinct from (old.summary, old.key_decisions, old.mentee_action_items, old.mentor_action_items, old.milestone_updates))
execute function mentorshape_internal.invalidate_review();

create function public.review_session_notes(p_focus uuid, p_profile uuid, p_action text,
  p_revision uuid default null, p_text text default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  session_record record;
  notes public.focus_summaries;
  receipt mentorshape_internal.summary_reviews;
begin
  select f.status, c.id as collab, c.mentor_profile_id as mentor, c.mentee_profile_id as mentee
    into session_record from public.focuses f join public.collaborations c on c.id = f.collaboration_id
    where f.id = p_focus and p_profile in (c.mentor_profile_id, c.mentee_profile_id) for update of f;
  if not found then raise exception 'Session unavailable' using errcode = 'PT404'; end if;
  if session_record.status <> 'completed' or session_record.mentor = session_record.mentee then
    raise exception 'Two distinct participants and a completed session are required' using errcode = 'PT409';
  end if;
  select * into notes from public.focus_summaries where focus_id = p_focus for update;
  if not found then
    if p_action = 'read' then return null; end if;
    if p_action <> 'edit' or p_revision is not null then
      raise exception 'Reload the notes first' using errcode = 'PT409';
    end if;
  end if;
  if p_action = 'edit' and (p_text is null or length(trim(p_text)) not between 1 and 10000) then
    raise exception 'Enter session notes' using errcode = 'PT400';
  end if;
  insert into mentorshape_internal.summary_reviews (focus_id) values (p_focus) on conflict do nothing;
  select * into strict receipt from mentorshape_internal.summary_reviews where focus_id = p_focus for update;
  if p_action <> 'read' and notes.id is not null and receipt.revision is distinct from p_revision then
    raise exception 'Notes changed. Reload and review the latest version.' using errcode = 'PT409';
  end if;
  if p_action = 'edit' then
    if notes.id is null then
      insert into public.focus_summaries (focus_id, summary, note_source) values (p_focus, trim(p_text), 'typed');
    else
      update public.focus_summaries set summary = trim(p_text) where id = notes.id;
    end if;
  elsif p_action = 'confirm' then
    if receipt.mentor_at is null or receipt.mentee_at is null then
      update mentorshape_internal.summary_reviews set
        mentor_at = case when p_profile = session_record.mentor then coalesce(mentor_at,now()) else mentor_at end,
        mentee_at = case when p_profile = session_record.mentee then coalesce(mentee_at,now()) else mentee_at end
        where focus_id = p_focus returning * into receipt;
      if receipt.mentor_at is not null and receipt.mentee_at is not null then
        insert into public.action_items (focus_id, collaboration_id, assignee_profile_id, title, description, due_date)
          select p_focus, session_record.collab, items.owner, item->>'title', item->>'description',
            current_date + (item->>'suggested_due_days')::integer
          from (values (session_record.mentor,notes.mentor_action_items),
                       (session_record.mentee,notes.mentee_action_items)) as items(owner,steps)
          cross join lateral jsonb_array_elements(items.steps) as item
          where nullif(trim(item->>'title'),'') is not null and not exists
            (select 1 from public.action_items a where a.focus_id = p_focus and
              a.assignee_profile_id = items.owner and a.title = item->>'title');
      end if;
    end if;
  elsif p_action <> 'read' then
    raise exception 'Unknown review action' using errcode = 'PT400';
  end if;
  select * into strict receipt from mentorshape_internal.summary_reviews where focus_id = p_focus;
  select * into strict notes from public.focus_summaries where focus_id = p_focus;
  return jsonb_build_object('revision',receipt.revision,'mentor_at',receipt.mentor_at,
    'mentee_at',receipt.mentee_at,'notes',to_jsonb(notes));
end $$;
revoke all on function public.review_session_notes(uuid,uuid,text,uuid,text) from public, anon, authenticated;
grant execute on function public.review_session_notes(uuid,uuid,text,uuid,text) to service_role;
