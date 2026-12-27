export interface ProposalSection {
  number: number;
  titleEn: string;
  titleAr: string;
  bodyEn?: string[];
  bodyAr?: string[];
  bulletsEn?: string[];
  bulletsAr?: string[];
  secondaryTitleEn?: string;
  secondaryTitleAr?: string;
  secondaryBulletsEn?: string[];
  secondaryBulletsAr?: string[];
}

export const PROPOSAL_META = {
  proposalLabelEn: 'Project Proposal: Designing an Effective Human Interface System',
  proposalLabelAr: 'مقترح المشروع: تصميم نظام واجهة إنسانية فعّال',
  projectTitleEn:
    'Design and Development of a User-Centered Human Interface for E-commerce Interactive Systems',
  projectTitleAr:
    'تصميم وتطوير واجهة إنسانية متمحورة حول المستخدم للأنظمة التفاعلية في التجارة الإلكترونية',
  supervisor: 'Prof. Dr. Farouk Ibrahim',
  date: '27/4/2026',
  timelineEn: '1 week',
  timelineAr: 'أسبوع واحد',
};

export const PROPOSAL_SECTIONS: ProposalSection[] = [
  {
    number: 2,
    titleEn: 'Introduction',
    titleAr: 'المقدمة',
    bodyEn: [
      'Human Interface (HI), often studied under Human-Computer Interaction (HCI), focuses on designing systems that are easy, efficient, and enjoyable for users. With the increasing reliance on digital systems, creating intuitive interfaces has become critical for usability, accessibility, and user satisfaction.',
      'This project aims to design a human-centered interface that enhances interaction between users and a digital system by applying usability principles and modern design techniques.',
    ],
    bodyAr: [
      'يركز مجال الواجهة الإنسانية (Human Interface)، والذي يُدرّس غالباً ضمن تفاعل الإنسان والحاسوب (HCI)، على تصميم أنظمة سهلة وفعّالة وممتعة للمستخدمين. ومع تزايد الاعتماد على الأنظمة الرقمية، أصبح تصميم واجهات بديهية أمراً أساسياً لسهولة الاستخدام وإتاحة الوصول ورضا المستخدم.',
      'يهدف هذا المشروع إلى تصميم واجهة متمحورة حول الإنسان تعزّز التفاعل بين المستخدم والنظام الرقمي من خلال تطبيق مبادئ سهولة الاستخدام وتقنيات التصميم الحديثة.',
    ],
  },
  {
    number: 3,
    titleEn: 'Problem Statement',
    titleAr: 'مشكلة البحث والمشروع',
    bodyEn: ['Many software systems suffer from poor interface design, leading to:'],
    bodyAr: ['تعاني العديد من الأنظمة البرمجية من ضعف تصميم الواجهات، مما يؤدي إلى:'],
    bulletsEn: [
      'User frustration',
      'Increased errors',
      'Low productivity',
      'Reduced system adoption',
    ],
    bulletsAr: [
      'إحباط المستخدم وصعوبة التصفح',
      'زيادة الأخطاء أثناء إدخال البيانات أو تنفيذ الطلبات',
      'انخفاض الإنتاجية وبطء إتمام المهام',
      'انخفاض معدّل قبول واعتماد النظام',
    ],
    secondaryTitleEn: 'There is a need to design interfaces that are:',
    secondaryTitleAr: 'لذلك توجد حاجة ماسة لتصميم واجهات تتسم بـ:',
    secondaryBulletsEn: [
      'User-friendly',
      'Accessible to diverse users',
      'Efficient and responsive',
    ],
    secondaryBulletsAr: [
      'سهلة الاستخدام وبديهية (User-friendly)',
      'متاحة لمختلف فئات المستخدمين (Accessible)',
      'فعّالة ومتجاوبة على جميع الشاشات (Efficient & Responsive)',
    ],
  },
  {
    number: 4,
    titleEn: 'Objectives',
    titleAr: 'أهداف المشروع',
    bodyEn: ['The main objectives of this project are:'],
    bodyAr: ['تتمثل الأهداف الرئيسية لهذا المشروع في:'],
    bulletsEn: [
      'To design an intuitive and user-friendly interface',
      'To apply usability principles (learnability, efficiency, memorability)',
      'To improve user experience (UX)',
      'To reduce user errors and interaction time',
      'To evaluate the interface using usability testing',
    ],
    bulletsAr: [
      'تصميم واجهة بديهية وسهلة الاستخدام',
      'تطبيق مبادئ سهولة الاستخدام (قابلية التعلم، الكفاءة، قابلية التذكر)',
      'تحسين تجربة المستخدم الشاملة (UX)',
      'تقليل أخطاء المستخدم وزمن التفاعل وإتمام المهام',
      'تقييم الواجهة عملياً عبر اختبارات قابلية الاستخدام',
    ],
  },
  {
    number: 5,
    titleEn: 'Scope of the Project',
    titleAr: 'نطاق المشروع',
    bodyEn: ['The project will focus on:'],
    bodyAr: ['يركز نطاق المشروع على المحاور التالية:'],
    bulletsEn: [
      'Designing a prototype interface (web or mobile application)',
      'Conducting user research and requirement analysis',
      'Implementing UI/UX design principles',
      'Testing usability with real users',
    ],
    bulletsAr: [
      'تصميم نموذج أولي تفاعلي للواجهة (تطبيق ويب متجاوب)',
      'إجراء بحث المستخدم وتحليل المتطلبات الوظيفية',
      'تطبيق مبادئ تصميم UI/UX وإتاحة الوصول',
      'اختبار قابلية الاستخدام مع مستخدمين حقيقيين وجمع ملاحظاتهم',
    ],
  },
];

