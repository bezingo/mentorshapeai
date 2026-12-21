import type { SetupItemId } from './types'

/**
 * All words on the dashboard home, in English and Arabic.
 * Kept next to the components so the screen can be reviewed as one piece.
 */

interface SetupItemCopy {
  title: string
  /** Why this step matters, shown while it is still open. */
  sub: string
  /** Shown once done, unless the data carries its own detail. */
  doneSub: string
  /** Label of the main button when this is the next step. */
  cta: string
}

export interface DashboardCopy {
  roleMentor: string
  roleLearner: string
  welcome: (name: string) => string
  welcomeBack: (name: string) => string

  status: {
    setup: (done: number, total: number) => string
    mentorRequests: (count: number) => string
    mentorNoRequests: string
    mentorNoHandle: string
    menteeGoal: (done: number, total: number, goal: string) => string
    menteeGoalNoMilestones: (goal: string) => string
    menteeNoGoal: string
  }

  setup: {
    eyebrow: string
    hide: string
    of: (total: number) => string
    next: string
    done: string
    start: string
    edit: string
    resumeTitle: (left: number) => string
    resumeNext: (title: string) => string
    resume: string
    progressLabel: (done: number, total: number) => string
  }
  setupItems: Record<'mentor' | 'mentee', Partial<Record<SetupItemId, SetupItemCopy>>>

  stats: {
    requestsWaiting: string
    requestsWaitingHint: string
    peopleYouMentor: string
    peopleYouMentorHint: string
    activeOffers: string
    activeOffersHint: string
    openHours: string
    openHoursHint: string
    milestonesDone: string
    milestonesDoneHint: string
    milestonesNoGoalHint: string
    goals: string
    goalsHint: string
    mentors: string
    mentorsHint: string
    requestsSent: string
    requestsSentHint: string
  }

  upNext: {
    title: string
    emptyTitle: string
    mentorReady: string
    mentorNoOffer: string
    mentorNoHandle: string
    menteeHasGoal: string
    menteeNoGoal: string
    copyLink: string
    copied: string
    claimLink: string
    addOffer: string
    viewGoals: string
    startGoal: string
  }

  requests: {
    title: string
    seeAll: string
    emptyTitle: string
    emptyBody: string
    review: string
    noGoal: string
  }

  people: {
    mentorTitle: string
    menteeTitle: string
    open: string
    statusNew: string
    statusWaiting: string
    statusActive: string
    statusCompleted: string
    asMentor: string
    asMentee: string
  }

  oneLink: {
    eyebrow: string
    readyBody: string
    copy: string
    copied: string
    preview: string
    copyFailed: string
    claimTitle: string
    claimBody: string
    claimCta: string
  }

  bookable: {
    eyebrow: string
    offers: string
    manageOffers: string
    noOffers: string
    addOffer: string
    paused: string
    free: string
    minutes: (n: number) => string
    openTimes: string
    editTimes: string
    noTimes: string
    setTimes: string
    hoursAWeek: (n: string) => string
  }

  goal: {
    eyebrow: string
    milestones: string
    noMilestones: string
    open: string
    moreMilestones: (n: number) => string
    emptyTitle: string
    emptyBody: string
    emptyCta: string
    done: string
    todo: string
  }

  streak: {
    eyebrow: string
    weeks: string
    mentorRule: string
    menteeRule: string
  }

  becomeMentor: {
    title: string
    body: string
    cta: string
  }
}

