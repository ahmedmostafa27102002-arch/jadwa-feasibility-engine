import type { FeasibilityInputs } from '../engine/financialModel';

/**
 * قوالب واقعية من السوق المصري — الأرقام تقديرية استرشادية (أسعار وإيجارات ورواتب
 * متوسطة لمحافظات الوجه البحري) ويجب مراجعتها وتعديلها حسب موقع ومشروع كل دراسة.
 */

type Row = [name: string, cost: number];
type AssetRow = [name: string, cost: number, lifeYears: number];
type StaffRow = [role: string, qualification: string, count: number, salary: number];

const items = (prefix: string, rows: Row[]) =>
  rows.map(([name, cost], i) => ({ id: `${prefix}-${i + 1}`, name, cost }));

const assets = (prefix: string, rows: AssetRow[]) =>
  rows.map(([name, cost, usefulLifeYears], i) => ({
    id: `${prefix}-${i + 1}`,
    name,
    cost,
    usefulLifeYears,
  }));

const staff = (prefix: string, rows: StaffRow[]) =>
  rows.map(([role, qualification, count, monthlySalaryPerPerson], i) => ({
    id: `${prefix}-${i + 1}`,
    role,
    qualification,
    count,
    monthlySalaryPerPerson,
  }));

const baseReport = (
  projectDescription: string,
  marketStudy: string,
  technicalStudy: string
) => ({
  preparedBy: 'أحمد مصطفى',
  supervisor: '',
  projectDescription,
  marketStudy,
  technicalStudy,
  conclusion:
    'تشير المؤشرات المالية إلى جدوى المشروع عند مستوى التشغيل الواقعي، مع هامش أمان مقبول عن نقطة التعادل. يوصى بمراجعة الأرقام الاسترشادية بأسعار السوق الفعلية في موقع المشروع قبل اتخاذ قرار التمويل.',
});

// ───────────────────────── 1) معرض سيراميك ومواد بناء ─────────────────────────
export const CERAMICS_SHOWROOM_TEMPLATE: FeasibilityInputs = {
  id: 'ceramics-showroom',
  projectName: 'معرض سيراميك ومواد بناء',
  institutionOrOwner: 'نموذج دراسة جدوى — قطاع التجارة (مواد البناء)',
  location: 'مدينة بلبيس / الزقازيق — محافظة الشرقية (معرض 400 م² على طريق رئيسي)',
  legalForm: 'شركة ذات مسؤولية محدودة (ذ.م.م)',
  currency: 'ج.م',
  unitLabelSingular: 'متر مربع مباع',
  unitLabelPlural: 'متر مربع مباع',

  providersCount: 3,
  unitsPerProviderPerDay: 40,
  workingDaysPerMonth: 26,
  useManualMaxCapacity: true,
  manualMaxCapacity: 3000,
  unitPrice: 450,
  variableCostPerUnit: 330,
  variableCostNote: 'تكلفة شراء المتر من المصنع/الموزع + نقل وتحميل + هالك وكسر (حوالي 73% من سعر البيع)',

  fixedAssets: assets('cer-fa', [
    ['تجهيز وتشطيب المعرض وديكورات العرض والإضاءة', 350000, 5],
    ['حوامل وتجهيزات عرض العينات والبورسلين والأدوات الصحية', 150000, 5],
    ['سيارة نقل صغيرة لتوصيل الطلبيات', 250000, 5],
    ['أجهزة كمبيوتر وبرنامج محاسبة ومخزون', 40000, 4],
  ]),
  setupExpenses: items('cer-se', [
    ['سجل تجاري وبطاقة ضريبية وتراخيص النشاط', 25000],
    ['لافتات ودعاية وحملة افتتاح وتواصل مع المقاولين', 45000],
  ]),
  refundableDeposits: items('cer-rd', [['تأمين ومقدم إيجار المعرض', 120000]]),
  workingCapitalMonths: 3,
  autoWorkingCapital: false,
  manualWorkingCapital: 1500000, // مخزون أولي + سيولة تشغيل

  staff: staff('cer-st', [
    ['مدير المعرض', 'خبرة بسوق مواد البناء', 1, 15000],
    ['مندوب مبيعات ومقاولين', 'خبرة بيع بالجملة والتجزئة', 2, 9000],
    ['محاسب وأمين مخزن', 'بكالوريوس تجارة', 1, 9000],
    ['عامل تحميل وتنسيق عرض', 'خبرة', 2, 6000],
    ['سائق', 'رخصة مهنية', 1, 7000],
  ]),
  monthlyOpex: items('cer-op', [
    ['إيجار المعرض الشهري', 40000],
    ['كهرباء ومياه وإنترنت', 6000],
    ['تسويق وإعلانات وعمولات مقاولين', 10000],
    ['وقود وصيانة السيارة', 5000],
    ['نثريات وتأمينات وغير متوقع', 4000],
  ]),

  taxRatePercent: 22.5,
  realisticUtilizationPercent: 50,
  conservativeUnits: 1100,
  annualVolumeGrowthPercent: 10,
  annualPriceGrowthPercent: 10,
  annualCostInflationPercent: 10,
  discountRatePercent: 22,

  financing: { loanEnabled: false, loanAmount: 800000, annualInterestRatePercent: 18, termYears: 5 },
  report: baseReport(
    'إنشاء معرض متخصص في بيع السيراميك والبورسلين والأدوات الصحية ومواد التشطيب لعملاء الأفراد والمقاولين، مع خدمة التوصيل وعرض العينات.',
    'يستهدف المعرض المقاولين وملاك الوحدات السكنية تحت التشطيب وشركات الإسكان في نطاق المدينة والمراكز المحيطة، ويعتمد على علاقات مباشرة مع المصانع والموزعين وعلامات تجارية معروفة وتسعير تنافسي للجملة.',
    'يتكون المعرض من صالة عرض بمساحة 400 م² ومخزن خلفي للمخزون، مع سيارة نقل، ونظام محاسبة ومخزون لتتبع الأصناف والفرز (الدرجات) والهالك والكسر.'
  ),
};

