/**
 * Words for the pages behind the dashboard menu, in English and Arabic.
 * The home keeps its own file (dashboard-copy.ts); this one covers the rest so
 * each page can be reviewed as one piece.
 */

export interface PagesCopy {
  common: {
    tryAgain: string
    loading: string
    notSet: string
    open: string
    change: string
    manage: string
  }

  goals: {
    title: string
    description: string
    newGoal: string
    emptyTitle: string
    emptyBody: string
    emptyCta: string
    errorTitle: string
    errorBody: string
    days: (count: number) => string
    openGoal: (title: string) => string
    status: Record<string, string>
  }

  collaborations: {
    title: string
    description: string
    tabsLabel: string
    tabAll: string
    tabRequests: string
    tabAsMentor: string
    tabAsLearner: string
    activeHeading: string
    otherHeading: string
    emptyTitle: string
    emptyBodyLearner: string
    emptyBodyMentor: string
    addUniversity: string
    createGoal: string
    claimLink: string
    openLink: string
    requestsEmptyTitle: string
    requestsEmptyBody: string
    asMentorEmptyTitle: string
    asMentorEmptyBody: string
    asLearnerEmptyTitle: string
    asLearnerEmptyBody: string
    errorTitle: string
    errorBody: string
    noProfileTitle: string
    noProfileBody: string
    completeProfile: string
  }

  offers: {
    title: string
    description: string
    add: string
    emptyTitle: string
    emptyBody: string
    emptyCta: string
    errorTitle: string
    errorBody: string
    actionFailed: string
    reorderNote: string
    loading: string
  }

  availability: {
    title: string
    description: string
    errorTitle: string
    errorBody: string
    loading: string
    calendar: {
      title: string
      body: string
      benefits: string[]
      connect: string
      connecting: string
      privacy: string
      connectedTitle: string
      connectedBody: string
      offTitle: string
      offBody: string
      failed: string
    }
  }

  settings: {
    title: string
    description: string
    groupAccount: string
    groupPreferences: string
    groupMentoring: string
    groupLearning: string
    profile: string
    profileHint: string
    publicLink: string
    publicLinkUnset: string
    university: string
    universityUnset: string
    language: string
    languageHint: string
    appearance: string
    appearanceLight: string
    appearanceDark: string
    offers: string
    offersValue: (active: number, total: number) => string
    offersNone: string
    openTimes: string
    /** Hours a week, e.g. 6 or 7.5. */
    openTimesValue: (hours: number) => string
    openTimesNone: string
    mentorDetails: string
    mentorDetailsValue: (count: number) => string
    mentorDetailsNone: string
    goals: string
    goalsValue: (count: number) => string
    goalsNone: string
  }

  university: {
    title: string
    description: string
    back: string
    memberEyebrow: string
    memberBody: (role: string) => string
    roles: Record<string, string>
    manageSchool: string
    joinTitle: string
    joinBody: string
    codeLabel: string
    codeHint: string
    codePlaceholder: string
    join: string
    joining: string
    orDivider: string
    emailTitle: string
    emailBody: string
    emailCheck: string
    emailChecking: string
    joined: (name: string) => string
    errors: {
      invalidCode: string
      expiredCode: string
      noDomain: string
      already: string
      generic: string
    }
  }

  profile: {
    title: string
    description: string
    loading: string
    errorTitle: string
    errorBody: string
    notFoundTitle: string
    notFoundBody: string
    completion: string
    completionLabel: (percent: number) => string
  }

  mentorProfile: {
    title: string
    description: string
    save: string
    saving: string
    saved: string
  }
}