const en: DashboardCopy = {
  roleMentor: 'Mentor',
  roleLearner: 'Learner',
  welcome: (name) => `Welcome, ${name}`,
  welcomeBack: (name) => `Welcome back, ${name}`,

  status: {
    setup: (done, total) =>
      done === 0
        ? `${total} short steps and you are ready for your first session.`
        : total - done === 1
          ? `${done} of ${total} steps done. One more and you are set.`
          : `${done} of ${total} steps done. ${total - done} to go before your first session.`,
    mentorRequests: (count) =>
      count === 1 ? '1 request is waiting for your reply.' : `${count} requests are waiting for your reply.`,
    mentorNoRequests: 'No requests yet. Share your OneLink to get the first one.',
    mentorNoHandle: 'Claim your OneLink so people can find and book you.',
    menteeGoal: (done, total, goal) => `${done} of ${total} milestones done on “${goal}”.`,
    menteeGoalNoMilestones: (goal) => `You are working on “${goal}”.`,
    menteeNoGoal: 'Start with one clear goal. Everything else builds on it.',
  },

  setup: {
    eyebrow: 'Get set up',
    hide: 'Hide for now',
    of: (total) => `of ${total}`,
    next: 'Next step',
    done: 'Done',
    start: 'Start',
    edit: 'Edit',
    resumeTitle: (left) => (left === 1 ? 'Finish setup: 1 step left' : `Finish setup: ${left} steps left`),
    resumeNext: (title) => `Next: ${title}`,
    resume: 'Show steps',
    progressLabel: (done, total) => `${done} of ${total} setup steps done`,
  },

  setupItems: {
    mentor: {
      'photo-headline': {
        title: 'Add a photo and headline',
        sub: 'Help learners recognise you quickly',
        doneSub: 'Added to your profile',
        cta: 'Add photo and headline',
      },
      topics: {
        title: 'Choose your topics',
        sub: 'Pick areas you can guide people on',
        doneSub: 'Topics chosen',
        cta: 'Choose topics',
      },
      'first-offer': {
        title: 'Create your first offer',
        sub: 'A free 20-minute intro call works well to start',
        doneSub: 'People can book this from your OneLink',
        cta: 'Create an offer',
      },
      calendar: {
        title: 'Set your open times',
        sub: 'So people only see times you are free',
        doneSub: 'Your weekly times are set',
        cta: 'Set open times',
      },
      university: {
        title: 'Add your university',
        sub: 'Students from your campus find their alumni first',
        doneSub: 'Linked to your campus',
        cta: 'Add university',
      },
      'share-onelink': {
        title: 'Share your OneLink',
        sub: 'LinkedIn, Instagram bio, email signature',
        doneSub: 'Your link is live. Keep sharing it',
        cta: 'Open my OneLink',
      },
    },
    mentee: {
      'photo-headline': {
        title: 'Add a photo and headline',
        sub: 'Tell mentors where you are today',
        doneSub: 'Added to your profile',
        cta: 'Add photo and headline',
      },
      'first-goal': {
        title: 'Sharpen your first goal',
        sub: 'Turn your idea into a clear outcome with milestones',
        doneSub: 'Your first goal is set',
        cta: 'Start my goal',
      },
      topics: {
        title: 'Pick your focus topics',
        sub: 'Helps match you with the right mentors',
        doneSub: 'Topics chosen',
        cta: 'Pick topics',
      },
      university: {
        title: 'Add your university',
        sub: 'Get matched with alumni from your campus first',
        doneSub: 'Linked to your campus',
        cta: 'Add university',
      },
      'first-request': {
        title: 'Request your first session',
        sub: 'Open a mentor’s OneLink and ask for an intro call',
        doneSub: 'Your first request is in',
        cta: 'See my requests',
      },
      'share-onelink': {
        title: 'Share your OneLink',
        sub: 'Let mentors discover your public goal',
        doneSub: 'Your link is live. Keep sharing it',
        cta: 'Open my OneLink',
      },
    },
  },

  stats: {
    requestsWaiting: 'Requests waiting',
    requestsWaitingHint: 'People waiting for your reply',
    peopleYouMentor: 'People you mentor',
    peopleYouMentorHint: 'Accepted and active',
    activeOffers: 'Active offers',
    activeOffersHint: 'Bookable from your OneLink',
    openHours: 'Open hours a week',
    openHoursHint: 'From your weekly times',
    milestonesDone: 'Milestones done',
    milestonesDoneHint: 'On your current goal',
    milestonesNoGoalHint: 'Set a goal to track these',
    goals: 'Goals',
    goalsHint: 'Goals you have written',
    mentors: 'Mentors',
    mentorsHint: 'Working with you now',
    requestsSent: 'Requests sent',
    requestsSentHint: 'Waiting for a mentor to reply',
  },

  upNext: {
    title: 'Up next',
    emptyTitle: 'No sessions booked yet',
    mentorReady: 'Share your OneLink. When someone books or asks to work with you, it shows here.',
    mentorNoOffer: 'Add one offer so people have something to book, then share your link.',
    mentorNoHandle: 'Claim your OneLink first. It is the one link people use to find and book you.',
    menteeHasGoal: 'When a mentor accepts your request, your first session shows here.',
    menteeNoGoal: 'Write your first goal. Mentors say yes faster when they can see what you are working toward.',
    copyLink: 'Copy my OneLink',
    copied: 'Link copied',
    claimLink: 'Claim my OneLink',
    addOffer: 'Add an offer',
    viewGoals: 'View my goals',
    startGoal: 'Start my goal',
  },

  requests: {
    title: 'Asking to work with you',
    seeAll: 'See all',
    emptyTitle: 'No requests waiting',
    emptyBody: 'New requests from learners land here, with their goal, so you can say yes or not now.',
    review: 'Review',
    noGoal: 'No goal attached',
  },

  people: {
    mentorTitle: 'People you work with',
    menteeTitle: 'Your mentors',
    open: 'Open',
    statusNew: 'New request',
    statusWaiting: 'Waiting for reply',
    statusActive: 'Active',
    statusCompleted: 'Completed',
    asMentor: 'You mentor',
    asMentee: 'Your mentor',
  },

  oneLink: {
    eyebrow: 'My OneLink',
    readyBody: 'One link for your profile, offers and open times.',
    copy: 'Copy link',
    copied: 'Copied',
    preview: 'Preview',
    copyFailed: 'Could not copy. Open the preview and copy the address from there.',
    claimTitle: 'Claim your OneLink',
    claimBody: 'Pick a short handle. It becomes the one link you share everywhere.',
    claimCta: 'Choose a handle',
  },

  bookable: {
    eyebrow: 'What people can book',
    offers: 'Offers',
    manageOffers: 'Manage',
    noOffers: 'No offers yet. A free 20-minute intro call is an easy first one.',
    addOffer: 'Add an offer',
    paused: 'Paused',
    free: 'Free',
    minutes: (n) => `${n} min`,
    openTimes: 'Open times',
    editTimes: 'Edit',
    noTimes: 'No open times yet, so nobody can pick a slot.',
    setTimes: 'Set open times',
    hoursAWeek: (n) => `${n} h a week`,
  },

  goal: {
    eyebrow: 'My goal',
    milestones: 'Milestones',
    noMilestones: 'No milestones yet. Add a few so progress is easy to see.',
    open: 'Open goal',
    moreMilestones: (n) => `+${n} more`,
    emptyTitle: 'Sharpen your first goal',
    emptyBody: 'Turn your idea into a clear outcome with milestones. It takes a few minutes.',
    emptyCta: 'Start my goal',
    done: 'Done',
    todo: 'To do',
  },

  streak: {
    eyebrow: 'Weekly streak',
    weeks: 'weeks',
    mentorRule: 'Your first session starts it. Attend your booked sessions and confirm the notes to keep it going.',
    menteeRule: 'Your first session or finished step starts it. One a week keeps it going.',
  },

  becomeMentor: {
    title: 'Know something worth sharing?',
    body: 'Set up a mentor profile and help someone a few steps behind you.',
    cta: 'Become a mentor',
  },
}