// ───────────────────────── 2) كافيه / مطعم ─────────────────────────
export const CAFE_RESTAURANT_TEMPLATE: FeasibilityInputs = {
  id: 'cafe-restaurant',
  projectName: 'كافيه ومطعم خفيف',
  institutionOrOwner: 'نموذج دراسة جدوى — قطاع الضيافة (الأغذية والمشروبات)',
  location: 'مدينة العاشر من رمضان — منطقة تجارية (محل 150 م² بواجهة)',
  legalForm: 'شركة ذات مسؤولية محدودة (ذ.م.م)',
  currency: 'ج.م',
  unitLabelSingular: 'فاتورة',
  unitLabelPlural: 'فواتير',

  providersCount: 40,
  unitsPerProviderPerDay: 4,
  workingDaysPerMonth: 30,
  useManualMaxCapacity: true,
  manualMaxCapacity: 4500,
  unitPrice: 140,
  variableCostPerUnit: 55,
  variableCostNote: 'تكلفة الخامات والمكونات (حوالي 35%) + عبوات وتغليف وتوصيل (حوالي 4%)',

  fixedAssets: assets('caf-fa', [
    ['تشطيبات وديكور وعزل وتكييف', 300000, 5],
    ['معدات مطبخ وماكينات قهوة وثلاجات وعرض', 350000, 7],
    ['أثاث الصالة والكراسي والطاولات', 120000, 5],
    ['نظام كاشير POS وكاميرات وإنترنت', 50000, 4],
  ]),
  setupExpenses: items('caf-se', [
    ['تراخيص ورخصة محل وصحة وتأمينات', 30000],
    ['هوية بصرية ولافتة وحملة افتتاح ودعاية', 40000],
    ['تدريب الفريق والتشغيل التجريبي', 15000],
  ]),
  refundableDeposits: items('caf-rd', [['تأمين ومقدم إيجار المحل', 105000]]),
  workingCapitalMonths: 3,
  autoWorkingCapital: true,
  manualWorkingCapital: 400000,

  staff: staff('caf-st', [
    ['مدير الكافيه', 'خبرة إدارة مطاعم/كافيهات', 1, 14000],
    ['باريستا / مشرف مشروبات', 'خبرة', 3, 8000],
    ['طباخ / مساعد مطبخ', 'خبرة', 2, 9000],
    ['ويتر / خدمة صالة', 'خبرة خدمة', 3, 6000],
    ['عامل نظافة', 'دوام كامل', 1, 4000],
  ]),
  monthlyOpex: items('caf-op', [
    ['إيجار المحل الشهري', 35000],
    ['كهرباء وغاز ومياه وإنترنت', 12000],
    ['تسويق وسوشيال ميديا وعروض', 8000],
    ['صيانة وتجديد وأدوات مكتبية', 3000],
    ['نثريات وتأمينات وغير متوقع', 4000],
  ]),

  taxRatePercent: 22.5,
  realisticUtilizationPercent: 55,
  conservativeUnits: 1800,
  annualVolumeGrowthPercent: 10,
  annualPriceGrowthPercent: 12,
  annualCostInflationPercent: 12,
  discountRatePercent: 22,

  financing: { loanEnabled: false, loanAmount: 400000, annualInterestRatePercent: 18, termYears: 4 },
  report: baseReport(
    'إنشاء كافيه ومطعم خفيف يقدم المشروبات الساخنة والباردة والوجبات السريعة والحلويات، بمقر مميز بسعة نحو 40 مقعداً مع خدمة توصيل.',
    'يستهدف الشباب والعائلات والعاملين بالمنطقة الصناعية والتجارية، ويعتمد على جودة المنتج وتجربة المكان والتسويق عبر وسائل التواصل الاجتماعي وتطبيقات التوصيل.',
    'يضم المقر صالة جلوس ومطبخاً مجهزاً ومنطقة تحضير مشروبات، مع نظام كاشير لتتبع المبيعات والمخزون وضبط نسبة تكلفة الخامات.'
  ),
};

