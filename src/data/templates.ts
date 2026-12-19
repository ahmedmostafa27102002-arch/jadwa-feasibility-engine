import type { FeasibilityInputs } from '../engine/financialModel';
import { MARKET_PRESETS } from './marketTemplates';

export const CURRENCY_OPTIONS: { code: string; label: string }[] = [
  { code: 'ج.م', label: 'ج.م — الجنيه المصري' },
  { code: 'ر.س', label: 'ر.س — الريال السعودي' },
  { code: 'د.إ', label: 'د.إ — الدرهم الإماراتي' },
  { code: 'د.ك', label: 'د.ك — الدينار الكويتي' },
  { code: '$', label: '$ — الدولار الأمريكي' },
  { code: '€', label: '€ — اليورو' },
];

export const ZAGAZIG_CENTER_TEMPLATE: FeasibilityInputs = {
  id: 'zagazig-speech-center',
  projectName: 'مركز مختص بالتخاطب وتنمية المهارات وتعديل السلوك',
  institutionOrOwner: 'معهد العبور العالي للإدارة ونظم المعلومات — الفرقة الرابعة (BUS-37)',
  location: 'مدينة الزقازيق، محافظة الشرقية (مقر 300 م²)',
  legalForm: 'شركة ذات مسؤولية محدودة (ذ.م.م)',
  currency: 'ج.م',
  unitLabelSingular: 'جلسة',
  unitLabelPlural: 'جلسات',

  // الطاقة الاستيعابية والتسعير (شريحة 2 و 12 و 14)
  providersCount: 4,
  unitsPerProviderPerDay: 6,
  workingDaysPerMonth: 26, // 4 × 6 × 26 = 624 جلسة شهرياً
  useManualMaxCapacity: false,
  manualMaxCapacity: 624,
  unitPrice: 650,
  variableCostPerUnit: 50,
  variableCostNote: 'أوراق عمل (20 ج) + تعقيم بعد الجلسة (15 ج) + خامات وأدوات مستهلكة (15 ج)',

  // 7.1 التكاليف الاستثمارية (شريحة 14)
  fixedAssets: [
    { id: 'fa-1', name: 'تشطيبات وتجهيز شقة جاهزة وعزل صوتي', cost: 70000, usefulLifeYears: 5 },
    { id: 'fa-2', name: 'أثاث مكتبي وتجهيزات غرف الأطفال والاستقبال', cost: 90000, usefulLifeYears: 5 },
    { id: 'fa-3', name: 'أدوات تخاطب وتنمية مهارات وتكامل حسي واختبارات مقننة', cost: 75000, usefulLifeYears: 5 },
    { id: 'fa-4', name: 'أجهزة كمبيوتر وتجهيزات تقنية', cost: 25000, usefulLifeYears: 5 },
    { id: 'fa-5', name: 'كاميرات ونظام مشاهدة مؤمّن لولي الأمر', cost: 50000, usefulLifeYears: 5 },
    { id: 'fa-6', name: 'تجهيزات بيئية ثابتة (طفايات حريق، ستائر عزل، إضاءة موفرة)', cost: 5800, usefulLifeYears: 5 },
  ],
  setupExpenses: [
    { id: 'se-1', name: 'تراخيص ورسوم قانونية وتأسيس الشركة (مصروف تأسيس)', cost: 30000 },
    { id: 'se-2', name: 'دعاية وحملة افتتاح وتسويق تمهيدي', cost: 25000 },
    { id: 'se-3', name: 'مصاريف واحتياطي تجهيزات بيئية وسلامة', cost: 9200 },
  ],
  refundableDeposits: [
    { id: 'rd-1', name: 'مقدم وتأمين إيجار المقر (أصل مسترد / مدفوع مقدماً)', cost: 60000 },
  ],
  workingCapitalMonths: 3,
  autoWorkingCapital: true,
  manualWorkingCapital: 300000,

  // 6.3 فريق العمل — 8 أفراد = 75,000 ج (شريحة 13)
  staff: [
    {
      id: 'st-1',
      role: 'مدير المركز / الشريك المدير',
      qualification: 'مؤهل جامعي مناسب — خبرة إدارية',
      count: 1,
      monthlySalaryPerPerson: 12000,
    },
    {
      id: 'st-2',
      role: 'أخصائي تخاطب وتنمية مهارات',
      qualification: 'تربية خاصة / علوم ذوي احتياجات خاصة (1-2 سنة)',
      count: 2,
      monthlySalaryPerPerson: 12000,
    },
    {
      id: 'st-3',
      role: 'أخصائي تنمية مهارات وتعديل سلوك',
      qualification: 'تربية خاصة أو مؤهل مناسب (1-2 سنة)',
      count: 2,
      monthlySalaryPerPerson: 10000,
    },
    {
      id: 'st-4',
      role: 'أخصائي قياس وتقييم نفسي/تربوي',
      qualification: 'آداب علم نفس / صحة نفسية — إجادة الاختبارات',
      count: 1,
      monthlySalaryPerPerson: 8000,
    },
    {
      id: 'st-5',
      role: 'موظف استقبال وإدارة وحجوزات',
      qualification: 'مؤهل مناسب — خبرة استقبال ومتابعة',
      count: 1,
      monthlySalaryPerPerson: 8000,
    },
    {
      id: 'st-6',
      role: 'عامل نظافة وتعقيم (دوام جزئي)',
      qualification: 'النظافة والتعقيم اليومي',
      count: 1,
      monthlySalaryPerPerson: 3000,
    },
  ],

  // 7.2 المصروفات النقدية الشهرية التشغيلية = 25,000 ج (شريحة 14)
  monthlyOpex: [
    { id: 'op-1', name: 'إيجار المقر الشهري (300 متر مربع)', cost: 12000 },
    { id: 'op-2', name: 'كهرباء ومياه وإنترنت', cost: 3000 },
    { id: 'op-3', name: 'أدوات ومستلزمات تشغيل شهرية', cost: 1000 },
    { id: 'op-4', name: 'تسويق وإعلانات شهرية (سوشيال ميديا وعلاقات حضانات)', cost: 5000 },
    { id: 'op-5', name: 'صيانة دورية للمقر والتجهيزات', cost: 1000 },
    { id: 'op-6', name: 'مواد نظافة وتعقيم شهرية', cost: 1000 },
    { id: 'op-7', name: 'احتياطي مصروفات غير متوقعة', cost: 2000 },
  ],

  // الضرائب والسيناريوهات والتوقعات (شريحة 15)
  taxRatePercent: 22.5,
  realisticUtilizationPercent: 40.0641, // 250 / 624 = 40.0641% -> 250 جلسة بالضبط
  conservativeUnits: 200,
  annualVolumeGrowthPercent: 15,
  annualPriceGrowthPercent: 10,
  annualCostInflationPercent: 10,
  discountRatePercent: 20,

  financing: {
    loanEnabled: false,
    loanAmount: 300000,
    annualInterestRatePercent: 15,
    termYears: 5,
  },
  report: {
    preparedBy: 'أحمد مصطفى',
    supervisor: '',
    projectDescription:
      'إنشاء مركز متخصص في التخاطب وتنمية مهارات الأطفال وتعديل السلوك بمدينة الزقازيق، على مساحة 300 م²، يقدم جلسات فردية يقدمها 4 أخصائيين بطاقة 6 جلسات يومياً لكل أخصائي لمدة 26 يوم عمل شهرياً، مع نظام مشاهدة مؤمّن لولي الأمر.',
    marketStudy:
      'يستهدف المركز أسر الأطفال الذين يعانون من تأخر الكلام واضطرابات النطق وصعوبات التعلم واضطرابات السلوك في الزقازيق والمناطق المحيطة. يعتمد التسويق على وسائل التواصل الاجتماعي والشراكات مع الحضانات وأطباء الأطفال.',
    technicalStudy:
      'يتكون المقر من غرف جلسات معزولة صوتياً، وغرفة تقييم، واستقبال، وغرفة انتظار لأولياء الأمور. تشمل التجهيزات أدوات التخاطب والتكامل الحسي والاختبارات المقننة وأجهزة الكمبيوتر ونظام الكاميرات. يضم فريق العمل 8 أفراد بين إدارة وأخصائيين واستقبال ونظافة.',
    conclusion:
      'تشير المؤشرات المالية إلى أن المشروع مجدٍ اقتصادياً، حيث يحقق التعادل عند نسبة تشغيل منخفضة نسبياً، ويسترد رأس المال في فترة قصيرة بمعدل عائد مرتفع، مما يجعله فرصة استثمارية مناسبة.',
  },
};

