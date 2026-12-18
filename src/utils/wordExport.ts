import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { FeasibilityInputs, FeasibilityResults } from '../engine/financialModel';
import { fmtNum, fmtPct } from './formatters';

const NAVY = '15253F';
const LIGHT_BG = 'F1F5F9';
const SOFT_ACCENT = 'E0F2FE';
const BORDER_COLOR = 'CBD5E1';
const FONT = 'Arial';

function arText(text: string, opts?: { bold?: boolean; size?: number; color?: string }): TextRun {
  return new TextRun({
    text,
    bold: opts?.bold ?? false,
    size: opts?.size ?? 22, // 11pt
    color: opts?.color ?? '0F172A',
    font: FONT,
    rightToLeft: true,
  });
}

function arPara(
  text: string,
  opts?: {
    bold?: boolean;
    size?: number;
    color?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spacingBefore?: number;
    spacingAfter?: number;
  }
): Paragraph {
  return new Paragraph({
    bidirectional: true,
    alignment: opts?.align ?? AlignmentType.RIGHT,
    spacing: {
      before: opts?.spacingBefore ?? 80,
      after: opts?.spacingAfter ?? 120,
      line: 320,
    },
    children: [arText(text, { bold: opts?.bold, size: opts?.size, color: opts?.color })],
  });
}

function sectionTitle(text: string): Paragraph {
  return new Paragraph({
    bidirectional: true,
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.RIGHT,
    spacing: { before: 280, after: 140 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 8, color: NAVY },
    },
    children: [arText(text, { bold: true, size: 28, color: NAVY })],
  });
}

function buildRtlTable(
  headers: string[],
  rows: (string | number)[][],
  highlightLastRow = false
): Table {
  const cellBorder = {
    top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
  };

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h) =>
        new TableCell({
          borders: cellBorder,
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: NAVY },
          margins: { top: 90, bottom: 90, left: 100, right: 100 },
          children: [
            new Paragraph({
              bidirectional: true,
              alignment: AlignmentType.CENTER,
              children: [arText(h, { bold: true, size: 20, color: 'FFFFFF' })],
            }),
          ],
        })
    ),
  });

  const bodyRows = rows.map((row, rIdx) => {
    const isLast = highlightLastRow && rIdx === rows.length - 1;
    const fill = isLast ? SOFT_ACCENT : rIdx % 2 === 1 ? LIGHT_BG : 'FFFFFF';
    return new TableRow({
      children: row.map(
        (val, cIdx) =>
          new TableCell({
            borders: cellBorder,
            shading: { type: ShadingType.CLEAR, color: 'auto', fill },
            margins: { top: 75, bottom: 75, left: 100, right: 100 },
            children: [
              new Paragraph({
                bidirectional: true,
                alignment: cIdx === 0 ? AlignmentType.RIGHT : AlignmentType.CENTER,
                children: [
                  arText(String(val), {
                    bold: isLast || cIdx === 0,
                    size: 19,
                    color: isLast ? NAVY : '0F172A',
                  }),
                ],
              }),
            ],
          })
      ),
    });
  });

  return new Table({
    visuallyRightToLeft: true,
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...bodyRows],
  });
}

function buildLogoParagraph(logoDataUrl?: string): Paragraph | null {
  if (!logoDataUrl || !logoDataUrl.startsWith('data:image/')) return null;
  try {
    const [header, base64] = logoDataUrl.split(',');
    if (!base64) return null;
    const isJpeg = header.includes('image/jpeg') || header.includes('image/jpg');
    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 200 },
      children: [
        new ImageRun({
          type: isJpeg ? 'jpg' : 'png',
          data: bytes,
          transformation: { width: 110, height: 110 },
        }),
      ],
    });
  } catch {
    return null;
  }
}