// ───────────────────────── 3) حضانة أطفال ─────────────────────────
export const NURSERY_TEMPLATE: FeasibilityInputs = {
  id: 'nursery',
  projectName: 'حضانة أطفال',
  institutionOrOwner: 'نموذج دراسة جدوى — قطاع التعليم المبكر',
  location: 'مدينة الزقازيق — حي سكني راقٍ (فيلا / دور كامل 350 م² بحديقة)',
  legalForm: 'منشأة فردية / شركة ذات مسؤولية محدودة',
  currency: 'ج.م',
  unitLabelSingular: 'طفل مشترك',
  unitLabelPlural: 'أطفال مشتركون',

  providersCount: 10,
  unitsPerProviderPerDay: 10,
  workingDaysPerMonth: 1,
  useManualMaxCapacity: true,
  manualMaxCapacity: 100,
  unitPrice: 3800,
  variableCostPerUnit: 650,
  variableCostNote: 'وجبات وتغذية + مستلزمات تعليمية وأنشطة + نظافة وتعقيم لكل طفل شهرياً',

  fixedAssets: assets('nur-fa', [
    ['تجهيز وتشطيب الأدوار والفصول وعزل وأرضيات آمنة', 250000, 5],
    ['أثاث الأطفال وألعاب تعليمية وأدوات الأنشطة', 180000, 5],
    ['منطقة ألعاب خارجية وتجهيزات حديقة', 120000, 6],
    ['كاميرات مراقبة وإنذار حريق وأجهزة إدارية', 70000, 5],
  ]),
  setupExpenses: items('nur-se', [
    ['تراخيص الحضانة (وزارة التضامن / التعليم) ورسوم قانونية', 35000],
    ['دعاية وحملة تسجيل وهوية بصرية', 30000],
    ['تدريب المعلمات ومستلزمات افتتاح', 15000],
  ]),
  refundableDeposits: items('nur-rd', [['تأمين ومقدم إيجار المقر', 90000]]),
  workingCapitalMonths: 3,
  autoWorkingCapital: true,
  manualWorkingCapital: 450000,

  staff: staff('nur-st', [
    ['مديرة الحضانة', 'تربية طفل / خبرة إدارية', 1, 15000],
    ['معلمات / مشرفات فصول', 'تربية طفل أو رياض أطفال', 6, 7000],
    ['مساعدات رعاية', 'خبرة رعاية أطفال', 4, 4500],
    ['موظفة إدارية واستقبال', 'مؤهل متوسط/عالٍ', 1, 8000],
    ['عاملات نظافة وتعقيم', 'دوام كامل', 2, 3500],
    ['سائق أتوبيس الحضانة', 'رخصة مهنية', 1, 6000],
  ]),
  monthlyOpex: items('nur-op', [
    ['إيجار المقر الشهري', 30000],
    ['كهرباء ومياه وغاز وإنترنت', 8000],
    ['تسويق وإعلانات', 5000],
    ['صيانة الأتوبيس ووقوده', 4000],
    ['صيانة وتجديد ألعاب ومستلزمات', 3000],
    ['نثريات وتأمينات وغير متوقع', 3000],
  ]),

  taxRatePercent: 22.5,
  realisticUtilizationPercent: 70,
  conservativeUnits: 40,
  annualVolumeGrowthPercent: 8,
  annualPriceGrowthPercent: 12,
  annualCostInflationPercent: 10,
  discountRatePercent: 20,

  financing: { loanEnabled: false, loanAmount: 350000, annualInterestRatePercent: 15, termYears: 4 },
  report: baseReport(
    'إنشاء حضانة أطفال بطاقة استيعابية 100 طفل للأعمار من سنة إلى 4 سنوات، ببرنامج تعليمي وتربوي وأنشطة وتغذية متكاملة وخدمة نقل بالأتوبيس.',
    'يستهدف الأسر العاملة في الأحياء السكنية المحيطة، ويعتمد الطلب على الثقة والجودة وسمعة الإدارة والتوصية من أولياء الأمور، مع حاجة متزايدة للحضانات المرخصة.',
    'يتكون المقر من فصول مقسمة حسب السن وغرفة نوم وقاعة أنشطة وحديقة آمنة وغرفة إدارة، مع التزام باشتراطات السلامة والترخيص ونسب المعلمات للأطفال.'
  ),
};