export const STEEL_WORKSHOP_TEMPLATE: FeasibilityInputs = {
  id: 'steel-fabrication-workshop',
  projectName: 'ورشة تصنيع وتجميع هياكل ومعدات معدنية',
  institutionOrOwner: 'نموذج دراسة جدوى صناعية — قطاع الإنشاءات المعدنية',
  location: 'المنطقة الصناعية — العاشر من رمضان / بلبيس',
  legalForm: 'شركة ذات مسؤولية محدودة (ذ.م.م)',
  currency: 'ج.م',
  unitLabelSingular: 'طن مصنّع',
  unitLabelPlural: 'أطنان مصنّعة',

  providersCount: 3,
  unitsPerProviderPerDay: 0.5,
  workingDaysPerMonth: 26,
  useManualMaxCapacity: true,
  manualMaxCapacity: 40,
  unitPrice: 18500,
  variableCostPerUnit: 4500,
  variableCostNote: 'سلك لحام، أسطوانات قطع وجلخ، غازات صناعية، ومستهلكات دهان للطن',

  fixedAssets: [
    { id: 'sfa-1', name: 'ماكينات لحام CO2/MIG ومنشار ترددي ومثقاب شجرة', cost: 380000, usefulLifeYears: 7 },
    { id: 'sfa-2', name: 'ونش علوي خفيف ومعدات مناولة وترابيزات تجميع (Fit-up)', cost: 240000, usefulLifeYears: 7 },
    { id: 'sfa-3', name: 'ضواغط هواء ومعدات دهان وقياس هندسي', cost: 95000, usefulLifeYears: 5 },
    { id: 'sfa-4', name: 'أجهزة كمبيوتر للرسم الهندسي (AutoCAD / Tekla) ومكتب فني', cost: 65000, usefulLifeYears: 5 },
  ],
  setupExpenses: [
    { id: 'sse-1', name: 'تراخيص صناعية وسجل صناعي وسلامة مهنية', cost: 55000 },
    { id: 'sse-2', name: 'تجهيز توصيلات كهرباء القوى ولوحات التوزيع', cost: 45000 },
  ],
  refundableDeposits: [
    { id: 'srd-1', name: 'تأمين ومقدم إيجار هنجر صناعي', cost: 90000 },
  ],
  workingCapitalMonths: 2,
  autoWorkingCapital: true,
  manualWorkingCapital: 360000,

  staff: [
    { id: 'sst-1', role: 'مهندس / مشرف إنتاج ومكتب فني (Shop Drawings)', qualification: 'خبرة لوحات وتصنيع', count: 1, monthlySalaryPerPerson: 18000 },
    { id: 'sst-2', role: 'فني براد هياكل معدنية (Steel Fitter)', qualification: 'قراءة لوحات وتجميع', count: 2, monthlySalaryPerPerson: 14000 },
    { id: 'sst-3', role: 'فني لحام معتمد (CO2 / SMAW)', qualification: 'خبرة لحام هياكل', count: 3, monthlySalaryPerPerson: 13000 },
    { id: 'sst-4', role: 'مساعد براد وعامل تشطيب ومناولة', qualification: 'خبرة ورش', count: 2, monthlySalaryPerPerson: 8000 },
    { id: 'sst-5', role: 'محاسب وإداري مشتريات ومبيعات', qualification: 'بكالوريوس تجارة / إدارة', count: 1, monthlySalaryPerPerson: 10000 },
  ],
  monthlyOpex: [
    { id: 'sop-1', name: 'إيجار الهنجر الصناعي الشهري', cost: 30000 },
    { id: 'sop-2', name: 'كهرباء قوى ومياه واتصالات', cost: 14000 },
    { id: 'sop-3', name: 'صيانة معدات وماكينات اللحام', cost: 5000 },
    { id: 'sop-4', name: 'نقل ومشال وتسويق للمقاولين', cost: 7000 },
    { id: 'sop-5', name: 'مهمات سلامة وصحة مهنية واحتياطي طوارئ', cost: 4000 },
  ],

  taxRatePercent: 22.5,
  realisticUtilizationPercent: 55,
  conservativeUnits: 18,
  annualVolumeGrowthPercent: 12,
  annualPriceGrowthPercent: 10,
  annualCostInflationPercent: 10,
  discountRatePercent: 22,

  financing: {
    loanEnabled: true,
    loanAmount: 600000,
    annualInterestRatePercent: 18,
    termYears: 5,
  },
  report: {
    preparedBy: 'أحمد مصطفى',
    supervisor: '',
    projectDescription:
      'إنشاء ورشة لتصنيع وتجميع الهياكل والمعدات المعدنية في المنطقة الصناعية بالعاشر من رمضان / بلبيس، تعتمد على تنفيذ لوحات التصنيع (Shop Drawings) لصالح المقاولين وشركات الإنشاءات المعدنية.',
    marketStudy:
      'يستهدف المشروع مقاولي الباطن وشركات الإنشاءات المعدنية والمصانع في المدن الصناعية بالشرقية، والتي تحتاج إلى طاقات تصنيع إضافية لتنفيذ الهياكل والمعدات.',
    technicalStudy:
      'تشمل التجهيزات ماكينات اللحام والقطع والمثقاب وونش علوي وترابيزات التجميع، مع مكتب فني لقراءة وإعداد اللوحات باستخدام AutoCAD و Tekla Structures.',
    conclusion:
      'تعتمد جدوى الورشة على تحقيق نسبة تشغيل مستقرة من خلال تعاقدات مع المقاولين، وتوضح المؤشرات المالية مدى قدرة المشروع على سداد القرض وتحقيق عائد مناسب.',
  },
};