const en: PagesCopy = {
  common: {
    tryAgain: 'Try again',
    loading: 'Loading',
    notSet: 'Not set',
    open: 'Open',
    change: 'Change',
    manage: 'Manage',
  },

  goals: {
    title: 'My goals',
    description: 'Each goal becomes a short plan with milestones you can work through with a mentor.',
    newGoal: 'New goal',
    emptyTitle: 'Start with one goal',
    emptyBody:
      'Say what you want to reach in your own words. We turn it into a plan with milestones, and you can ask a mentor to help with it.',
    emptyCta: 'Create my first goal',
    errorTitle: 'We could not load your goals',
    errorBody: 'Your goals are safe. This page just did not load. Please try again in a moment.',
    days: (count) => (count === 1 ? '1 day' : `${count} days`),
    openGoal: (title) => `Open goal: ${title}`,
    status: {
      draft: 'Draft',
      active: 'In progress',
      in_progress: 'In progress',
      paused: 'Paused',
      completed: 'Done',
      archived: 'Archived',
      cancelled: 'Cancelled',
    },
  },

  collaborations: {
    title: 'Collaborations',
    description: 'The people you work with, and the requests waiting for an answer.',
    tabsLabel: 'Filter collaborations',
    tabAll: 'All',
    tabRequests: 'Requests',
    tabAsMentor: 'As mentor',
    tabAsLearner: 'As learner',
    activeHeading: 'Working together now',
    otherHeading: 'Everything else',
    emptyTitle: 'No collaborations yet',
    emptyBodyLearner:
      'A collaboration starts when you open a mentor’s OneLink and ask for an intro call. Your university can also pair you with alumni.',
    emptyBodyMentor:
      'A collaboration starts when a learner asks for your help. Share your OneLink so they can find you and send a request.',
    addUniversity: 'Add my university',
    createGoal: 'Create a goal',
    claimLink: 'Claim my OneLink',
    openLink: 'Open my OneLink',
    requestsEmptyTitle: 'No requests waiting',
    requestsEmptyBody: 'New requests from learners show up here so you can accept or decline them.',
    asMentorEmptyTitle: 'Nobody to mentor yet',
    asMentorEmptyBody: 'When a learner asks to work with you, they appear here.',
    asLearnerEmptyTitle: 'No mentor yet',
    asLearnerEmptyBody: 'Open a mentor’s OneLink and ask them to help with one of your goals.',
    errorTitle: 'We could not load your collaborations',
    errorBody: 'Nothing is lost. This page just did not load. Please try again in a moment.',
    noProfileTitle: 'Finish your profile first',
    noProfileBody: 'Collaborations appear here once your profile is set up.',
    completeProfile: 'Go to my profile',
  },

  offers: {
    title: 'Offers',
    description: 'What learners can ask you for: a first call, a review, a mock interview. Shown on your public page.',
    add: 'Add offer',
    emptyTitle: 'No offers yet',
    emptyBody: 'Add one thing you can help with, so learners know what to ask you for. An intro call is a good start.',
    emptyCta: 'Create my first offer',
    errorTitle: 'We could not load your offers',
    errorBody: 'Your offers are safe. This page just did not load. Please try again in a moment.',
    actionFailed: 'That change was not saved. Please try again.',
    reorderNote: 'Use the arrows to change the order. Learners see your offers in this order.',
    loading: 'Loading your offers',
  },

  availability: {
    title: 'Availability',
    description: 'The weekly hours when learners can book time with you.',
    errorTitle: 'We could not load your availability',
    errorBody: 'Your hours are safe. This page just did not load. Please try again in a moment.',
    loading: 'Loading your availability',
    calendar: {
      title: 'Connect Google Calendar',
      body: 'Busy times in your calendar are blocked here by themselves.',
      benefits: ['Blocks times when you are busy', 'Keeps your availability up to date', 'Prevents double bookings'],
      connect: 'Connect calendar',
      connecting: 'Connecting',
      privacy: 'We only read whether you are busy or free. No event details are stored.',
      connectedTitle: 'Google Calendar is connected',
      connectedBody: 'Busy times in your calendar are blocked from booking.',
      offTitle: 'Calendar sync is not available yet',
      offBody: 'You can still set your weekly hours above. Learners book inside those hours.',
      failed: 'We could not start the connection. Please try again.',
    },
  },

  settings: {
    title: 'Settings',
    description: 'Your account, how the app looks, and what you offer.',
    groupAccount: 'Account',
    groupPreferences: 'Preferences',
    groupMentoring: 'Mentoring',
    groupLearning: 'Learning',
    profile: 'Name and photo',
    profileHint: 'Add your name',
    publicLink: 'OneLink (your public page)',
    publicLinkUnset: 'Not claimed yet',
    university: 'University',
    universityUnset: 'Not joined',
    language: 'Language',
    languageHint: 'English or Arabic',
    appearance: 'Appearance',
    appearanceLight: 'Light',
    appearanceDark: 'Dark',
    offers: 'Offers',
    offersValue: (active, total) => (active === total ? `${total} active` : `${active} of ${total} active`),
    offersNone: 'None yet',
    openTimes: 'Availability',
    openTimesValue: (hours) => `${hours} ${hours === 1 ? 'hour' : 'hours'} a week`,
    openTimesNone: 'No hours set',
    mentorDetails: 'Topics you mentor on',
    mentorDetailsValue: (count) => (count === 1 ? '1 topic' : `${count} topics`),
    mentorDetailsNone: 'None yet',
    goals: 'Goals',
    goalsValue: (count) => (count === 1 ? '1 goal' : `${count} goals`),
    goalsNone: 'None yet',
  },

  university: {
    title: 'University',
    description: 'Join your university to see its mentors and programs.',
    back: 'Settings',
    memberEyebrow: 'Your university',
    memberBody: (role) => `You are a ${role} here.`,
    roles: { admin: 'school admin', mentor: 'mentor', mentee: 'learner' },
    manageSchool: 'Manage school',
    joinTitle: 'Join with an invite code',
    joinBody: 'Your university or career office sends this code by email.',
    codeLabel: 'Invite code',
    codeHint: 'Letters and numbers, for example AB12CD34.',
    codePlaceholder: 'AB12CD34',
    join: 'Join',
    joining: 'Joining',
    orDivider: 'No code?',
    emailTitle: 'Check with your university email',
    emailBody: 'If you signed up with your university email address, we can find your school from it.',
    emailCheck: 'Check my email address',
    emailChecking: 'Checking',
    joined: (name) => `You joined ${name}.`,
    errors: {
      invalidCode: 'That code did not work. Check the spelling, or ask your university for a new one.',
      expiredCode: 'That code has expired. Ask your university for a new one.',
      noDomain: 'We could not find a university for your email address. Use an invite code instead.',
      already: 'You are already a member of this university.',
      generic: 'We could not add you just now. Please try again in a moment.',
    },
  },

  profile: {
    title: 'Profile',
    description: 'What mentors and learners see about you. Each section saves on its own.',
    loading: 'Loading your profile',
    errorTitle: 'We could not load your profile',
    errorBody: 'Your details are safe. This page just did not load. Please try again in a moment.',
    notFoundTitle: 'No profile yet',
    notFoundBody: 'We could not find a profile for this account.',
    completion: 'Profile strength',
    completionLabel: (percent) => `Profile ${percent}% complete`,
  },

  mentorProfile: {
    title: 'Mentor details',
    description: 'The topics you mentor on and the experience behind them. Shown on your public page.',
    save: 'Save changes',
    saving: 'Saving',
    saved: 'Saved',
  },
}