// ───────────────────────── 4) صيدلية ─────────────────────────
export const PHARMACY_TEMPLATE: FeasibilityInputs = {
  id: 'pharmacy',
  projectName: 'صيدلية',
  institutionOrOwner: 'نموذج دراسة جدوى — قطاع الرعاية الصحية (التجزئة الدوائية)',
  location: 'مدينة بلبيس / الزقازيق — شارع رئيسي أو قرب عيادات (محل 60 م²)',
  legalForm: 'منشأة فردية (صيدلي مرخّص)',
  currency: 'ج.م',
  unitLabelSingular: 'فاتورة بيع',
  unitLabelPlural: 'فواتير بيع',

  providersCount: 3,
  unitsPerProviderPerDay: 115,
  workingDaysPerMonth: 26,
  useManualMaxCapacity: true,
  manualMaxCapacity: 8000,
  unitPrice: 180,
  variableCostPerUnit: 140,
  variableCostNote: 'تكلفة شراء الأدوية والمستحضرات (حوالي 78% من سعر البيع — هامش ربح تسعيري محدد)',

  fixedAssets: assets('ph-fa', [
    ['تجهيز وتشطيب الصيدلية وأرفف عرض الأدوية', 180000, 6],
    ['ثلاجات حفظ الأدوية وأجهزة تكييف', 120000, 6],
    ['أجهزة كمبيوتر وPOS وبرنامج إدارة صيدليات', 45000, 4],
    ['لافتة وإضاءة وتجهيزات واجهة', 35000, 5],
  ]),
  setupExpenses: items('ph-se', [
    ['ترخيص الصيدلية ونقابة الصيادلة ورسوم قانونية', 50000],
    ['دعاية وحملة افتتاح وعروض', 20000],
  ]),
  refundableDeposits: items('ph-rd', [['تأمين ومقدم إيجار المحل', 90000]]),
  workingCapitalMonths: 3,
  autoWorkingCapital: false,
  manualWorkingCapital: 600000, // مخزون أدوية أولي + سيولة

  staff: staff('ph-st', [
    ['صيدلي مسؤول (مالك/شريك)', 'بكالوريوس صيدلة', 1, 18000],
    ['صيدلي مساعد', 'بكالوريوس صيدلة', 1, 14000],
    ['مساعد صيدلي / بائع', 'خبرة', 1, 7000],
    ['مندوب توصيل (دليفري)', 'دراجة نارية', 1, 6000],
  ]),
  monthlyOpex: items('ph-op', [
    ['إيجار المحل الشهري', 30000],
    ['كهرباء وإنترنت ومرافق', 5000],
    ['تسويق وخدمة العملاء ومواقع الطلب', 4000],
    ['نثريات وتأمينات وفاقد وغير متوقع', 4000],
  ]),

  taxRatePercent: 22.5,
  realisticUtilizationPercent: 45,
  conservativeUnits: 2400,
  annualVolumeGrowthPercent: 8,
  annualPriceGrowthPercent: 12,
  annualCostInflationPercent: 12,
  discountRatePercent: 22,

  financing: { loanEnabled: false, loanAmount: 300000, annualInterestRatePercent: 18, termYears: 4 },
  report: baseReport(
    'إنشاء صيدلية للبيع بالتجزئة تقدم الأدوية والمستحضرات الطبية والتجميلية والمستلزمات الصحية، مع خدمة التوصيل للمنازل.',
    'يعتمد الطلب على الموقع القريب من العيادات والمستشفيات والكثافة السكنية، مع تسعيرة دوائية محددة رسمياً مما يجعل المنافسة على الخدمة والتوافر وخدمة التوصيل.',
    'تضم الصيدلية منطقة بيع وأرفف وثلاجات وحفظ منظم للأدوية ونظام إدارة صيدليات لتتبع الأصناف وتواريخ الصلاحية والمخزون.'
  ),
};

