import React from 'react';
import { FeasibilityInputs, FeasibilityResults } from '../engine/financialModel';
import { fmtNum } from '../utils/formatters';

interface Props {
  inputs: FeasibilityInputs;
  results: FeasibilityResults;
}

export const ChartsPanel: React.FC<Props> = ({ inputs, results }) => {
  const maxUnits = results.maxCapacityMonthly;
  const maxRev = maxUnits * inputs.unitPrice;
  const maxTotalCost =
    results.monthlyFixedPlusDepreciation + maxUnits * inputs.variableCostPerUnit;
  const yMax = Math.max(maxRev, maxTotalCost, 1) * 1.08;

  // SVG coordinates for Break-Even Chart
  const w = 520;
  const h = 250;
  const padL = 56;
  const padR = 22;
  const padT = 20;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const toX = (units: number) => padL + (Math.min(maxUnits, Math.max(0, units)) / maxUnits) * plotW;
  const toY = (val: number) => padT + plotH - (Math.min(yMax, Math.max(0, val)) / yMax) * plotH;

  const fixedY = toY(results.monthlyFixedPlusDepreciation);
  const revEndX = toX(maxUnits);
  const revEndY = toY(maxRev);
  const costEndX = toX(maxUnits);
  const costEndY = toY(maxTotalCost);

  const hasValidBE =
    Number.isFinite(results.breakEvenUnits) && results.breakEvenUnits <= maxUnits;
  const beX = hasValidBE ? toX(results.breakEvenUnits) : null;
  const beY = hasValidBE ? toY(results.breakEvenRevenue) : null;

  const realUnits = results.baselineScenario.units;
  const realX = toX(realUnits);
  const realRevY = toY(results.baselineScenario.revenue);

  // 5-Year Cumulative Cash Flow Chart
  const allCumPoints = [
    { label: 'التأسيس', val: -results.totalRequiredCapital },
    ...results.fiveYearProjections.map((p) => ({
      label: `سنة ${p.year}`,
      val: p.cumulativeCashFlow,
    })),
  ];
  const maxAbsCum = Math.max(
    ...allCumPoints.map((pt) => Math.abs(pt.val)),
    results.totalRequiredCapital,
    1
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 print-break-inside-avoid">
      {/* Break-Even SVG Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs print-card">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              منحنى نقطة التعادل الشهري (Break-Even Chart)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              تقاطع الإيرادات الكلية مع التكاليف الكلية عند{' '}
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {hasValidBE ? `${fmtNum(results.breakEvenUnits)} ${inputs.unitLabelSingular}` : 'خارج الطاقة'}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              الإيراد الكلي
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              التكلفة الكلية
            </span>
          </div>
        </div>

        <div dir="ltr">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto overflow-visible">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
            const val = yMax * t;
            const y = toY(val);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {Math.round(val / 1000)}k
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={h - padB}
            stroke="currentColor"
            className="text-slate-300 dark:text-slate-700"
          />
          <line
            x1={padL}
            y1={h - padB}
            x2={w - padR}
            y2={h - padB}
            stroke="currentColor"
            className="text-slate-300 dark:text-slate-700"
          />

          {/* Fixed cost horizontal dashed line */}
          <line
            x1={padL}
            y1={fixedY}
            x2={w - padR}
            y2={fixedY}
            stroke="#94a3b8"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Total Cost Line */}
          <line
            x1={padL}
            y1={fixedY}
            x2={costEndX}
            y2={costEndY}
            stroke="#f43f5e"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Total Revenue Line */}
          <line
            x1={padL}
            y1={toY(0)}
            x2={revEndX}
            y2={revEndY}
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Realistic scenario marker */}
          <line
            x1={realX}
            y1={realRevY}
            x2={realX}
            y2={h - padB}
            stroke="#0ea5e9"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <circle cx={realX} cy={realRevY} r="4.5" fill="#0ea5e9" />

          {/* Break-even marker */}
          {beX != null && beY != null && (
            <g>
              <line
                x1={beX}
                y1={beY}
                x2={beX}
                y2={h - padB}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <circle cx={beX} cy={beY} r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
              <text
                x={beX}
                y={Math.max(padT + 10, beY - 10)}
                textAnchor="middle"
                className="fill-amber-600 dark:fill-amber-400 text-[10px] font-bold font-mono"
              >
                BE: {results.breakEvenUnits}
              </text>
            </g>
          )}

          {/* X-axis ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
            const u = Math.round(maxUnits * t);
            const x = toX(u);
            return (
              <text
                key={idx}
                x={x}
                y={h - padB + 18}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-mono"
              >
                {u}
              </text>
            );
          })}
        </svg>
        </div>
      </div>

      {/* 5-Year Cumulative Cash Flow Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs print-card flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
              التدفق النقدي المتراكم واسترداد رأس المال (5 سنوات)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              يوضح نقطة التحول من استرداد الاستثمار المبدئي إلى الفائض النقدي الصافي
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold border border-sky-200 dark:border-sky-800">
            NPV: {fmtNum(results.npv5Years)} {inputs.currency}
          </span>
        </div>

        <div className="grid grid-cols-6 gap-2.5 items-end pt-4 pb-2 h-52">
          {allCumPoints.map((pt, idx) => {
            const isPositive = pt.val >= 0;
            const heightPct = Math.max(8, Math.min(100, (Math.abs(pt.val) / maxAbsCum) * 100));
            return (
              <div key={idx} className="flex flex-col items-center h-full justify-end gap-1.5">
                <span
                  className={`num-mono text-[11px] font-bold ${
                    isPositive
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {pt.val >= 0 ? '+' : '-'}
                  {Math.round(Math.abs(pt.val) / 1000)}k
                </span>
                <div className="w-full bg-slate-100 dark:bg-slate-800/70 rounded-t-lg h-36 flex items-end p-1">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-md transition-all duration-300 ${
                      isPositive
                        ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                        : 'bg-gradient-to-t from-rose-600 to-rose-400'
                    }`}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {pt.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
