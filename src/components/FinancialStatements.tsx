import React from 'react';
import { Landmark, Scale, TrendingUp, Wallet, CheckCircle2 } from 'lucide-react';
import { FeasibilityInputs, FeasibilityResults } from '../engine/financialModel';
import { fmtNum, fmtPct } from '../utils/formatters';

interface Props {
  inputs: FeasibilityInputs;
  results: FeasibilityResults;
}

export const FinancialStatements: React.FC<Props> = ({ inputs, results }) => {
  const cur = inputs.currency;
  const hasLoan = results.loanAmount > 0;

  return (
    <div className="space-y-6">
      {/* Advanced Decision KPIs: IRR, Equity IRR, NPV, Discounted Payback */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-break-inside-avoid">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>معدل العائد الداخلي للمشروع (IRR)</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold num-mono text-emerald-600 dark:text-emerald-400">
            {results.projectIRR != null ? fmtPct(results.projectIRR) : '—'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            مقارنةً بمعدل الخصم ({inputs.discountRatePercent}%)
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>العائد الداخلي لحقوق الملكية (Equity IRR)</span>
            <Wallet className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold num-mono text-sky-600 dark:text-sky-400">
            {results.equityIRR != null ? fmtPct(results.equityIRR) : '—'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hasLoan
              ? `تمويل ذاتي: ${fmtNum(results.equityAmount)} + قرض: ${fmtNum(results.loanAmount)}`
              : 'تمويل ذاتي 100% (بدون قرض)'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>صافي القيمة الحالية (NPV — 5 سنوات)</span>
            <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div
            className={`mt-2 text-2xl font-extrabold num-mono ${
              results.npv5Years >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {fmtNum(results.npv5Years)} <span className="text-sm font-bold">{cur}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {results.npv5Years >= 0 ? 'قيمة موجبة — المشروع يضيف ثروة صافية' : 'قيمة سالبة عند معدل الخصم الحالي'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>فترة الاسترداد المخصومة</span>
            <Landmark className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold num-mono text-slate-900 dark:text-white">
            {results.discountedPaybackYears != null
              ? `${fmtNum(results.discountedPaybackYears, 2)} سنة`
              : '> 5 سنوات'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            الاسترداد البسيط:{' '}
            <span className="num-mono font-semibold">
              {results.paybackYears != null ? `${fmtNum(results.paybackYears, 2)} سنة` : '—'}
            </span>
          </p>
        </div>
      </div>

      {/* Loan Amortization Schedule (if enabled) */}
      {hasLoan && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card print-break-inside-avoid">
          <div className="bg-[#15253F] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-sm">
              جدول خدمة القرض البنكي (الأقساط والفوائد السنوية)
            </h3>
            <span className="text-xs text-amber-300 num-mono">
              القرض: {fmtNum(results.loanAmount)} {cur} | الفائدة: {inputs.financing.annualInterestRatePercent}% | المدة: {inputs.financing.termYears} سنوات
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                  <th className="text-right p-2.5">السنة</th>
                  <th className="text-left p-2.5">رصيد أول المدة</th>
                  <th className="text-left p-2.5">قسط الأصل السنوي</th>
                  <th className="text-left p-2.5">الفائدة السنوية</th>
                  <th className="text-left p-2.5">إجمالي القسط (خدمة الدين)</th>
                  <th className="text-left p-2.5">رصيد آخر المدة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.loanSchedule.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="p-2.5 font-bold">السنة {row.year}</td>
                    <td className="p-2.5 text-left num-mono">{fmtNum(row.openingBalance)}</td>
                    <td className="p-2.5 text-left num-mono font-semibold text-sky-700 dark:text-sky-400">
                      {fmtNum(row.principal)}
                    </td>
                    <td className="p-2.5 text-left num-mono text-rose-600 dark:text-rose-400">
                      {fmtNum(row.interest)}
                    </td>
                    <td className="p-2.5 text-left num-mono font-bold">
                      {fmtNum(row.payment)}
                    </td>
                    <td className="p-2.5 text-left num-mono text-slate-500">
                      {fmtNum(row.closingBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 1. Academic Income Statement (5 Years) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card print-break-inside-avoid">
        <div className="bg-[#15253F] text-white px-4 py-3 flex items-center justify-between">
          <h3 className="font-bold text-sm">
            أولاً: قائمة الدخل التقديرية (Income Statement — 5 سنوات)
          </h3>
          <span className="text-xs text-slate-300">القيم بـ {cur}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                <th className="text-right p-2.5 min-w-[210px]">البند</th>
                {results.fiveYearProjections.map((p) => (
                  <th key={p.year} className="text-left p-2.5">
                    السنة {p.year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="font-semibold">
                <td className="p-2.5">إيرادات النشاط السنوية</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    {fmtNum(p.annualRevenue)}
                  </td>
                ))}
              </tr>
              <tr className="text-slate-600 dark:text-slate-400">
                <td className="p-2.5">(-) التكاليف المتغيرة المباشرة</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    ({fmtNum(p.annualVariableCost)})
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50 dark:bg-slate-800/40 font-bold">
                <td className="p-2.5">مجمل الربح (Gross Profit)</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    {fmtNum(p.grossProfit)}
                  </td>
                ))}
              </tr>
              <tr className="text-slate-600 dark:text-slate-400">
                <td className="p-2.5">(-) المصروفات التشغيلية النقدية والرواتب</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    ({fmtNum(p.annualCashFixedCost)})
                  </td>
                ))}
              </tr>
              <tr className="text-slate-600 dark:text-slate-400">
                <td className="p-2.5">(-) الإهلاك السنوي للأصول الثابتة</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    ({fmtNum(p.annualDepreciation)})
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50 dark:bg-slate-800/40 font-bold">
                <td className="p-2.5">صافي الربح التشغيلي قبل الفوائد والضرائب (EBIT)</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    {fmtNum(p.ebit)}
                  </td>
                ))}
              </tr>
              {hasLoan && (
                <tr className="text-rose-600 dark:text-rose-400">
                  <td className="p-2.5">(-) فوائد القرض السنوية</td>
                  {results.fiveYearProjections.map((p) => (
                    <td key={p.year} className="p-2.5 text-left num-mono">
                      ({fmtNum(p.interestExpense)})
                    </td>
                  ))}
                </tr>
              )}
              <tr className="font-semibold">
                <td className="p-2.5">الربح قبل الضريبة (EBT)</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    {fmtNum(p.ebt)}
                  </td>
                ))}
              </tr>
              <tr className="text-slate-600 dark:text-slate-400">
                <td className="p-2.5">(-) ضريبة الدخل ({inputs.taxRatePercent}%)</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    ({fmtNum(p.tax)})
                  </td>
                ))}
              </tr>
              <tr className="bg-emerald-50/70 dark:bg-emerald-950/30 font-extrabold text-emerald-800 dark:text-emerald-300">
                <td className="p-3">صافي الربح السنوي بعد الضريبة (Net Profit)</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-3 text-left num-mono">
                    {fmtNum(p.netProfit)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Cash Flow Statement (5 Years) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card print-break-inside-avoid">
        <div className="bg-[#15253F] text-white px-4 py-3 flex items-center justify-between">
          <h3 className="font-bold text-sm">
            ثانياً: قائمة التدفقات النقدية التقديرية (Cash Flow Statement — 5 سنوات)
          </h3>
          <span className="text-xs text-slate-300">القيم بـ {cur}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                <th className="text-right p-2.5 min-w-[210px]">البند</th>
                {results.fiveYearProjections.map((p) => (
                  <th key={p.year} className="text-left p-2.5">
                    السنة {p.year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="p-2.5">صافي الربح بعد الضريبة</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    {fmtNum(p.netProfit)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2.5">(+) يضاف الإهلاك السنوي (مصروف غير نقدي)</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    {fmtNum(p.annualDepreciation)}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50 dark:bg-slate-800/40 font-bold">
                <td className="p-2.5">صافي التدفق النقدي التشغيلي</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono text-sky-700 dark:text-sky-400">
                    {fmtNum(p.netCashFlow)}
                  </td>
                ))}
              </tr>
              {hasLoan && (
                <tr className="text-rose-600 dark:text-rose-400">
                  <td className="p-2.5">(-) سداد أصل القرض السنوي</td>
                  {results.fiveYearProjections.map((p) => (
                    <td key={p.year} className="p-2.5 text-left num-mono">
                      ({fmtNum(p.principalRepayment)})
                    </td>
                  ))}
                </tr>
              )}
              <tr className="bg-sky-50/70 dark:bg-sky-950/30 font-bold text-sky-900 dark:text-sky-300">
                <td className="p-2.5">صافي التدفق النقدي للملاك (بعد خدمة الدين)</td>
                {results.fiveYearProjections.map((p) => (
                  <td key={p.year} className="p-2.5 text-left num-mono">
                    {fmtNum(p.equityCashFlow)}
                  </td>
                ))}
              </tr>
              <tr className="bg-emerald-50/60 dark:bg-emerald-950/25 font-extrabold">
                <td className="p-3">التدفق النقدي المتراكم للمشروع</td>
                {results.fiveYearProjections.map((p) => (
                  <td
                    key={p.year}
                    className={`p-3 text-left num-mono ${
                      p.cumulativeCashFlow >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {fmtNum(p.cumulativeCashFlow)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Projected Balance Sheet (Years 0 to 5) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card print-break-inside-avoid">
        <div className="bg-[#15253F] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-sm">
            ثالثاً: قائمة المركز المالي / الميزانية العمومية التقديرية (Balance Sheet)
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-emerald-300 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            متوازنة محاسبياً (الأصول = الالتزامات + حقوق الملكية)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                <th className="text-right p-2.5 min-w-[210px]">البند</th>
                {results.balanceSheets.map((bs) => (
                  <th key={bs.year} className="text-left p-2.5">
                    {bs.year === 0 ? 'الافتتاح (0)' : `السنة ${bs.year}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="bg-slate-50/70 dark:bg-slate-800/30 text-xs font-bold text-slate-500">
                <td className="p-2" colSpan={7}>
                  الأصول (Assets)
                </td>
              </tr>
              <tr>
                <td className="p-2.5">النقدية والأرصدة المتراكمة</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-2.5 text-left num-mono">
                    {fmtNum(bs.cash)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2.5">تأمينات ومقدمات مستردة</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-2.5 text-left num-mono">
                    {fmtNum(bs.deposits)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2.5">صافي الأصول الثابتة (بعد مجمع الإهلاك)</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-2.5 text-left num-mono">
                    {fmtNum(bs.netFixedAssets)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2.5">نفقات تأسيس ومصروفات ما قبل التشغيل</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-2.5 text-left num-mono">
                    {fmtNum(bs.setupAssets)}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-100 dark:bg-slate-800 font-extrabold text-slate-900 dark:text-white">
                <td className="p-2.5">إجمالي الأصول</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-2.5 text-left num-mono">
                    {fmtNum(bs.totalAssets)}
                  </td>
                ))}
              </tr>

              <tr className="bg-slate-50/70 dark:bg-slate-800/30 text-xs font-bold text-slate-500">
                <td className="p-2" colSpan={7}>
                  الالتزامات وحقوق الملكية (Liabilities & Equity)
                </td>
              </tr>
              {hasLoan && (
                <tr>
                  <td className="p-2.5 text-rose-700 dark:text-rose-400">رصيد القرض طويل الأجل</td>
                  {results.balanceSheets.map((bs) => (
                    <td key={bs.year} className="p-2.5 text-left num-mono text-rose-700 dark:text-rose-400">
                      {fmtNum(bs.loanBalance)}
                    </td>
                  ))}
                </tr>
              )}
              <tr>
                <td className="p-2.5">رأس المال المدفوع (التمويل الذاتي)</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-2.5 text-left num-mono">
                    {fmtNum(bs.paidInCapital)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2.5">الأرباح المحتجزة المتراكمة</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-2.5 text-left num-mono text-emerald-700 dark:text-emerald-400">
                    {fmtNum(bs.retainedEarnings)}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#15253F] text-white font-extrabold">
                <td className="p-3">إجمالي الالتزامات وحقوق الملكية</td>
                {results.balanceSheets.map((bs) => (
                  <td key={bs.year} className="p-3 text-left num-mono text-amber-300">
                    {fmtNum(bs.totalLiabilitiesAndEquity)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