export interface UcdPhase {
  step: number;
  titleEn: string;
  titleAr: string;
  dayWindowEn: string;
  dayWindowAr: string;
  itemsEn: string[];
  itemsAr: string[];
  implementedInAppEn: string;
  implementedInAppAr: string;
}

export const UCD_PHASES: UcdPhase[] = [
  {
    step: 1,
    titleEn: 'Requirement Analysis',
    titleAr: 'تحليل المتطلبات',
    dayWindowEn: 'Day 1',
    dayWindowAr: 'اليوم 1',
    itemsEn: [
      'Identify target users',
      'Define user needs and system requirements',
    ],
    itemsAr: [
      'تحديد المستخدمين المستهدفين (المتسوقون، الباحثون، المقيّمون)',
      'تحديد احتياجات المستخدم ومتطلبات النظام وقاعدة البيانات',
    ],
    implementedInAppEn: 'Mapped to the bilingual e-commerce catalog, clear navigation, and 7-table PostgreSQL schema.',
    implementedInAppAr: 'تم التنفيذ عبر كتالوج المتجر ثنائي اللغة، التنقل البسيط، ومخطط قاعدة بيانات PostgreSQL من 7 جداول.',
  },
  {
    step: 2,
    titleEn: 'Design Phase',
    titleAr: 'مرحلة التصميم',
    dayWindowEn: 'Day 2–3',
    dayWindowAr: 'اليوم 2–3',
    itemsEn: [
      'Create wireframes and mockups',
      'Design user interface elements (buttons, menus, forms)',
    ],
    itemsAr: [
      'إعداد المخططات الهيكلية (Wireframes) والنماذج البصرية',
      'تصميم عناصر الواجهة (الأزرار، القوائم، النماذج ورسائل التحقق)',
    ],
    implementedInAppEn: 'Applied clean 60-30-10 color contrast, accessible touch targets, and clear inline form validation.',
    implementedInAppAr: 'تم تطبيق تباين لوني مريح (60-30-10)، أزرار واضحة بحجم لمس مناسب، ونماذج تحقق فورية.',
  },
  {
    step: 3,
    titleEn: 'Prototyping',
    titleAr: 'بناء النموذج الأولي',
    dayWindowEn: 'Day 4–5',
    dayWindowAr: 'اليوم 4–5',
    itemsEn: [
      'Develop a functional prototype using HTML, CSS, JavaScript, and Java',
      'Figma / Adobe XD design-system specifications',
    ],
    itemsAr: [
      'تطوير نموذج أولي وظيفي باستخدام HTML وCSS وJavaScript وJava',
      'مواصفات نظام التصميم المتوافقة مع Figma وAdobe XD',
    ],
    implementedInAppEn: 'Live interactive storefront, cart drawer, checkout workflow, and standalone downloadable code files.',
    implementedInAppAr: 'متجر تفاعلي حي، سلة جانبية، إتمام طلب متكامل، بالإضافة إلى ملفات كود مستقلة جاهزة للتنزيل.',
  },
  {
    step: 4,
    titleEn: 'Evaluation',
    titleAr: 'التقييم واختبار الاستخدام',
    dayWindowEn: 'Day 6',
    dayWindowAr: 'اليوم 6',
    itemsEn: [
      'Conduct usability testing',
      'Collect feedback from users',
      'Measure performance (task completion time, error rate)',
    ],
    itemsAr: [
      'إجراء اختبارات قابلية الاستخدام عبر مهام واقعية',
      'جمع تقييمات المستخدمين واستبيان SUS',
      'قياس الأداء (زمن إتمام المهمة ومعدل الأخطاء)',
    ],
    implementedInAppEn: 'Built-in Usability Lab with live stopwatch, error counter, and 5-metric SUS survey stored in Cloud SQL.',
    implementedInAppAr: 'مختبر قابلية استخدام مدمج بمؤقت زمني، عدّاد أخطاء، واستبيان SUS محفوظ في قاعدة البيانات.',
  },
  {
    step: 5,
    titleEn: 'Refinement',
    titleAr: 'التحسين والتطوير المستمر',
    dayWindowEn: 'Day 7',
    dayWindowAr: 'اليوم 7',
    itemsEn: [
      'Improve the interface based on feedback',
    ],
    itemsAr: [
      'تحسين الواجهة وتقليل الاحتكاك استناداً إلى نتائج الاختبار والتقييم',
    ],
    implementedInAppEn: 'Actionable diagnostics highlight tasks exceeding target time or logging errors, paired with full documentation.',
    implementedInAppAr: 'تشخيص فوري للمهام التي تجاوزت الزمن المستهدف أو سجلت أخطاء، مع توثيق كامل ومختصر للتحميل.',
  },
];