const ar: DashboardCopy = {
  roleMentor: 'مرشد',
  roleLearner: 'متعلّم',
  welcome: (name) => `مرحباً، ${name}`,
  welcomeBack: (name) => `مرحباً بعودتك، ${name}`,

  status: {
    setup: (done, total) =>
      done === 0
        ? `${total} خطوات قصيرة وتصبح جاهزاً لجلستك الأولى.`
        : total - done === 1
          ? `أنجزت ${done} من ${total} خطوات. بقيت خطوة واحدة.`
          : `أنجزت ${done} من ${total} خطوات. بقيت ${total - done} قبل جلستك الأولى.`,
    mentorRequests: (count) =>
      count === 1 ? 'طلب واحد ينتظر ردّك.' : `${count} طلبات تنتظر ردّك.`,
    mentorNoRequests: 'لا توجد طلبات بعد. شارك رابط OneLink لتحصل على أول طلب.',
    mentorNoHandle: 'احجز رابط OneLink ليجدك الناس ويحجزوا معك.',
    menteeGoal: (done, total, goal) => `أنجزت ${done} من ${total} مراحل في «${goal}».`,
    menteeGoalNoMilestones: (goal) => `تعمل الآن على «${goal}».`,
    menteeNoGoal: 'ابدأ بهدف واحد واضح. كل شيء آخر يُبنى عليه.',
  },

  setup: {
    eyebrow: 'أكمل الإعداد',
    hide: 'إخفاء الآن',
    of: (total) => `من ${total}`,
    next: 'الخطوة التالية',
    done: 'تم',
    start: 'ابدأ',
    edit: 'تعديل',
    resumeTitle: (left) => (left === 1 ? 'أكمل الإعداد: بقيت خطوة واحدة' : `أكمل الإعداد: بقيت ${left} خطوات`),
    resumeNext: (title) => `التالي: ${title}`,
    resume: 'عرض الخطوات',
    progressLabel: (done, total) => `أنجزت ${done} من ${total} خطوات الإعداد`,
  },

  setupItems: {
    mentor: {
      'photo-headline': {
        title: 'أضف صورة وعنواناً',
        sub: 'ليتعرّف عليك المتعلّمون بسرعة',
        doneSub: 'أُضيفت إلى ملفك',
        cta: 'أضف صورة وعنواناً',
      },
      topics: {
        title: 'اختر مواضيعك',
        sub: 'اختر المجالات التي تستطيع الإرشاد فيها',
        doneSub: 'تم اختيار المواضيع',
        cta: 'اختر المواضيع',
      },
      'first-offer': {
        title: 'أنشئ عرضك الأول',
        sub: 'مكالمة تعارف مجانية لمدة 20 دقيقة بداية جيدة',
        doneSub: 'يمكن حجزه من رابط OneLink',
        cta: 'أنشئ عرضاً',
      },
      calendar: {
        title: 'حدّد أوقاتك المتاحة',
        sub: 'ليرى الناس فقط الأوقات التي تناسبك',
        doneSub: 'أوقاتك الأسبوعية محدّدة',
        cta: 'حدّد الأوقات',
      },
      university: {
        title: 'أضف جامعتك',
        sub: 'طلاب جامعتك يجدون خرّيجيها أولاً',
        doneSub: 'مرتبط بجامعتك',
        cta: 'أضف الجامعة',
      },
      'share-onelink': {
        title: 'شارك رابط OneLink',
        sub: 'لينكدإن، نبذة إنستغرام، توقيع البريد',
        doneSub: 'رابطك يعمل. واصل مشاركته',
        cta: 'افتح رابطي',
      },
    },
    mentee: {
      'photo-headline': {
        title: 'أضف صورة وعنواناً',
        sub: 'أخبر المرشدين أين أنت اليوم',
        doneSub: 'أُضيفت إلى ملفك',
        cta: 'أضف صورة وعنواناً',
      },
      'first-goal': {
        title: 'صُغ هدفك الأول',
        sub: 'حوّل فكرتك إلى نتيجة واضحة بمراحل',
        doneSub: 'هدفك الأول جاهز',
        cta: 'ابدأ هدفي',
      },
      topics: {
        title: 'اختر مواضيع تركيزك',
        sub: 'تساعد في ربطك بالمرشدين المناسبين',
        doneSub: 'تم اختيار المواضيع',
        cta: 'اختر المواضيع',
      },
      university: {
        title: 'أضف جامعتك',
        sub: 'نربطك بخرّيجي جامعتك أولاً',
        doneSub: 'مرتبط بجامعتك',
        cta: 'أضف الجامعة',
      },
      'first-request': {
        title: 'اطلب جلستك الأولى',
        sub: 'افتح رابط OneLink لمرشد واطلب مكالمة تعارف',
        doneSub: 'طلبك الأول أُرسل',
        cta: 'عرض طلباتي',
      },
      'share-onelink': {
        title: 'شارك رابط OneLink',
        sub: 'ليكتشف المرشدون هدفك العام',
        doneSub: 'رابطك يعمل. واصل مشاركته',
        cta: 'افتح رابطي',
      },
    },
  },

  stats: {
    requestsWaiting: 'طلبات بانتظارك',
    requestsWaitingHint: 'أشخاص ينتظرون ردّك',
    peopleYouMentor: 'من ترشدهم',
    peopleYouMentorHint: 'مقبولون ونشطون',
    activeOffers: 'عروض مفعّلة',
    activeOffersHint: 'قابلة للحجز من رابطك',
    openHours: 'ساعات متاحة أسبوعياً',
    openHoursHint: 'من أوقاتك الأسبوعية',
    milestonesDone: 'مراحل منجزة',
    milestonesDoneHint: 'في هدفك الحالي',
    milestonesNoGoalHint: 'ضع هدفاً لتتابعها',
    goals: 'الأهداف',
    goalsHint: 'أهداف كتبتها',
    mentors: 'المرشدون',
    mentorsHint: 'يعملون معك الآن',
    requestsSent: 'طلبات مُرسلة',
    requestsSentHint: 'بانتظار ردّ المرشد',
  },

  upNext: {
    title: 'التالي',
    emptyTitle: 'لا توجد جلسات محجوزة بعد',
    mentorReady: 'شارك رابط OneLink. عندما يحجز أحد أو يطلب العمل معك يظهر هنا.',
    mentorNoOffer: 'أضف عرضاً واحداً ليجد الناس ما يحجزونه، ثم شارك رابطك.',
    mentorNoHandle: 'احجز رابط OneLink أولاً. هو الرابط الوحيد الذي يجدك الناس ويحجزون به.',
    menteeHasGoal: 'عندما يقبل مرشد طلبك تظهر جلستك الأولى هنا.',
    menteeNoGoal: 'اكتب هدفك الأول. يوافق المرشدون أسرع عندما يرون ما تعمل عليه.',
    copyLink: 'انسخ رابطي',
    copied: 'تم نسخ الرابط',
    claimLink: 'احجز رابطي',
    addOffer: 'أضف عرضاً',
    viewGoals: 'عرض أهدافي',
    startGoal: 'ابدأ هدفي',
  },

  requests: {
    title: 'يطلبون العمل معك',
    seeAll: 'عرض الكل',
    emptyTitle: 'لا توجد طلبات بانتظارك',
    emptyBody: 'تصل طلبات المتعلّمين الجديدة إلى هنا مع أهدافهم، لتقبل أو تؤجّل.',
    review: 'مراجعة',
    noGoal: 'بدون هدف مرفق',
  },

  people: {
    mentorTitle: 'من تعمل معهم',
    menteeTitle: 'مرشدوك',
    open: 'فتح',
    statusNew: 'طلب جديد',
    statusWaiting: 'بانتظار الرد',
    statusActive: 'نشط',
    statusCompleted: 'مكتمل',
    asMentor: 'ترشده',
    asMentee: 'مرشدك',
  },

  oneLink: {
    eyebrow: 'صفحتي OneLink',
    readyBody: 'رابط واحد لملفك وعروضك وأوقاتك المتاحة.',
    copy: 'نسخ الرابط',
    copied: 'تم النسخ',
    preview: 'معاينة',
    copyFailed: 'تعذّر النسخ. افتح المعاينة وانسخ العنوان من هناك.',
    claimTitle: 'احجز رابط OneLink',
    claimBody: 'اختر اسماً قصيراً. يصبح الرابط الوحيد الذي تشاركه في كل مكان.',
    claimCta: 'اختر اسماً',
  },

  bookable: {
    eyebrow: 'ما يمكن حجزه',
    offers: 'العروض',
    manageOffers: 'إدارة',
    noOffers: 'لا توجد عروض بعد. مكالمة تعارف مجانية لمدة 20 دقيقة بداية سهلة.',
    addOffer: 'أضف عرضاً',
    paused: 'متوقف',
    free: 'مجاني',
    minutes: (n) => `${n} دقيقة`,
    openTimes: 'الأوقات المتاحة',
    editTimes: 'تعديل',
    noTimes: 'لا توجد أوقات متاحة بعد، فلا يستطيع أحد اختيار موعد.',
    setTimes: 'حدّد الأوقات',
    hoursAWeek: (n) => `${n} ساعة أسبوعياً`,
  },

  goal: {
    eyebrow: 'هدفي',
    milestones: 'المراحل',
    noMilestones: 'لا توجد مراحل بعد. أضف بعضها ليسهل رؤية التقدّم.',
    open: 'افتح الهدف',
    moreMilestones: (n) => `+${n} أخرى`,
    emptyTitle: 'صُغ هدفك الأول',
    emptyBody: 'حوّل فكرتك إلى نتيجة واضحة بمراحل. يستغرق دقائق قليلة.',
    emptyCta: 'ابدأ هدفي',
    done: 'تم',
    todo: 'قيد الإنجاز',
  },

  streak: {
    eyebrow: 'السلسلة الأسبوعية',
    weeks: 'أسابيع',
    mentorRule: 'تبدأ بجلستك الأولى. احضر جلساتك المحجوزة وأكّد الملاحظات لتستمر.',
    menteeRule: 'تبدأ بأول جلسة أو خطوة تنجزها. واحدة كل أسبوع تكفي لتستمر.',
  },

  becomeMentor: {
    title: 'لديك ما يستحق المشاركة؟',
    body: 'أنشئ ملف مرشد وساعد من يسير خلفك بخطوات قليلة.',
    cta: 'كن مرشداً',
  },
}

export function getDashboardCopy(locale: string): DashboardCopy {
  return locale === 'ar' ? ar : en
}