export const BLANK_PROJECT_TEMPLATE: FeasibilityInputs = {
  id: 'blank-custom-project',
  projectName: 'مشروع جديد — دراسة جدوى مالية',
  institutionOrOwner: 'إعداد: أحمد مصطفى',
  location: 'مصر',
  legalForm: 'شركة ذات مسؤولية محدودة / منشأة فردية',
  currency: 'ج.م',
  unitLabelSingular: 'وحدة / خدمة',
  unitLabelPlural: 'وحدات / خدمات',

  providersCount: 2,
  unitsPerProviderPerDay: 5,
  workingDaysPerMonth: 26,
  useManualMaxCapacity: false,
  manualMaxCapacity: 260,
  unitPrice: 500,
  variableCostPerUnit: 100,
  variableCostNote: 'خامات ومستلزمات مباشرة لكل وحدة مباعة',

  fixedAssets: [
    { id: 'bfa-1', name: 'تجهيزات وتشطيبات المقر', cost: 100000, usefulLifeYears: 5 },
    { id: 'bfa-2', name: 'معدات وأجهزة وأثاث', cost: 150000, usefulLifeYears: 5 },
  ],
  setupExpenses: [
    { id: 'bse-1', name: 'رسوم تأسيس وتراخيص وتسويق افتتاحي', cost: 30000 },
  ],
  refundableDeposits: [
    { id: 'brd-1', name: 'تأمين ومقدم إيجار', cost: 30000 },
  ],
  workingCapitalMonths: 3,
  autoWorkingCapital: true,
  manualWorkingCapital: 150000,

  staff: [
    { id: 'bst-1', role: 'مدير المشروع', qualification: 'خبرة إدارية', count: 1, monthlySalaryPerPerson: 12000 },
    { id: 'bst-2', role: 'فريق التشغيل وتقديم الخدمة', qualification: 'تخصص فني', count: 2, monthlySalaryPerPerson: 9000 },
  ],
  monthlyOpex: [
    { id: 'bop-1', name: 'إيجار شهري', cost: 10000 },
    { id: 'bop-2', name: 'مرافق وكهرباء وإنترنت', cost: 2500 },
    { id: 'bop-3', name: 'تسويق وإعلانات', cost: 4000 },
    { id: 'bop-4', name: 'صيانة ونثريات', cost: 1500 },
  ],

  taxRatePercent: 22.5,
  realisticUtilizationPercent: 45,
  conservativeUnits: 95,
  annualVolumeGrowthPercent: 12,
  annualPriceGrowthPercent: 10,
  annualCostInflationPercent: 10,
  discountRatePercent: 20,

  financing: {
    loanEnabled: false,
    loanAmount: 100000,
    annualInterestRatePercent: 15,
    termYears: 4,
  },
  report: {
    preparedBy: 'أحمد مصطفى',
    supervisor: '',
    projectDescription: 'اكتب هنا وصفاً مختصراً لفكرة المشروع وموقعه والخدمات أو المنتجات التي يقدمها.',
    marketStudy: 'اكتب هنا ملخص الدراسة التسويقية: العملاء المستهدفون، المنافسون، وخطة التسويق.',
    technicalStudy: 'اكتب هنا ملخص الدراسة الفنية: المقر، التجهيزات، العمالة، ومراحل التشغيل.',
    conclusion: 'اكتب هنا الخلاصة والتوصية النهائية بناءً على المؤشرات المالية.',
  },
};

/** يكمّل أي دراسة محفوظة قديماً بالحقول الجديدة (التمويل ونصوص التقرير) */
export function normalizeInputs(raw: Partial<FeasibilityInputs>): FeasibilityInputs {
  const base = ZAGAZIG_CENTER_TEMPLATE;
  return {
    ...base,
    ...raw,
    financing: { ...base.financing, ...(raw.financing ?? { loanEnabled: false }) },
    report: { ...base.report, ...(raw.report ?? {}) },
  } as FeasibilityInputs;
}

export const PRESET_TEMPLATES: { label: string; badge: string; data: FeasibilityInputs }[] = [
  {
    label: 'مركز التخاطب وتنمية المهارات (دراسة الزقازيق)',
    badge: 'مشروع التخرج BUS-37',
    data: ZAGAZIG_CENTER_TEMPLATE,
  },
  {
    label: 'ورشة تصنيع هياكل معدنية (نموذج صناعي)',
    badge: 'قطاع صناعي',
    data: STEEL_WORKSHOP_TEMPLATE,
  },
  ...MARKET_PRESETS,
  {
    label: 'مشروع جديد قابل للتخصيص',
    badge: 'قالب عام',
    data: BLANK_PROJECT_TEMPLATE,
  },
];