const ar: PagesCopy = {
  common: {
    tryAgain: 'حاول مرة أخرى',
    loading: 'جارٍ التحميل',
    notSet: 'غير محدد',
    open: 'فتح',
    change: 'تغيير',
    manage: 'إدارة',
  },

  goals: {
    title: 'أهدافي',
    description: 'كل هدف يتحول إلى خطة قصيرة بمراحل يمكنك إنجازها مع مرشد.',
    newGoal: 'هدف جديد',
    emptyTitle: 'ابدأ بهدف واحد',
    emptyBody: 'اكتب ما تريد الوصول إليه بكلماتك. نحوّله إلى خطة بمراحل، ويمكنك طلب مساعدة مرشد فيه.',
    emptyCta: 'أنشئ هدفي الأول',
    errorTitle: 'تعذّر تحميل أهدافك',
    errorBody: 'أهدافك محفوظة. لم تُحمَّل الصفحة فقط. حاول مرة أخرى بعد قليل.',
    days: (count) => (count === 1 ? 'يوم واحد' : count === 2 ? 'يومان' : `${count} يومًا`),
    openGoal: (title) => `فتح الهدف: ${title}`,
    status: {
      draft: 'مسودة',
      active: 'قيد التنفيذ',
      in_progress: 'قيد التنفيذ',
      paused: 'متوقف مؤقتًا',
      completed: 'مكتمل',
      archived: 'مؤرشف',
      cancelled: 'ملغى',
    },
  },

  collaborations: {
    title: 'التعاونات',
    description: 'الأشخاص الذين تعمل معهم، والطلبات التي تنتظر ردًّا.',
    tabsLabel: 'تصفية التعاونات',
    tabAll: 'الكل',
    tabRequests: 'الطلبات',
    tabAsMentor: 'كمرشد',
    tabAsLearner: 'كمتعلم',
    activeHeading: 'تعملون معًا الآن',
    otherHeading: 'البقية',
    emptyTitle: 'لا توجد تعاونات بعد',
    emptyBodyLearner: 'يبدأ التعاون عندما تفتح رابط OneLink لمرشد وتطلب مكالمة تعارف. يمكن لجامعتك أيضًا ربطك بخرّيجيها.',
    emptyBodyMentor: 'يبدأ التعاون عندما يطلب متعلم مساعدتك. شارك رابط OneLink ليجدك المتعلمون ويرسلوا طلبًا.',
    addUniversity: 'أضف جامعتي',
    createGoal: 'أنشئ هدفًا',
    claimLink: 'احجز رابط OneLink',
    openLink: 'افتح رابطي',
    requestsEmptyTitle: 'لا توجد طلبات بانتظارك',
    requestsEmptyBody: 'تظهر طلبات المتعلمين الجديدة هنا لتقبلها أو ترفضها.',
    asMentorEmptyTitle: 'لا يوجد من ترشده بعد',
    asMentorEmptyBody: 'عندما يطلب متعلم العمل معك سيظهر هنا.',
    asLearnerEmptyTitle: 'لا يوجد مرشد بعد',
    asLearnerEmptyBody: 'افتح رابط OneLink لمرشد واطلب منه مساعدتك في أحد أهدافك.',
    errorTitle: 'تعذّر تحميل تعاوناتك',
    errorBody: 'لم يُفقد شيء. لم تُحمَّل الصفحة فقط. حاول مرة أخرى بعد قليل.',
    noProfileTitle: 'أكمل ملفك الشخصي أولًا',
    noProfileBody: 'تظهر التعاونات هنا بعد إعداد ملفك الشخصي.',
    completeProfile: 'إلى ملفي الشخصي',
  },

  offers: {
    title: 'العروض',
    description: 'ما يمكن للمتعلمين طلبه منك: مكالمة أولى، مراجعة، مقابلة تجريبية. تظهر في صفحتك العامة.',
    add: 'أضف عرضًا',
    emptyTitle: 'لا توجد عروض بعد',
    emptyBody: 'أضف شيئًا واحدًا تستطيع المساعدة فيه ليعرف المتعلمون ما يطلبونه منك. مكالمة تعارف بداية جيدة.',
    emptyCta: 'أنشئ عرضي الأول',
    errorTitle: 'تعذّر تحميل عروضك',
    errorBody: 'عروضك محفوظة. لم تُحمَّل الصفحة فقط. حاول مرة أخرى بعد قليل.',
    actionFailed: 'لم يُحفظ هذا التغيير. حاول مرة أخرى.',
    reorderNote: 'استخدم الأسهم لتغيير الترتيب. يرى المتعلمون عروضك بهذا الترتيب.',
    loading: 'جارٍ تحميل عروضك',
  },

  availability: {
    title: 'التوافر',
    description: 'الساعات الأسبوعية التي يمكن للمتعلمين حجز وقت معك فيها.',
    errorTitle: 'تعذّر تحميل أوقاتك المتاحة',
    errorBody: 'ساعاتك محفوظة. لم تُحمَّل الصفحة فقط. حاول مرة أخرى بعد قليل.',
    loading: 'جارٍ تحميل أوقاتك المتاحة',
    calendar: {
      title: 'اربط تقويم Google',
      body: 'تُحجب أوقات انشغالك في التقويم هنا تلقائيًا.',
      benefits: ['يحجب الأوقات التي تكون مشغولًا فيها', 'يبقي أوقاتك المتاحة محدّثة', 'يمنع الحجز المزدوج'],
      connect: 'اربط التقويم',
      connecting: 'جارٍ الربط',
      privacy: 'نقرأ فقط إن كنت مشغولًا أو متاحًا. لا تُحفظ تفاصيل المواعيد.',
      connectedTitle: 'تقويم Google مرتبط',
      connectedBody: 'أوقات انشغالك في التقويم محجوبة عن الحجز.',
      offTitle: 'مزامنة التقويم غير متاحة بعد',
      offBody: 'يمكنك تحديد ساعاتك الأسبوعية في الأعلى. يحجز المتعلمون ضمن هذه الساعات.',
      failed: 'تعذّر بدء الربط. حاول مرة أخرى.',
    },
  },

  settings: {
    title: 'الإعدادات',
    description: 'حسابك، ومظهر التطبيق، وما تقدّمه.',
    groupAccount: 'الحساب',
    groupPreferences: 'التفضيلات',
    groupMentoring: 'الإرشاد',
    groupLearning: 'التعلّم',
    profile: 'الاسم والصورة',
    profileHint: 'أضف اسمك',
    publicLink: 'رابط OneLink (صفحتك العامة)',
    publicLinkUnset: 'لم يُحجز بعد',
    university: 'الجامعة',
    universityUnset: 'لم تنضم بعد',
    language: 'اللغة',
    languageHint: 'الإنجليزية أو العربية',
    appearance: 'المظهر',
    appearanceLight: 'فاتح',
    appearanceDark: 'داكن',
    offers: 'العروض',
    offersValue: (active, total) => (active === total ? `${total} مفعّلة` : `${active} من ${total} مفعّلة`),
    offersNone: 'لا يوجد بعد',
    openTimes: 'التوافر',
    openTimesValue: (hours) =>
      hours === 1
        ? 'ساعة واحدة أسبوعيًا'
        : hours === 2
          ? 'ساعتان أسبوعيًا'
          : hours > 2 && hours <= 10
            ? `${hours} ساعات أسبوعيًا`
            : `${hours} ساعة أسبوعيًا`,
    openTimesNone: 'لم تُحدَّد ساعات',
    mentorDetails: 'مواضيع الإرشاد',
    mentorDetailsValue: (count) => (count === 1 ? 'موضوع واحد' : count === 2 ? 'موضوعان' : `${count} مواضيع`),
    mentorDetailsNone: 'لا يوجد بعد',
    goals: 'الأهداف',
    goalsValue: (count) => (count === 1 ? 'هدف واحد' : count === 2 ? 'هدفان' : `${count} أهداف`),
    goalsNone: 'لا يوجد بعد',
  },

  university: {
    title: 'الجامعة',
    description: 'انضم إلى جامعتك لترى مرشديها وبرامجها.',
    back: 'الإعدادات',
    memberEyebrow: 'جامعتك',
    memberBody: (role) => `أنت ${role} هنا.`,
    roles: { admin: 'مشرف الجامعة', mentor: 'مرشد', mentee: 'متعلم' },
    manageSchool: 'إدارة الجامعة',
    joinTitle: 'انضم برمز دعوة',
    joinBody: 'ترسل جامعتك أو مكتب التوظيف هذا الرمز بالبريد الإلكتروني.',
    codeLabel: 'رمز الدعوة',
    codeHint: 'حروف وأرقام، مثل AB12CD34.',
    codePlaceholder: 'AB12CD34',
    join: 'انضم',
    joining: 'جارٍ الانضمام',
    orDivider: 'لا تملك رمزًا؟',
    emailTitle: 'تحقّق ببريدك الجامعي',
    emailBody: 'إذا سجّلت ببريدك الجامعي فيمكننا إيجاد جامعتك منه.',
    emailCheck: 'تحقّق من بريدي',
    emailChecking: 'جارٍ التحقق',
    joined: (name) => `انضممت إلى ${name}.`,
    errors: {
      invalidCode: 'لم يعمل هذا الرمز. تحقّق من كتابته أو اطلب رمزًا جديدًا من جامعتك.',
      expiredCode: 'انتهت صلاحية هذا الرمز. اطلب رمزًا جديدًا من جامعتك.',
      noDomain: 'لم نجد جامعة لبريدك الإلكتروني. استخدم رمز دعوة بدلًا من ذلك.',
      already: 'أنت عضو في هذه الجامعة بالفعل.',
      generic: 'تعذّرت إضافتك الآن. حاول مرة أخرى بعد قليل.',
    },
  },

  profile: {
    title: 'الملف الشخصي',
    description: 'ما يراه المرشدون والمتعلمون عنك. يُحفظ كل قسم على حدة.',
    loading: 'جارٍ تحميل ملفك الشخصي',
    errorTitle: 'تعذّر تحميل ملفك الشخصي',
    errorBody: 'بياناتك محفوظة. لم تُحمَّل الصفحة فقط. حاول مرة أخرى بعد قليل.',
    notFoundTitle: 'لا يوجد ملف شخصي بعد',
    notFoundBody: 'لم نجد ملفًا شخصيًا لهذا الحساب.',
    completion: 'قوة الملف الشخصي',
    completionLabel: (percent) => `اكتمل الملف بنسبة ${percent}%`,
  },

  mentorProfile: {
    title: 'بيانات الإرشاد',
    description: 'المواضيع التي ترشد فيها والخبرة التي تستند إليها. تظهر في صفحتك العامة.',
    save: 'حفظ التغييرات',
    saving: 'جارٍ الحفظ',
    saved: 'تم الحفظ',
  },
}

export function getPagesCopy(locale: string): PagesCopy {
  return locale === 'ar' ? ar : en
}