export const TOOLS_AND_TECH = [
  {
    categoryEn: 'Design Tools',
    categoryAr: 'أدوات التصميم',
    itemsEn: 'Figma, Adobe XD',
    itemsAr: 'Figma, Adobe XD',
  },
  {
    categoryEn: 'Development Tools',
    categoryAr: 'أدوات التطوير',
    itemsEn: 'HTML, CSS, JavaScript, Java, PostgreSQL',
    itemsAr: 'HTML, CSS, JavaScript, Java, PostgreSQL',
  },
  {
    categoryEn: 'Testing Methods',
    categoryAr: 'أساليب الاختبار',
    itemsEn: 'Surveys, user testing sessions',
    itemsAr: 'الاستبيانات (SUS)، جلسات اختبار المستخدمين',
  },
];

export const EXPECTED_OUTCOMES = [
  {
    en: 'A fully designed and tested user interface prototype',
    ar: 'نموذج أولي مصمم ومختبر بالكامل لواجهة مستخدم تفاعلية',
  },
  {
    en: 'Improved usability and user satisfaction',
    ar: 'تحسّن ملموس في سهولة الاستخدام ورضا المستخدمين',
  },
  {
    en: 'Documentation of design process and evaluation results',
    ar: 'توثيق كامل لعملية التصميم ومخرجات التقييم وملف ملخص مختصر',
  },
];