// ───────────────────────── 5) عيادة طبية ─────────────────────────
export const CLINIC_TEMPLATE: FeasibilityInputs = {
  id: 'medical-clinic',
  projectName: 'عيادة طبية متعددة التخصصات',
  institutionOrOwner: 'نموذج دراسة جدوى — قطاع الرعاية الصحية (الخدمات الطبية)',
  location: 'مدينة الزقازيق — منطقة طبية قرب مستشفى (شقة 140 م²)',
  legalForm: 'شركة ذات مسؤولية محدودة (ذ.م.م)',
  currency: 'ج.م',
  unitLabelSingular: 'كشف',
  unitLabelPlural: 'كشوف',

  providersCount: 2,
  unitsPerProviderPerDay: 14,
  workingDaysPerMonth: 26,
  useManualMaxCapacity: false,
  manualMaxCapacity: 728,
  unitPrice: 450,
  variableCostPerUnit: 198,
  variableCostNote: 'نسبة الطبيب 35% (حوالي 158 ج) + مستهلكات طبية وتعقيم (حوالي 40 ج) لكل كشف',

  fixedAssets: assets('cl-fa', [
    ['تجهيز وتشطيب العيادة وغرف الكشف والاستقبال', 150000, 6],
    ['أجهزة طبية أساسية (سرير كشف، سونار، تخطيط قلب، ضغط وسكر)', 250000, 7],
    ['أثاث الاستقبال والانتظار وأجهزة تكييف', 70000, 6],
    ['أجهزة كمبيوتر ونظام حجز وملفات المرضى', 40000, 4],
  ]),
  setupExpenses: items('cl-se', [
    ['ترخيص العيادة (وزارة الصحة) ورسوم نقابة وتأمينات', 40000],
    ['دعاية وحملة افتتاح وإعلانات ممولة وتعاقدات تأمين', 30000],
  ]),
  refundableDeposits: items('cl-rd', [['تأمين ومقدم إيجار العيادة', 75000]]),
  workingCapitalMonths: 3,
  autoWorkingCapital: true,
  manualWorkingCapital: 250000,

  staff: staff('cl-st', [
    ['موظفة استقبال وحجز', 'مؤهل متوسط/عالٍ — خبرة', 1, 8000],
    ['ممرضة / فني مساعد', 'دبلوم أو بكالوريوس تمريض', 2, 7000],
    ['عامل نظافة وتعقيم', 'دوام جزئي', 1, 4000],
  ]),
  monthlyOpex: items('cl-op', [
    ['إيجار العيادة الشهري', 25000],
    ['كهرباء ومياه وإنترنت', 4000],
    ['تسويق وإعلانات وصفحة حجز إلكتروني', 6000],
    ['صيانة أجهزة وتجديد مستلزمات', 3000],
    ['نثريات وتأمين ضد مسؤولية مهنية وغير متوقع', 4000],
  ]),

  taxRatePercent: 22.5,
  realisticUtilizationPercent: 60,
  conservativeUnits: 250,
  annualVolumeGrowthPercent: 10,
  annualPriceGrowthPercent: 12,
  annualCostInflationPercent: 10,
  discountRatePercent: 20,

  financing: { loanEnabled: false, loanAmount: 250000, annualInterestRatePercent: 15, termYears: 4 },
  report: baseReport(
    'إنشاء عيادة طبية متعددة التخصصات يعمل بها طبيبان استشاريان بنظام الكشف بالحجز المسبق، مع خدمات تمريض وفحوصات أساسية.',
    'يستهدف سكان المنطقة والمترددين على المستشفى المجاور، ويعتمد على سمعة الأطباء وسهولة الحجز وأسعار الكشف التنافسية والتعاقد مع شركات التأمين الطبي.',
    'تضم العيادة غرفتي كشف وغرفة استقبال وانتظار وغرفة تمريض، مع أجهزة تشخيص أساسية ونظام حجز إلكتروني وملفات رقمية للمرضى.'
  ),
};

export const MARKET_PRESETS: { label: string; badge: string; data: FeasibilityInputs }[] = [
  { label: 'معرض سيراميك ومواد بناء', badge: 'تجارة', data: CERAMICS_SHOWROOM_TEMPLATE },
  { label: 'كافيه ومطعم خفيف', badge: 'ضيافة', data: CAFE_RESTAURANT_TEMPLATE },
  { label: 'حضانة أطفال', badge: 'تعليم', data: NURSERY_TEMPLATE },
  { label: 'صيدلية', badge: 'رعاية صحية', data: PHARMACY_TEMPLATE },
  { label: 'عيادة طبية متعددة التخصصات', badge: 'رعاية صحية', data: CLINIC_TEMPLATE },
];