export async function exportFeasibilityToWord(
  inputs: FeasibilityInputs,
  results: FeasibilityResults
): Promise<void> {
  const cur = inputs.currency;
  const hasLoan = results.loanAmount > 0;
  const today = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const logoParagraph = buildLogoParagraph(inputs.logoDataUrl);

  const children: (Paragraph | Table)[] = [
    // ================= Cover Page =================
    ...(logoParagraph ? [logoParagraph] : []),
    arPara(inputs.institutionOrOwner || 'دراسة جدوى اقتصادية متكاملة', {
      bold: true,
      size: 28,
      color: NAVY,
      align: AlignmentType.CENTER,
      spacingBefore: 600,
      spacingAfter: 200,
    }),
    arPara('تقرير دراسة الجدوى الاقتصادية والمالية', {
      bold: true,
      size: 36,
      color: 'B45309',
      align: AlignmentType.CENTER,
      spacingBefore: 240,
      spacingAfter: 160,
    }),
    arPara(inputs.projectName, {
      bold: true,
      size: 42,
      color: NAVY,
      align: AlignmentType.CENTER,
      spacingBefore: 120,
      spacingAfter: 260,
    }),
    arPara(`الموقع: ${inputs.location}`, {
      size: 24,
      color: '334155',
      align: AlignmentType.CENTER,
      spacingAfter: 80,
    }),
    arPara(`الشكل القانوني المقترح: ${inputs.legalForm}`, {
      size: 24,
      color: '334155',
      align: AlignmentType.CENTER,
      spacingAfter: 360,
    }),
    ...(inputs.report.preparedBy
      ? [
          arPara(`إعداد: ${inputs.report.preparedBy}`, {
            bold: true,
            size: 24,
            color: NAVY,
            align: AlignmentType.CENTER,
            spacingAfter: 100,
          }),
        ]
      : []),
    ...(inputs.report.supervisor
      ? [
          arPara(`تحت إشراف: ${inputs.report.supervisor}`, {
            bold: true,
            size: 24,
            color: '334155',
            align: AlignmentType.CENTER,
            spacingAfter: 120,
          }),
        ]
      : []),
    arPara(`تاريخ التقرير: ${today}`, {
      size: 20,
      color: '64748B',
      align: AlignmentType.CENTER,
      spacingBefore: 400,
    }),
    new Paragraph({ children: [new PageBreak()] }),

    // ================= 1. Executive Summary =================
    sectionTitle('1. الملخص التنفيذي وأهم المؤشرات المالية'),
    arPara(inputs.report.projectDescription || ''),
    buildRtlTable(
      ['المؤشر المالي', 'القيمة', 'ملاحظات'],
      [
        ['إجمالي رأس المال المطلوب', `${fmtNum(results.totalRequiredCapital)} ${cur}`, `قبل الافتتاح ${fmtNum(results.preOpeningInvestment)} + احتياطي ${fmtNum(results.workingCapitalReserve)}`],
        ['هيكل التمويل', hasLoan ? `ذاتي ${fmtNum(results.equityAmount)} + قرض ${fmtNum(results.loanAmount)}` : 'تمويل ذاتي 100%', hasLoan ? `فائدة ${inputs.financing.annualInterestRatePercent}% لمدة ${inputs.financing.termYears} سنوات` : 'بدون أعباء تمويلية'],
        ['المصروفات النقدية الشهرية', `${fmtNum(results.monthlyCashOpex)} ${cur}`, `رواتب (${results.totalStaffCount} أفراد): ${fmtNum(results.totalMonthlyPayroll)} + تشغيل: ${fmtNum(results.totalOtherMonthlyOpex)}`],
        ['التكاليف الثابتة شاملة الإهلاك', `${fmtNum(results.monthlyFixedPlusDepreciation)} ${cur}`, `الإهلاك الشهري: ${fmtNum(results.monthlyDepreciation)} ${cur}`],
        ['الطاقة القصوى وسعر الوحدة', `${fmtNum(results.maxCapacityMonthly)} ${inputs.unitLabelSingular} / شهر`, `السعر: ${fmtNum(inputs.unitPrice)} | المتغيرة: ${fmtNum(inputs.variableCostPerUnit)} | الهامش: ${fmtNum(results.contributionMarginPerUnit)} ${cur}`],
        ['نقطة التعادل الشهرية', `${fmtNum(results.breakEvenUnits)} ${inputs.unitLabelSingular} (${fmtPct(results.breakEvenUtilizationPercent)})`, `هامش الأمان التشغيلي: ${fmtPct(results.marginOfSafetyPercent)}`],
        ['صافي الربح الواقعي بعد الضريبة', `${fmtNum(results.baselineScenario.netProfitMonthly)} ${cur} / شهر`, `سنوياً: ${fmtNum(results.baselineScenario.netProfitAnnual)} | تدفق نقدي: ${fmtNum(results.baselineScenario.cashFlowAnnual)} ${cur}`],
        ['فترة الاسترداد البسيطة والمخصومة', results.paybackYears != null ? `${fmtNum(results.paybackYears, 2)} سنة (${fmtNum(results.paybackMonths ?? 0, 1)} شهر)` : '—', results.discountedPaybackYears != null ? `المخصومة: ${fmtNum(results.discountedPaybackYears, 2)} سنة` : 'أكثر من 5 سنوات'],
        ['العائد المحاسبي السنوي (ROI)', fmtPct(results.annualAccountingROI), 'على رأس المال الإجمالي بعد الضريبة'],
        ['معدل العائد الداخلي (IRR)', results.projectIRR != null ? fmtPct(results.projectIRR) : '—', `صافي القيمة الحالية NPV (5 سنوات): ${fmtNum(results.npv5Years)} ${cur}`],
      ],
      false
    ),

    // ================= 2. Market & Technical Studies =================
    sectionTitle('2. الدراسة التسويقية والدراسة الفنية'),
    arPara('أولاً: ملخص الدراسة التسويقية', { bold: true, size: 23, color: NAVY, spacingAfter: 60 }),
    arPara(inputs.report.marketStudy || ''),
    arPara('ثانياً: ملخص الدراسة الفنية والتشغيلية', { bold: true, size: 23, color: NAVY, spacingAfter: 60 }),
    arPara(inputs.report.technicalStudy || ''),

    // ================= 3. CAPEX & Capital Table =================
    sectionTitle('3. التكاليف الاستثمارية ورأس المال المطلوب'),
    buildRtlTable(
      ['البند', `التكلفة (${cur})`, 'العمر / الطبيعة', `الإهلاك الشهري (${cur})`],
      [
        ...inputs.fixedAssets.map((fa) => [
          fa.name,
          fmtNum(fa.cost),
          `أصل ثابت (${fa.usefulLifeYears} سنوات)`,
          fmtNum(fa.usefulLifeYears > 0 ? fa.cost / (fa.usefulLifeYears * 12) : 0),
        ]),
        ...inputs.setupExpenses.map((se) => [se.name, fmtNum(se.cost), 'مصروف تأسيس (مرة واحدة)', '—']),
        ...inputs.refundableDeposits.map((rd) => [rd.name, fmtNum(rd.cost), 'تأمين / مقدم مسترد', '—']),
        [`احتياطي التشغيل (${inputs.workingCapitalMonths} شهور)`, fmtNum(results.workingCapitalReserve), 'رأس مال عامل', '—'],
        ['إجمالي رأس المال المطلوب للمشروع', fmtNum(results.totalRequiredCapital), 'شامل الاحتياطي', fmtNum(results.monthlyDepreciation)],
      ],
      true
    ),

    // ================= 4. Staff & Monthly OPEX =================
    sectionTitle('4. فريق العمل والرواتب والمصروفات الشهرية'),
    buildRtlTable(
      ['الوظيفة', 'المؤهل / الخبرة', 'العدد', `راتب الفرد (${cur})`, `الإجمالي الشهري (${cur})`],
      [
        ...inputs.staff.map((st) => [
          st.role,
          st.qualification,
          st.count,
          fmtNum(st.monthlySalaryPerPerson),
          fmtNum(st.count * st.monthlySalaryPerPerson),
        ]),
        ['إجمالي الرواتب الشهرية (شاملة التأمينات)', '', results.totalStaffCount, '', fmtNum(results.totalMonthlyPayroll)],
      ],
      true
    ),
    arPara('المصروفات التشغيلية النقدية الشهرية:', { bold: true, size: 22, color: NAVY, spacingBefore: 160 }),
    buildRtlTable(
      ['البند', `التكلفة الشهرية (${cur})`, `التكلفة السنوية (${cur})`],
      [
        ['رواتب وأجور فريق العمل', fmtNum(results.totalMonthlyPayroll), fmtNum(results.totalMonthlyPayroll * 12)],
        ...inputs.monthlyOpex.map((op) => [op.name, fmtNum(op.cost), fmtNum(op.cost * 12)]),
        ['إجمالي المصروفات النقدية الشهرية', fmtNum(results.monthlyCashOpex), fmtNum(results.monthlyCashOpex * 12)],
      ],
      true
    ),

    // ================= 5. Scenarios =================
    sectionTitle('5. تحليل السيناريوهات ونقطة التعادل'),
    buildRtlTable(
      ['السيناريو', 'العدد / شهر', 'التشغيل', `الإيراد (${cur})`, `المتغيرة (${cur})`, `ثابتة + إهلاك`, `الربح قبل الضريبة`, `صافي الربح الشهري`],
      results.scenarios.map((sc) => [
        sc.name,
        fmtNum(sc.units),
        fmtPct(sc.utilizationPercent, 0),
        fmtNum(sc.revenue),
        fmtNum(sc.variableCosts),
        fmtNum(sc.fixedPlusDepreciation),
        fmtNum(sc.ebt),
        fmtNum(sc.netProfitMonthly),
      ]),
      false
    ),

    // ================= Optional Loan Schedule =================
    ...(hasLoan
      ? [
          sectionTitle('6. جدول خدمة القرض البنكي (الأقساط والفوائد)'),
          buildRtlTable(
            ['السنة', `رصيد أول المدة (${cur})`, `قسط الأصل (${cur})`, `الفائدة (${cur})`, `إجمالي القسط (${cur})`, `رصيد آخر المدة (${cur})`],
            results.loanSchedule.map((r) => [
              `السنة ${r.year}`,
              fmtNum(r.openingBalance),
              fmtNum(r.principal),
              fmtNum(r.interest),
              fmtNum(r.payment),
              fmtNum(r.closingBalance),
            ]),
            false
          ),
        ]
      : []),

    // ================= Financial Statements (5 Years) =================
    new Paragraph({ children: [new PageBreak()] }),
    sectionTitle('قائمة الدخل التقديرية لمدة 5 سنوات'),
    buildRtlTable(
      ['البند', ...results.fiveYearProjections.map((p) => `السنة ${p.year}`)],
      [
        ['إيرادات النشاط السنوية', ...results.fiveYearProjections.map((p) => fmtNum(p.annualRevenue))],
        ['(-) التكاليف المتغيرة', ...results.fiveYearProjections.map((p) => `(${fmtNum(p.annualVariableCost)})`)],
        ['مجمل الربح', ...results.fiveYearProjections.map((p) => fmtNum(p.grossProfit))],
        ['(-) المصروفات التشغيلية النقدية', ...results.fiveYearProjections.map((p) => `(${fmtNum(p.annualCashFixedCost)})`)],
        ['(-) الإهلاك السنوي', ...results.fiveYearProjections.map((p) => `(${fmtNum(p.annualDepreciation)})`)],
        ['الربح التشغيلي (EBIT)', ...results.fiveYearProjections.map((p) => fmtNum(p.ebit))],
        ...(hasLoan
          ? [['(-) فوائد القرض', ...results.fiveYearProjections.map((p) => `(${fmtNum(p.interestExpense)})`)]]
          : []),
        ['الربح قبل الضريبة (EBT)', ...results.fiveYearProjections.map((p) => fmtNum(p.ebt))],
        [`(-) ضريبة الدخل (${inputs.taxRatePercent}%)`, ...results.fiveYearProjections.map((p) => `(${fmtNum(p.tax)})`)],
        ['صافي الربح السنوي بعد الضريبة', ...results.fiveYearProjections.map((p) => fmtNum(p.netProfit))],
      ],
      true
    ),

    sectionTitle('قائمة التدفقات النقدية التقديرية لمدة 5 سنوات'),
    buildRtlTable(
      ['البند', ...results.fiveYearProjections.map((p) => `السنة ${p.year}`)],
      [
        ['صافي الربح بعد الضريبة', ...results.fiveYearProjections.map((p) => fmtNum(p.netProfit))],
        ['(+) الإهلاك السنوي', ...results.fiveYearProjections.map((p) => fmtNum(p.annualDepreciation))],
        ['صافي التدفق النقدي التشغيلي', ...results.fiveYearProjections.map((p) => fmtNum(p.netCashFlow))],
        ...(hasLoan
          ? [['(-) سداد أصل القرض', ...results.fiveYearProjections.map((p) => `(${fmtNum(p.principalRepayment)})`)]]
          : []),
        ['صافي التدفق النقدي للملاك', ...results.fiveYearProjections.map((p) => fmtNum(p.equityCashFlow))],
        ['التدفق النقدي المتراكم للمشروع', ...results.fiveYearProjections.map((p) => fmtNum(p.cumulativeCashFlow))],
      ],
      true
    ),

    sectionTitle('قائمة المركز المالي / الميزانية التقديرية'),
    buildRtlTable(
      ['البند', ...results.balanceSheets.map((bs) => (bs.year === 0 ? 'الافتتاح' : `السنة ${bs.year}`))],
      [
        ['النقدية المتراكمة', ...results.balanceSheets.map((bs) => fmtNum(bs.cash))],
        ['التأمينات والمقدمات المستردة', ...results.balanceSheets.map((bs) => fmtNum(bs.deposits))],
        ['صافي الأصول الثابتة', ...results.balanceSheets.map((bs) => fmtNum(bs.netFixedAssets))],
        ['مصاريف التأسيس', ...results.balanceSheets.map((bs) => fmtNum(bs.setupAssets))],
        ['إجمالي الأصول', ...results.balanceSheets.map((bs) => fmtNum(bs.totalAssets))],
        ...(hasLoan
          ? [['رصيد القرض طويل الأجل', ...results.balanceSheets.map((bs) => fmtNum(bs.loanBalance))]]
          : []),
        ['رأس المال المدفوع', ...results.balanceSheets.map((bs) => fmtNum(bs.paidInCapital))],
        ['الأرباح المحتجزة', ...results.balanceSheets.map((bs) => fmtNum(bs.retainedEarnings))],
        ['إجمالي الالتزامات وحقوق الملكية', ...results.balanceSheets.map((bs) => fmtNum(bs.totalLiabilitiesAndEquity))],
      ],
      true
    ),

    // ================= Conclusion =================
    sectionTitle('الخلاصة والتوصية الاستثمارية'),
    arPara(inputs.report.conclusion || ''),
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 900, right: 900, bottom: 900, left: 900 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = inputs.projectName.replace(/[\\/:*?"<>|]/g, '').trim() || 'دراسة_جدوى_مالية';
  a.href = url;
  a.download = `${safeName}_تقرير_كامل.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
