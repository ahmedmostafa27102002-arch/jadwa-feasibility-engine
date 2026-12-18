import * as XLSX from 'xlsx';
import { FeasibilityInputs, FeasibilityResults } from '../engine/financialModel';

export function exportFeasibilityToExcel(
  inputs: FeasibilityInputs,
  results: FeasibilityResults
): void {
  const wb = XLSX.utils.book_new();
  wb.Workbook = { Views: [{ RTL: true }] };

  const cur = inputs.currency;

  // Sheet 1: الملخص التنفيذي
  const summaryRows = [
    ['الملخص التنفيذي لدراسة الجدوى المالية'],
    ['اسم المشروع', inputs.projectName],
    ['الجهة / المالك', inputs.institutionOrOwner],
    ['الموقع', inputs.location],
    ['الشكل القانوني', inputs.legalForm],
    [],
    ['أهم المؤشرات المالية', 'القيمة', 'ملاحظات'],
    ['إجمالي الأصول الثابتة', Math.round(results.totalFixedAssets), `إهلاك شهري: ${Math.round(results.monthlyDepreciation)} ${cur}`],
    ['مصاريف التأسيس (مرة واحدة)', Math.round(results.totalSetupExpenses), 'بلا إهلاك'],
    ['التأمينات والمقدمات المستردة', Math.round(results.totalRefundableDeposits), 'أصل مسترد'],
    ['إجمالي استثمارات ما قبل الافتتاح', Math.round(results.preOpeningInvestment), cur],
    ['احتياطي التشغيل (رأس المال العامل)', Math.round(results.workingCapitalReserve), `${inputs.workingCapitalMonths} شهور تشغيل`],
    ['إجمالي رأس المال المطلوب', Math.round(results.totalRequiredCapital), cur],
    [],
    ['المصروفات النقدية الشهرية', Math.round(results.monthlyCashOpex), `رواتب: ${Math.round(results.totalMonthlyPayroll)} + تشغيل: ${Math.round(results.totalOtherMonthlyOpex)}`],
    ['التكاليف الثابتة الشهرية شاملة الإهلاك', Math.round(results.monthlyFixedPlusDepreciation), cur],
    ['الطاقة الاستيعابية القصوى شهرياً', results.maxCapacityMonthly, inputs.unitLabelSingular],
    ['سعر الوحدة / الجلسة', inputs.unitPrice, cur],
    ['التكلفة المتغيرة للوحدة', inputs.variableCostPerUnit, inputs.variableCostNote],
    ['هامش المساهمة للوحدة', results.contributionMarginPerUnit, `${results.contributionMarginRatio.toFixed(1)}%`],
    ['نقطة التعادل الشهرية (عدد)', Number.isFinite(results.breakEvenUnits) ? results.breakEvenUnits : 'غير محققة', inputs.unitLabelSingular],
    ['نسبة التعادل من الطاقة القصوى', Number.isFinite(results.breakEvenUtilizationPercent) ? `${results.breakEvenUtilizationPercent.toFixed(1)}%` : '—', `هامش أمان: ${results.marginOfSafetyPercent.toFixed(1)}%`],
    ['صافي الربح الشهري (السيناريو الواقعي بعد الضريبة)', Math.round(results.baselineScenario.netProfitMonthly), cur],
    ['صافي الربح السنوي (السيناريو الواقعي بعد الضريبة)', Math.round(results.baselineScenario.netProfitAnnual), cur],
    ['التدفق النقدي السنوي (الربح + الإهلاك)', Math.round(results.baselineScenario.cashFlowAnnual), cur],
    ['فترة الاسترداد (سنوات)', results.paybackYears != null ? Number(results.paybackYears.toFixed(2)) : '—', results.paybackMonths != null ? `حوالي ${results.paybackMonths.toFixed(1)} شهراً` : '—'],
    ['فترة الاسترداد المخصومة (سنوات)', results.discountedPaybackYears != null ? Number(results.discountedPaybackYears.toFixed(2)) : '> 5', `بمعدل خصم ${inputs.discountRatePercent}%`],
    ['معدل العائد السنوي على الاستثمار (ROI)', `${results.annualAccountingROI.toFixed(1)}%`, 'بعد الضريبة والإهلاك'],
    ['معدل العائد الداخلي للمشروع (IRR)', results.projectIRR != null ? `${results.projectIRR.toFixed(1)}%` : '—', results.loanAmount > 0 && results.equityIRR != null ? `عائد حقوق الملكية: ${results.equityIRR.toFixed(1)}%` : 'تمويل ذاتي 100%'],
    ['صافي القيمة الحالية (NPV - 5 سنوات)', Math.round(results.npv5Years), `بمعدل خصم ${inputs.discountRatePercent}%`],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 44 }, { wch: 20 }, { wch: 40 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'الملخص_التنفيذي');

  // Sheet 2: التكاليف الاستثمارية ورأس المال
  const capexRows: (string | number)[][] = [
    ['7.1 جدول التكاليف الاستثمارية ورأس المال المطلوب'],
    [],
    ['أولاً: الأصول الثابتة الخاضعة للإهلاك', `التكلفة (${cur})`, 'العمر الإنتاجي (سنوات)', `الإهلاك السنوي (${cur})`, `الإهلاك الشهري (${cur})`],
    ...inputs.fixedAssets.map((fa) => {
      const annual = fa.usefulLifeYears > 0 ? fa.cost / fa.usefulLifeYears : 0;
      return [fa.name, fa.cost, fa.usefulLifeYears, Math.round(annual), Math.round(annual / 12)];
    }),
    ['إجمالي الأصول الثابتة', Math.round(results.totalFixedAssets), '', Math.round(results.annualDepreciation), Math.round(results.monthlyDepreciation)],
    [],
    ['ثانياً: مصاريف التأسيس (مرة واحدة - بلا إهلاك)', `التكلفة (${cur})`],
    ...inputs.setupExpenses.map((se) => [se.name, se.cost]),
    ['إجمالي مصاريف التأسيس', Math.round(results.totalSetupExpenses)],
    [],
    ['ثالثاً: التأمينات والمقدمات المستردة', `التكلفة (${cur})`],
    ...inputs.refundableDeposits.map((rd) => [rd.name, rd.cost]),
    ['إجمالي التأمينات المستردة', Math.round(results.totalRefundableDeposits)],
    [],
    ['إجمالي استثمارات ما قبل الافتتاح', Math.round(results.preOpeningInvestment)],
    [`احتياطي التشغيل (${inputs.workingCapitalMonths} شهور)`, Math.round(results.workingCapitalReserve)],
    ['إجمالي رأس المال المطلوب للمشروع', Math.round(results.totalRequiredCapital)],
  ];
  const wsCapex = XLSX.utils.aoa_to_sheet(capexRows);
  wsCapex['!cols'] = [{ wch: 48 }, { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsCapex, 'التكاليف_ورأس_المال');

  // Sheet 3: فريق العمل والمصروفات الشهرية
  const opexRows: (string | number)[][] = [
    ['6.3 جدول فريق العمل والرواتب الشهرية'],
    ['الوظيفة', 'المؤهل / الخبرة', 'العدد', `راتب الفرد (${cur})`, `إجمالي الراتب (${cur})`],
    ...inputs.staff.map((st) => [
      st.role,
      st.qualification,
      st.count,
      st.monthlySalaryPerPerson,
      st.count * st.monthlySalaryPerPerson,
    ]),
    ['إجمالي فريق العمل والرواتب', '', results.totalStaffCount, '', Math.round(results.totalMonthlyPayroll)],
    [],
    ['7.2 جدول المصروفات التشغيلية النقدية الشهرية'],
    ['البند', `التكلفة الشهرية (${cur})`, `التكلفة السنوية (${cur})`],
    ['رواتب وأجور فريق العمل (شاملة التأمينات)', Math.round(results.totalMonthlyPayroll), Math.round(results.totalMonthlyPayroll * 12)],
    ...inputs.monthlyOpex.map((op) => [op.name, op.cost, op.cost * 12]),
    ['إجمالي المصروفات النقدية الشهرية', Math.round(results.monthlyCashOpex), Math.round(results.monthlyCashOpex * 12)],
    ['الإهلاك الشهري (غير نقدي)', Math.round(results.monthlyDepreciation), Math.round(results.annualDepreciation)],
    ['إجمالي التكاليف الثابتة شاملة الإهلاك', Math.round(results.monthlyFixedPlusDepreciation), Math.round(results.monthlyFixedPlusDepreciation * 12)],
  ];
  const wsOpex = XLSX.utils.aoa_to_sheet(opexRows);
  wsOpex['!cols'] = [{ wch: 44 }, { wch: 36 }, { wch: 14 }, { wch: 18 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsOpex, 'الرواتب_والمصروفات');

  // Sheet 4: السيناريوهات ونقطة التعادل
  const scenRows: (string | number)[][] = [
    ['7.3 جدول الأرباح والخسائر حسب سيناريوهات التشغيل الشهرية'],
    [
      'السيناريو',
      `العدد (${inputs.unitLabelPlural})`,
      'نسبة التشغيل',
      `الإيراد الشهري (${cur})`,
      `التكلفة المتغيرة (${cur})`,
      `ثابتة + إهلاك (${cur})`,
      `الربح قبل الضريبة (${cur})`,
      `الضريبة (${inputs.taxRatePercent}%)`,
      `صافي الربح الشهري (${cur})`,
      `صافي الربح السنوي (${cur})`,
      `التدفق النقدي السنوي (${cur})`,
    ],
    ...results.scenarios.map((s) => [
      s.name,
      s.units,
      `${s.utilizationPercent.toFixed(1)}%`,
      Math.round(s.revenue),
      Math.round(s.variableCosts),
      Math.round(s.fixedPlusDepreciation),
      Math.round(s.ebt),
      Math.round(s.tax),
      Math.round(s.netProfitMonthly),
      Math.round(s.netProfitAnnual),
      Math.round(s.cashFlowAnnual),
    ]),
  ];
  const wsScen = XLSX.utils.aoa_to_sheet(scenRows);
  wsScen['!cols'] = Array(11).fill({ wch: 20 });
  XLSX.utils.book_append_sheet(wb, wsScen, 'السيناريوهات_والتعادل');

  // Sheet 5: توقعات 5 سنوات
  const projRows: (string | number)[][] = [
    ['قائمة الدخل والتدفقات النقدية التقديرية لمدة 5 سنوات'],
    [
      'السنة',
      `متوسط العدد الشهري`,
      'نسبة التشغيل',
      `متوسط السعر (${cur})`,
      `الإيراد السنوي (${cur})`,
      `التكلفة المتغيرة (${cur})`,
      `المصروفات النقدية الثابتة (${cur})`,
      `الإهلاك السنوي (${cur})`,
      `الربح قبل الضريبة (${cur})`,
      `الضريبة (${cur})`,
      `صافي الربح (${cur})`,
      `صافي التدفق النقدي (${cur})`,
      `التدفق المتراكم (${cur})`,
    ],
    ...results.fiveYearProjections.map((p) => [
      `السنة ${p.year}`,
      p.unitsPerMonth,
      `${p.utilizationPercent.toFixed(1)}%`,
      Math.round(p.unitPrice),
      Math.round(p.annualRevenue),
      Math.round(p.annualVariableCost),
      Math.round(p.annualCashFixedCost),
      Math.round(p.annualDepreciation),
      Math.round(p.ebt),
      Math.round(p.tax),
      Math.round(p.netProfit),
      Math.round(p.netCashFlow),
      Math.round(p.cumulativeCashFlow),
    ]),
  ];
  const wsProj = XLSX.utils.aoa_to_sheet(projRows);
  wsProj['!cols'] = Array(13).fill({ wch: 19 });
  XLSX.utils.book_append_sheet(wb, wsProj, 'توقعات_5_سنوات');

  // Sheet 6: مصفوفة تحليل الحساسية
  const sensRows: (string | number)[][] = [
    ['مصفوفة تحليل الحساسية — صافي الربح الشهري بعد الضريبة (السعر × نسبة التشغيل)'],
    [
      `السعر \\ نسبة التشغيل`,
      ...results.sensitivityUtilizations.map((u) => `تشغيل ${u}%`),
    ],
    ...results.sensitivityMatrix.map((row, i) => [
      `${results.sensitivityPrices[i]} ${cur}`,
      ...row.map((cell) => Math.round(cell.monthlyNetProfit)),
    ]),
  ];
  const wsSens = XLSX.utils.aoa_to_sheet(sensRows);
  wsSens['!cols'] = Array(6).fill({ wch: 20 });
  XLSX.utils.book_append_sheet(wb, wsSens, 'تحليل_الحساسية');

  // Sheet 7: الميزانية التقديرية
  const bsRows: (string | number)[][] = [
    ['قائمة المركز المالي / الميزانية التقديرية (Balance Sheet)'],
    ['البند', ...results.balanceSheets.map((bs) => (bs.year === 0 ? 'الافتتاح (0)' : `السنة ${bs.year}`))],
    ['النقدية المتراكمة', ...results.balanceSheets.map((bs) => Math.round(bs.cash))],
    ['التأمينات والمقدمات المستردة', ...results.balanceSheets.map((bs) => Math.round(bs.deposits))],
    ['صافي الأصول الثابتة', ...results.balanceSheets.map((bs) => Math.round(bs.netFixedAssets))],
    ['مصاريف التأسيس', ...results.balanceSheets.map((bs) => Math.round(bs.setupAssets))],
    ['إجمالي الأصول', ...results.balanceSheets.map((bs) => Math.round(bs.totalAssets))],
    ['رصيد القرض طويل الأجل', ...results.balanceSheets.map((bs) => Math.round(bs.loanBalance))],
    ['رأس المال المدفوع', ...results.balanceSheets.map((bs) => Math.round(bs.paidInCapital))],
    ['الأرباح المحتجزة', ...results.balanceSheets.map((bs) => Math.round(bs.retainedEarnings))],
    ['إجمالي الالتزامات وحقوق الملكية', ...results.balanceSheets.map((bs) => Math.round(bs.totalLiabilitiesAndEquity))],
  ];
  const wsBS = XLSX.utils.aoa_to_sheet(bsRows);
  wsBS['!cols'] = [{ wch: 34 }, ...Array(6).fill({ wch: 18 })];
  XLSX.utils.book_append_sheet(wb, wsBS, 'الميزانية_التقديرية');

  // Sheet 8: جدول القرض (إن وجد)
  if (results.loanSchedule.length > 0) {
    const loanRows: (string | number)[][] = [
      ['جدول خدمة القرض البنكي (الأقساط والفوائد السنوية)'],
      ['السنة', `رصيد أول المدة (${cur})`, `قسط الأصل (${cur})`, `الفائدة (${cur})`, `إجمالي القسط (${cur})`, `رصيد آخر المدة (${cur})`],
      ...results.loanSchedule.map((r) => [
        `السنة ${r.year}`,
        Math.round(r.openingBalance),
        Math.round(r.principal),
        Math.round(r.interest),
        Math.round(r.payment),
        Math.round(r.closingBalance),
      ]),
    ];
    const wsLoan = XLSX.utils.aoa_to_sheet(loanRows);
    wsLoan['!cols'] = Array(6).fill({ wch: 22 });
    XLSX.utils.book_append_sheet(wb, wsLoan, 'جدول_القرض');
  }

  const safeFileName = inputs.projectName.replace(/[\\/:*?"<>|]/g, '').trim() || 'دراسة_جدوى_مالية';
  XLSX.writeFile(wb, `${safeFileName}_الجداول_المالية.xlsx`);
}
