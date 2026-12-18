import React from 'react';
import { FeasibilityInputs, FeasibilityResults } from '../engine/financialModel';
import { fmtNum, fmtPct } from '../utils/formatters';

interface Props {
  inputs: FeasibilityInputs;
  results: FeasibilityResults;
  sectionFilter?: 'all' | 'capex-opex' | 'scenarios' | 'projections';
}

export const ResultsTables: React.FC<Props> = ({
  inputs,
  results,
  sectionFilter = 'all',
}) => {
  const cur = inputs.currency;
  const showCapexOpex = sectionFilter === 'all' || sectionFilter === 'capex-opex';
  const showScenarios = sectionFilter === 'all' || sectionFilter === 'scenarios';
  const showProjections = sectionFilter === 'all' || sectionFilter === 'projections';

  return (
    <div className="space-y-6">
      {/* Slide 14 style: Side-by-side CAPEX (7.1) & Monthly OPEX (7.2) */}
      {showCapexOpex && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 print-break-inside-avoid">
          {/* 7.1 CAPEX Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card">
            <div className="bg-[#15253F] text-white px-4 py-3 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                7.1 جدول التكاليف الاستثمارية ورأس المال المطلوب
              </h3>
              <span className="text-xs text-slate-300 num-mono">{cur}</span>
            </div>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-xs">
                  <th className="text-right p-2.5">البند</th>
                  <th className="text-left p-2.5 w-36">التكلفة ({cur})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {inputs.fixedAssets.map((fa) => (
                  <tr key={fa.id}>
                    <td className="p-2.5 text-slate-700 dark:text-slate-300">{fa.name}</td>
                    <td className="p-2.5 text-left num-mono font-medium">{fmtNum(fa.cost)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 dark:bg-slate-800/50 font-bold text-slate-900 dark:text-slate-100">
                  <td className="p-2.5">
                    إجمالي الأصول الثابتة (إهلاك شهري ={' '}
                    <span className="num-mono text-amber-700 dark:text-amber-400">
                      {fmtNum(results.monthlyDepreciation)}
                    </span>{' '}
                    {cur})
                  </td>
                  <td className="p-2.5 text-left num-mono">{fmtNum(results.totalFixedAssets)}</td>
                </tr>

                {inputs.setupExpenses.map((se) => (
                  <tr key={se.id}>
                    <td className="p-2.5 text-slate-700 dark:text-slate-300">{se.name}</td>
                    <td className="p-2.5 text-left num-mono font-medium">{fmtNum(se.cost)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 dark:bg-slate-800/50 font-bold text-slate-900 dark:text-slate-100">
                  <td className="p-2.5">إجمالي مصاريف التأسيس (مرة واحدة — بلا إهلاك)</td>
                  <td className="p-2.5 text-left num-mono">{fmtNum(results.totalSetupExpenses)}</td>
                </tr>

                {inputs.refundableDeposits.map((rd) => (
                  <tr key={rd.id}>
                    <td className="p-2.5 text-slate-700 dark:text-slate-300">{rd.name}</td>
                    <td className="p-2.5 text-left num-mono font-medium">{fmtNum(rd.cost)}</td>
                  </tr>
                ))}
                <tr className="bg-slate-100/80 dark:bg-slate-800 font-bold text-slate-900 dark:text-slate-100">
                  <td className="p-2.5">إجمالي استثمارات ما قبل الافتتاح</td>
                  <td className="p-2.5 text-left num-mono">{fmtNum(results.preOpeningInvestment)}</td>
                </tr>
                <tr className="bg-amber-50/70 dark:bg-amber-950/30 font-semibold text-amber-900 dark:text-amber-300">
                  <td className="p-2.5">
                    + احتياطي تشغيل ({inputs.workingCapitalMonths} شهور رأس مال عامل)
                  </td>
                  <td className="p-2.5 text-left num-mono">
                    {fmtNum(results.workingCapitalReserve)}
                  </td>
                </tr>
                <tr className="bg-[#15253F] text-white font-extrabold">
                  <td className="p-3">إجمالي رأس المال المطلوب للمشروع</td>
                  <td className="p-3 text-left num-mono text-amber-300 text-base">
                    {fmtNum(results.totalRequiredCapital)} {cur}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 7.2 Monthly Cash OPEX & 6.3 Staff Summary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card flex flex-col justify-between">
            <div>
              <div className="bg-[#15253F] text-white px-4 py-3 flex items-center justify-between">
                <h3 className="font-bold text-sm">
                  7.2 جدول المصروفات النقدية الشهرية والتكاليف الثابتة
                </h3>
                <span className="text-xs text-slate-300">
                  {results.totalStaffCount} أفراد بفريق العمل
                </span>
              </div>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-xs">
                    <th className="text-right p-2.5">بند المصروف الشهري</th>
                    <th className="text-left p-2.5 w-32">شهرياً ({cur})</th>
                    <th className="text-left p-2.5 w-36">سنوياً ({cur})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr className="font-semibold bg-emerald-50/40 dark:bg-emerald-950/20">
                    <td className="p-2.5 text-slate-800 dark:text-slate-200">
                      رواتب وأجور فريق العمل ({results.totalStaffCount} أفراد شاملة التأمينات)
                    </td>
                    <td className="p-2.5 text-left num-mono">
                      {fmtNum(results.totalMonthlyPayroll)}
                    </td>
                    <td className="p-2.5 text-left num-mono text-slate-500">
                      {fmtNum(results.totalMonthlyPayroll * 12)}
                    </td>
                  </tr>
                  {inputs.monthlyOpex.map((op) => (
                    <tr key={op.id}>
                      <td className="p-2.5 text-slate-700 dark:text-slate-300">{op.name}</td>
                      <td className="p-2.5 text-left num-mono font-medium">{fmtNum(op.cost)}</td>
                      <td className="p-2.5 text-left num-mono text-slate-500">
                        {fmtNum(op.cost * 12)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-900 dark:text-slate-100">
                    <td className="p-2.5">إجمالي المصروفات النقدية الشهرية</td>
                    <td className="p-2.5 text-left num-mono">{fmtNum(results.monthlyCashOpex)}</td>
                    <td className="p-2.5 text-left num-mono">
                      {fmtNum(results.monthlyCashOpex * 12)}
                    </td>
                  </tr>
                  <tr className="text-amber-700 dark:text-amber-400 font-medium">
                    <td className="p-2.5">+ الإهلاك الشهري للأصول الثابتة (غير نقدي)</td>
                    <td className="p-2.5 text-left num-mono">
                      {fmtNum(results.monthlyDepreciation)}
                    </td>
                    <td className="p-2.5 text-left num-mono">
                      {fmtNum(results.annualDepreciation)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-[#15253F] text-white p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="text-slate-300">إجمالي الثابتة الشهرية (شاملة الإهلاك): </span>
                <strong className="num-mono text-amber-300 text-sm">
                  {fmtNum(results.monthlyFixedPlusDepreciation)} {cur}
                </strong>
              </div>
              <div>
                <span className="text-slate-300">هامش المساهمة للـ{inputs.unitLabelSingular}: </span>
                <strong className="num-mono text-emerald-300 text-sm">
                  {fmtNum(results.contributionMarginPerUnit)} {cur}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide 15 style: 7.3 Scenarios + 7.4 Break-Even + 7.5 Payback & ROI */}
      {showScenarios && (
        <div className="space-y-5 print-break-inside-avoid">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card">
            <div className="bg-[#15253F] text-white px-4 py-3 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                7.3 جدول الأرباح والخسائر الشهري والسنوي حسب سيناريوهات التشغيل
              </h3>
              <span className="text-xs text-slate-300">
                الضريبة المحتسبة: {inputs.taxRatePercent}%
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                    <th className="text-right p-3">السيناريو</th>
                    <th className="text-left p-3">العدد ({inputs.unitLabelPlural})</th>
                    <th className="text-left p-3">الإيراد الشهري</th>
                    <th className="text-left p-3">التكلفة المتغيرة</th>
                    <th className="text-left p-3">ثابتة + إهلاك</th>
                    <th className="text-left p-3">الربح قبل الضريبة</th>
                    <th className="text-left p-3">صافي الربح الشهري</th>
                    <th className="text-left p-3">التدفق النقدي السنوي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {results.scenarios.map((sc) => {
                    const positive = sc.netProfitMonthly >= 0;
                    return (
                      <tr
                        key={sc.id}
                        className={
                          sc.isBaseline
                            ? 'bg-sky-50/80 dark:bg-sky-950/30 font-bold'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                        }
                      >
                        <td className="p-3 text-slate-900 dark:text-slate-100">
                          <div className="flex items-center gap-2">
                            <span>{sc.name}</span>
                            {sc.isBaseline && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-600 text-white font-bold">
                                الأساس
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-left num-mono">
                          {fmtNum(sc.units)}{' '}
                          <span className="text-xs text-slate-500">
                            ({fmtPct(sc.utilizationPercent, 0)})
                          </span>
                        </td>
                        <td className="p-3 text-left num-mono">{fmtNum(sc.revenue)}</td>
                        <td className="p-3 text-left num-mono text-slate-600 dark:text-slate-400">
                          {fmtNum(sc.variableCosts)}
                        </td>
                        <td className="p-3 text-left num-mono text-slate-600 dark:text-slate-400">
                          {fmtNum(sc.fixedPlusDepreciation)}
                        </td>
                        <td className="p-3 text-left num-mono">{fmtNum(sc.ebt)}</td>
                        <td
                          className={`p-3 text-left num-mono font-extrabold ${
                            positive
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {fmtNum(sc.netProfitMonthly)} {cur}
                        </td>
                        <td className="p-3 text-left num-mono text-sky-700 dark:text-sky-400 font-bold">
                          {fmtNum(sc.cashFlowAnnual)} {cur}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 7.4 Break-Even & 7.5 Payback/ROI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card">
              <div className="bg-[#15253F] text-white px-4 py-2.5 font-bold text-sm">
                7.4 تحليل نقطة التعادل وهامش الأمان التشغيلي
              </div>
              <ul className="p-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex justify-between">
                  <span>هامش المساهمة للـ{inputs.unitLabelSingular}:</span>
                  <strong className="num-mono text-slate-900 dark:text-white">
                    {fmtNum(results.contributionMarginPerUnit)} {cur} (
                    {fmtPct(results.contributionMarginRatio)})
                  </strong>
                </li>
                <li className="flex justify-between">
                  <span>كمية التعادل الشهرية:</span>
                  <strong className="num-mono text-amber-700 dark:text-amber-400">
                    {fmtNum(results.breakEvenUnits)} {inputs.unitLabelSingular} / شهر
                  </strong>
                </li>
                <li className="flex justify-between">
                  <span>إيراد التعادل الشهري:</span>
                  <strong className="num-mono text-slate-900 dark:text-white">
                    {fmtNum(results.breakEvenRevenue)} {cur}
                  </strong>
                </li>
                <li className="flex justify-between">
                  <span>نسبة التعادل من الطاقة القصوى:</span>
                  <strong className="num-mono text-emerald-700 dark:text-emerald-400">
                    {fmtPct(results.breakEvenUtilizationPercent)} (هامش أمان{' '}
                    {fmtPct(results.marginOfSafetyPercent)})
                  </strong>
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card">
              <div className="bg-[#15253F] text-white px-4 py-2.5 font-bold text-sm">
                7.5 فترة الاسترداد ومعدل العائد على الاستثمار (ROI)
              </div>
              <ul className="p-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex justify-between">
                  <span>صافي الربح السنوي بعد الضريبة (واقعي):</span>
                  <strong className="num-mono text-emerald-700 dark:text-emerald-400">
                    {fmtNum(results.baselineScenario.netProfitAnnual)} {cur}
                  </strong>
                </li>
                <li className="flex justify-between">
                  <span>التدفق النقدي السنوي (+ الإهلاك):</span>
                  <strong className="num-mono text-sky-700 dark:text-sky-400">
                    {fmtNum(results.baselineScenario.cashFlowAnnual)} {cur}
                  </strong>
                </li>
                <li className="flex justify-between">
                  <span>فترة استرداد رأس المال:</span>
                  <strong className="num-mono text-slate-900 dark:text-white">
                    {results.paybackYears != null
                      ? `${fmtNum(results.paybackYears, 2)} سنة (حوالي ${fmtNum(
                          results.paybackMonths ?? 0,
                          1
                        )} شهراً)`
                      : 'غير محقق عند هذا التشغيل'}
                  </strong>
                </li>
                <li className="flex justify-between">
                  <span>معدل العائد السنوي المحاسبي (ROI):</span>
                  <strong className="num-mono text-emerald-700 dark:text-emerald-400">
                    {fmtPct(results.annualAccountingROI)} سنوياً
                  </strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 5-Year Projections & Sensitivity Matrix */}
      {showProjections && (
        <div className="space-y-6">
          {/* 5-Year Income & Cash Flow Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card print-break-inside-avoid">
            <div className="bg-[#15253F] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-sm">
                7.6 قائمة الدخل والتدفقات النقدية التقديرية لمدة 5 سنوات
              </h3>
              <span className="text-xs text-slate-300">
                نمو حجم: {inputs.annualVolumeGrowthPercent}% | نمو سعر:{' '}
                {inputs.annualPriceGrowthPercent}% | تضخم مصروفات:{' '}
                {inputs.annualCostInflationPercent}%
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                    <th className="text-right p-2.5">السنة</th>
                    <th className="text-left p-2.5">العدد/شهر</th>
                    <th className="text-left p-2.5">الإيراد السنوي</th>
                    <th className="text-left p-2.5">متغيرة سنوية</th>
                    <th className="text-left p-2.5">ثابتة نقدية</th>
                    <th className="text-left p-2.5">الإهلاك</th>
                    <th className="text-left p-2.5">صافي الربح</th>
                    <th className="text-left p-2.5">التدفق النقدي</th>
                    <th className="text-left p-2.5">التدفق المتراكم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {results.fiveYearProjections.map((p) => (
                    <tr key={p.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="p-2.5 font-bold text-slate-900 dark:text-slate-100">
                        السنة {p.year}
                      </td>
                      <td className="p-2.5 text-left num-mono">
                        {fmtNum(p.unitsPerMonth)}{' '}
                        <span className="text-[11px] text-slate-400">
                          ({fmtPct(p.utilizationPercent, 0)})
                        </span>
                      </td>
                      <td className="p-2.5 text-left num-mono">{fmtNum(p.annualRevenue)}</td>
                      <td className="p-2.5 text-left num-mono text-slate-500">
                        {fmtNum(p.annualVariableCost)}
                      </td>
                      <td className="p-2.5 text-left num-mono text-slate-500">
                        {fmtNum(p.annualCashFixedCost)}
                      </td>
                      <td className="p-2.5 text-left num-mono text-slate-500">
                        {fmtNum(p.annualDepreciation)}
                      </td>
                      <td
                        className={`p-2.5 text-left num-mono font-bold ${
                          p.netProfit >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {fmtNum(p.netProfit)}
                      </td>
                      <td className="p-2.5 text-left num-mono font-semibold text-sky-700 dark:text-sky-400">
                        {fmtNum(p.netCashFlow)}
                      </td>
                      <td
                        className={`p-2.5 text-left num-mono font-extrabold ${
                          p.cumulativeCashFlow >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {fmtNum(p.cumulativeCashFlow)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sensitivity Matrix */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card print-break-inside-avoid">
            <div className="bg-[#15253F] text-white px-4 py-3 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                7.7 مصفوفة تحليل الحساسية — صافي الربح الشهري بعد الضريبة (السعر × نسبة التشغيل)
              </h3>
              <span className="text-xs text-slate-300">الأخضر = ربح صافي | الأحمر = عجز</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                    <th className="text-right p-3">سعر الـ{inputs.unitLabelSingular} \ التشغيل</th>
                    {results.sensitivityUtilizations.map((u) => (
                      <th key={u} className="text-left p-3">
                        تشغيل {u}% (
                        {Math.round((u / 100) * results.maxCapacityMonthly)}{' '}
                        {inputs.unitLabelSingular})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {results.sensitivityMatrix.map((row, rIdx) => {
                    const rowPrice = results.sensitivityPrices[rIdx];
                    const isBasePrice = rIdx === 2;
                    return (
                      <tr
                        key={rIdx}
                        className={isBasePrice ? 'ring-1 ring-inset ring-sky-500/40' : ''}
                      >
                        <td className="p-3 font-bold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/50">
                          <span className="num-mono">{fmtNum(rowPrice)}</span> {cur}
                          {isBasePrice && (
                            <span className="mr-2 text-[10px] px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300">
                              الحالي
                            </span>
                          )}
                        </td>
                        {row.map((cell, cIdx) => {
                          const pos = cell.monthlyNetProfit >= 0;
                          return (
                            <td
                              key={cIdx}
                              className={`p-3 text-left num-mono font-bold ${
                                pos
                                  ? 'bg-emerald-50/55 dark:bg-emerald-950/25 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-rose-50/65 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              <div>{fmtNum(cell.monthlyNetProfit)}</div>
                              <div className="text-[10px] font-normal opacity-75">
                                عائد: {fmtPct(cell.annualROI)}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
