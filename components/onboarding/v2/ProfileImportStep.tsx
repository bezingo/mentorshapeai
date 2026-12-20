'use client'

import { useRef, useState } from 'react'
import { Link2, Upload, Sparkles, Loader2, Plus, X } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

interface ProfileImportStepProps {
  displayName: string
  handle: string
  linkedinUrl: string
  headline: string
  bio: string
  topics: string[]
  onChange: (patch: {
    displayName?: string
    handle?: string
    linkedinUrl?: string
    headline?: string
    bio?: string
    topics?: string[]
  }) => void
}

/**
 * Matches UI Screen 03 Step 2: "Start from LinkedIn or your CV"
 * Includes Blush AI Draft preview card with editable headline, bio, and #tags.
 */
export function ProfileImportStep({
  displayName,
  handle,
  linkedinUrl,
  headline,
  bio,
  topics,
  onChange,
}: ProfileImportStepProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isImporting, setIsImporting] = useState(false)
  const [importNotice, setImportNotice] = useState<string | null>(null)
  const [newTag, setNewTag] = useState('')
  const [showDraftEditor, setShowDraftEditor] = useState(false)

  const handleLinkedInImport = async () => {
    const clean = linkedinUrl.trim()
    if (!clean) {
      setImportNotice(
        isAr ? 'أدخل رابط LinkedIn أولاً.' : 'Paste your LinkedIn profile URL first.'
      )
      return
    }

    setIsImporting(true)
    setImportNotice(null)
    try {
      const normalizedUrl = clean.startsWith('http') ? clean : `https://${clean}`
      const res = await fetch('/api/profile/parse-linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkedin_url: normalizedUrl }),
      })
      const json = await res.json()
      const parsed = json?.data?.parsed
      if (res.ok && parsed) {
        onChange({
          displayName: parsed.display_name || displayName,
          headline: parsed.headline || headline,
          bio: parsed.bio || bio,
          topics: Array.isArray(parsed.skills)
            ? parsed.skills.slice(0, 5).map((s: string | { name?: string }) =>
                typeof s === 'string' ? s.toLowerCase() : (s.name || '').toLowerCase()
              )
            : topics,
        })
        setImportNotice(
          isAr
            ? 'تم إعداد مسوّدة ملفك الشخصي. راجعها وعدّل ما تشاء أدناه.'
            : 'Draft ready below. Edit anything before it goes live.'
        )
      } else {
        // Helpful client-side slug draft so preview/unauthenticated walkthrough still feels alive
        const slugPart = clean.split('linkedin.com/in/')[1]?.replace(/\/.*$/, '') || ''
        if (slugPart && !displayName) {
          const guessName = slugPart
            .split('-')
            .filter((p) => !/^\d+$/.test(p))
            .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
            .join(' ')
          if (guessName) onChange({ displayName: guessName })
        }
        setImportNotice(
          isAr
            ? 'لم نتمكن من قراءة LinkedIn تلقائياً الآن. يمكنك تعديل المسوّدة مباشرة أدناه.'
            : 'LinkedIn import needs a signed-in session with scraper access. Edit your draft directly below.'
        )
        setShowDraftEditor(true)
      }
    } catch {
      setImportNotice(
        isAr
          ? 'تعذّر الاستيراد الآن. يمكنك تعديل المسوّدة يدوياً أدناه.'
          : 'Could not import automatically right now. Edit your draft directly below.'
      )
      setShowDraftEditor(true)
    } finally {
      setIsImporting(false)
    }
  }

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    setImportNotice(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/profile/parse-cv', {
        method: 'POST',
        body: formData,
      })
      const json = await res.json()
      const parsed = json?.data?.parsed
      if (res.ok && parsed) {
        onChange({
          displayName: parsed.display_name || displayName,
          headline: parsed.headline || headline,
          bio: parsed.bio || bio,
          topics: Array.isArray(parsed.skills)
            ? parsed.skills.slice(0, 5).map((s: string | { name?: string }) =>
                typeof s === 'string' ? s.toLowerCase() : (s.name || '').toLowerCase()
              )
            : topics,
        })
        setImportNotice(
          isAr
            ? `تمت قراءة ${file.name} وتحديث المسوّدة أدناه.`
            : `Imported from ${file.name}. Review and edit below.`
        )
      } else {
        setImportNotice(
          isAr
            ? `تم اختيار ${file.name}. يمكنك تعديل العنوان والنبذة مباشرة أدناه.`
            : `Selected ${file.name}. Edit your headline and bio directly below.`
        )
        setShowDraftEditor(true)
      }
    } catch {
      setImportNotice(
        isAr
          ? 'تعذّرت قراءة الملف الآن. عدّل المسوّدة أدناه.'
          : 'Could not parse CV right now. Edit your draft directly below.'
      )
      setShowDraftEditor(true)
    } finally {
      setIsImporting(false)
    }
  }

  const addTag = () => {
    const clean = newTag.trim().toLowerCase().replace(/^#/, '')
    if (!clean || topics.includes(clean)) {
      setNewTag('')
      return
    }
    onChange({ topics: [...topics, clean].slice(0, 8) })
    setNewTag('')
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] sm:text-[40px] leading-[36px] sm:leading-[44px] font-semibold tracking-[-0.025em] text-[#1a1550]">
          {isAr ? 'ابدأ من LinkedIn أو سيرتك الذاتية' : 'Start from LinkedIn or your CV'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {isAr
            ? 'يقوم mentorshape AI بصياغة عنوانك ونبذتك وموضوعاتك. أنت تعدّل كل شيء قبل نشره.'
            : 'mentorshape AI drafts your headline, bio and topics. You edit everything before it goes live.'}
        </p>
      </div>

      {/* Basics: Name & OneLink handle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="ob-name" className="text-[13px] font-semibold text-[#1a1550]">
            {isAr ? 'الاسم المعروض' : 'Your name'}
          </label>
          <input
            id="ob-name"
            type="text"
            value={displayName}
            onChange={(e) => onChange({ displayName: e.target.value })}
            placeholder={isAr ? 'مثال: سارة حداد' : 'Sara Haddad'}
            className="w-full rounded-[12px] bg-white px-3.5 min-h-[46px] text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ob-handle" className="text-[13px] font-semibold text-[#1a1550]">
            {isAr ? 'رابط OneLink' : 'Your OneLink'}
          </label>
          <div
            dir="ltr"
            className="flex items-center rounded-[12px] bg-white px-3 min-h-[46px] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] focus-within:shadow-[inset_0_0_0_2px_#1a1550]"
          >
            <span className="font-mono text-[12px] text-[#7f7ca8] shrink-0">mentorshape.com/</span>
            <input
              id="ob-handle"
              type="text"
              value={handle}
              onChange={(e) =>
                onChange({
                  handle: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30),
                })
              }
              placeholder="sara"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[14px] font-medium text-[#1a1550] placeholder:text-[#7f7ca8] py-2"
            />
          </div>
        </div>
      </div>

      {/* LinkedIn URL + Import */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ob-linkedin" className="text-[13px] font-semibold text-[#1a1550]">
          {isAr ? 'رابط ملف LinkedIn' : 'LinkedIn profile URL'}
        </label>
        <div className="flex gap-2">
          <div
            dir="ltr"
            className="flex-1 flex items-center gap-2 rounded-[12px] bg-white px-3.5 min-h-[48px] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] focus-within:shadow-[inset_0_0_0_2px_#1a1550]"
          >
            <Link2 className="size-4 text-[#7f7ca8] shrink-0" />
            <input
              id="ob-linkedin"
              type="text"
              value={linkedinUrl}
              onChange={(e) => onChange({ linkedinUrl: e.target.value })}
              placeholder="linkedin.com/in/yourname"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8]"
            />
          </div>
          <button
            type="button"
            onClick={handleLinkedInImport}
            disabled={isImporting}
            className="inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[#1a1550] text-white px-4 min-h-[48px] text-[14px] font-semibold hover:bg-[#2a2470] transition-colors disabled:opacity-50 shrink-0"
          >
            {isImporting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            <span>{isAr ? 'استيراد' : 'Draft'}</span>
          </button>
        </div>
      </div>

      {/* Upload CV (PDF) */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={handleCvUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isImporting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#1a1550] min-h-[46px] px-5 text-[15px] font-semibold shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] hover:shadow-[inset_0_0_0_1.5px_#1a1550] transition-shadow disabled:opacity-50"
        >
          <Upload className="size-4" />
          <span>{isAr ? 'أو ارفع سيرتك الذاتية (PDF)' : 'Or upload a CV (PDF)'}</span>
        </button>
      </div>

      {importNotice && (
        <p className="text-[13px] leading-[18px] text-[#524d7a]">{importNotice}</p>
      )}

      {/* Blush AI Draft Card (Screen 03) */}
      <section className="rounded-[20px] bg-[#ffdce3] p-5 text-[#1a1550] flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1a1550] text-white px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider">
            <Sparkles className="size-3" />
            {isAr ? 'مسوّدة AI' : 'AI · Draft'}
          </span>
          <button
            type="button"
            onClick={() => setShowDraftEditor((v) => !v)}
            className="text-[13px] font-semibold underline underline-offset-4 text-[#1a1550]"
          >
            {showDraftEditor ? (isAr ? 'معاينة' : 'Done editing') : isAr ? 'تعديل المسوّدة' : 'Edit draft'}
          </button>
        </div>

        {showDraftEditor ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="ob-headline" className="text-[12px] font-semibold">
                {isAr ? 'العنوان المختصر' : 'Headline'}
              </label>
              <input
                id="ob-headline"
                type="text"
                value={headline}
                onChange={(e) => onChange({ headline: e.target.value })}
                placeholder="I help first-time PMs ship their first roadmap without losing the team."
                className="w-full rounded-[10px] bg-white/90 px-3 py-2 text-[14px] text-[#1a1550] border border-[#1a1550]/15 outline-none focus:border-[#1a1550]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ob-bio" className="text-[12px] font-semibold">
                {isAr ? 'نبذة قصيرة' : 'Short bio'}
              </label>
              <textarea
                id="ob-bio"
                rows={2}
                value={bio}
                onChange={(e) => onChange({ bio: e.target.value })}
                placeholder="Group PM in fintech, 11 years in product across Dubai and Berlin."
                className="w-full rounded-[10px] bg-white/90 px-3 py-2 text-[14px] text-[#1a1550] border border-[#1a1550]/15 outline-none focus:border-[#1a1550] resize-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag()
                  }
                }}
                placeholder={isAr ? 'أضف موضوعاً...' : 'Add a topic tag...'}
                className="flex-1 rounded-[10px] bg-white/90 px-3 py-1.5 text-[13px] text-[#1a1550] border border-[#1a1550]/15 outline-none"
              />
              <button
                type="button"
                onClick={addTag}
                className="inline-flex items-center gap-1 rounded-full bg-[#1a1550] text-white px-3 py-1.5 text-[12px] font-semibold"
              >
                <Plus className="size-3" />
                {isAr ? 'إضافة' : 'Add'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <strong className="text-[17px] leading-[24px] font-semibold">
              {headline ||
                (isAr
                  ? 'أضف عنواناً قصيراً يوضّح كيف تساعد أو ما الذي تعمل عليه.'
                  : 'Add a one-line headline about what you help with or what you are building.')}
            </strong>
            <span className="text-[14px] leading-[20px] text-[#1a1550]/85">
              {bio ||
                (isAr
                  ? 'ستظهر نبذتك القصيرة هنا لتسهيل التعارف مع المرشدين والطلاب.'
                  : 'Your short background appears here so people know how to connect with you.')}
            </span>
          </>
        )}

        <div className="flex flex-wrap gap-1.5 pt-1">
          {topics.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 font-mono text-[12px] text-[#1a1550]"
            >
              #{tag}
              {showDraftEditor && (
                <button
                  type="button"
                  onClick={() => onChange({ topics: topics.filter((t) => t !== tag) })}
                  aria-label={`Remove ${tag}`}
                  className="hover:text-[#b91c1c]"
                >
                  <X className="size-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}
