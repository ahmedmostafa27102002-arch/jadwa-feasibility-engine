import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Copy,
  FolderOpen,
  GitCompareArrows,
  Trash2,
  Trophy,
  CheckCircle2,
} from 'lucide-react';
import { calculateFeasibility, FeasibilityInputs, FeasibilityResults } from '../engine/financialModel';
import { PRESET_TEMPLATES } from '../data/templates';
import { SavedStudy } from '../utils/studiesStore';
import { fmtNum, fmtPct } from '../utils/formatters';

interface Props {
  currentInputs: FeasibilityInputs;
  savedStudies: SavedStudy[];
  onSaveCurrentAs: (label: string) => void;
  onLoadStudy: (data: FeasibilityInputs) => void;
  onDuplicateStudy: (study: SavedStudy) => void;
  onDeleteStudy: (studyId: string) => void;
}

interface CompareOption {
  key: string;
  label: string;
  group: 'saved' | 'preset';
  data: FeasibilityInputs;
}

interface MetricRow {
  label: string;
  valA: number | null;
  valB: number | null;
  format: (v: number | null, cur: string) => string;
  better: 'higher' | 'lower';
  diffFormat?: (diff: number, cur: string) => string;
}

export const CompareStudies: React.FC<Props> = ({
  currentInputs,
  savedStudies,
  onSaveCurrentAs,
  onLoadStudy,
  onDuplicateStudy,
  onDeleteStudy,
}) => {
  const [newLabel, setNewLabel] = useState<string>('');
  const [justSaved, setJustSaved] = useState<boolean>(false);

  const allOptions: CompareOption[] = useMemo(() => {
    const currentOpt: CompareOption = {
      key: 'current-active',
      label: `الدراسة المفتوحة حالياً: ${currentInputs.projectName}`,
      group: 'saved',
      data: currentInputs,
    };
    const savedOpts: CompareOption[] = savedStudies.map((s) => ({
      key: s.studyId,
      label: `محفوظة: ${s.label}`,
      group: 'saved',
      data: s.data,
    }));
    const presetOpts: CompareOption[] = PRESET_TEMPLATES.map((t) => ({
      key: `preset-${t.data.id}`,
      label: `قالب جاهز: ${t.label}`,
      group: 'preset',
      data: t.data,
    }));
    return [currentOpt, ...savedOpts, ...presetOpts];
  }, [currentInputs, savedStudies]);

  const [selectedKeyA, setSelectedKeyA] = useState<string>('current-active');
  const [selectedKeyB, setSelectedKeyB] = useState<string>(() => {
    if (savedStudies.length >= 2) return savedStudies[1].studyId;
    return `preset-${PRESET_TEMPLATES[1].data.id}`;
  });

  const optA = allOptions.find((o) => o.key === selectedKeyA) ?? allOptions[0];
  const optB =
    allOptions.find((o) => o.key === selectedKeyB) ?? allOptions[Math.min(1, allOptions.length - 1)];

  const resA: FeasibilityResults = useMemo(() => calculateFeasibility(optA.data), [optA.data]);
  const resB: FeasibilityResults = useMemo(() => calculateFeasibility(optB.data), [optB.data]);

  const curA = optA.data.currency;
  const curB = optB.data.currency;

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim() || `${currentInputs.projectName} (${savedStudies.length + 1})`;
    onSaveCurrentAs(label);
    setNewLabel('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2200);
  };

  const rows: MetricRow[] = [
    {
      label: 'إجمالي رأس المال المطلوب',
      valA: resA.totalRequiredCapital,
      valB: resB.totalRequiredCapital,
      format: (v, c) => (v != null ? `${fmtNum(v)} ${c}` : '—'),
      better: 'lower',
      diffFormat: (d, c) => `${d > 0 ? '+' : ''}${fmtNum(d)} ${c}`,
    },
    {
      label: 'التمويل الذاتي المطلوب (حقوق الملكية)',
      valA: resA.equityAmount,
      valB: resB.equityAmount,
      format: (v, c) => (v != null ? `${fmtNum(v)} ${c}` : '—'),
      better: 'lower',
      diffFormat: (d, c) => `${d > 0 ? '+' : ''}${fmtNum(d)} ${c}`,
    },
    {
      label: 'قيمة القرض البنكي',
      valA: resA.loanAmount,
      valB: resB.loanAmount,
      format: (v, c) => (v != null ? `${fmtNum(v)} ${c}` : '—'),
      better: 'lower',
      diffFormat: (d, c) => `${d > 0 ? '+' : ''}${fmtNum(d)} ${c}`,
    },
    {
      label: 'المصروفات النقدية الشهرية',
      valA: resA.monthlyCashOpex,
      valB: resB.monthlyCashOpex,
      format: (v, c) => (v != null ? `${fmtNum(v)} ${c}` : '—'),
      better: 'lower',
      diffFormat: (d, c) => `${d > 0 ? '+' : ''}${fmtNum(d)} ${c}`,
    },
    {
      label: 'نسبة التعادل من الطاقة القصوى',
      valA: Number.isFinite(resA.breakEvenUtilizationPercent) ? resA.breakEvenUtilizationPercent : null,
      valB: Number.isFinite(resB.breakEvenUtilizationPercent) ? resB.breakEvenUtilizationPercent : null,
      format: (v) => (v != null ? fmtPct(v) : 'غير محقق'),
      better: 'lower',
      diffFormat: (d) => `${d > 0 ? '+' : ''}${fmtPct(d)}`,
    },
    {
      label: 'هامش الأمان التشغيلي',
      valA: resA.marginOfSafetyPercent,
      valB: resB.marginOfSafetyPercent,
      format: (v) => (v != null ? fmtPct(v) : '—'),
      better: 'higher',
      diffFormat: (d) => `${d > 0 ? '+' : ''}${fmtPct(d)}`,
    },
    {
      label: 'صافي الربح الشهري بعد الضريبة (واقعي)',
      valA: resA.baselineScenario.netProfitMonthly,
      valB: resB.baselineScenario.netProfitMonthly,
      format: (v, c) => (v != null ? `${fmtNum(v)} ${c}` : '—'),
      better: 'higher',
      diffFormat: (d, c) => `${d > 0 ? '+' : ''}${fmtNum(d)} ${c}`,
    },
    {
      label: 'التدفق النقدي السنوي (الواقعي)',
      valA: resA.baselineScenario.cashFlowAnnual,
      valB: resB.baselineScenario.cashFlowAnnual,
      format: (v, c) => (v != null ? `${fmtNum(v)} ${c}` : '—'),
      better: 'higher',
      diffFormat: (d, c) => `${d > 0 ? '+' : ''}${fmtNum(d)} ${c}`,
    },
    {
      label: 'فترة الاسترداد البسيطة (سنوات)',
      valA: resA.paybackYears,
      valB: resB.paybackYears,
      format: (v) => (v != null ? `${fmtNum(v, 2)} سنة` : '—'),
      better: 'lower',
      diffFormat: (d) => `${d > 0 ? '+' : ''}${fmtNum(d, 2)} سنة`,
    },
    {
      label: 'فترة الاسترداد المخصومة (سنوات)',
      valA: resA.discountedPaybackYears,
      valB: resB.discountedPaybackYears,
      format: (v) => (v != null ? `${fmtNum(v, 2)} سنة` : '> 5 سنوات'),
      better: 'lower',
      diffFormat: (d) => `${d > 0 ? '+' : ''}${fmtNum(d, 2)} سنة`,
    },
    {
      label: 'معدل العائد السنوي المحاسبي (ROI)',
      valA: resA.annualAccountingROI,
      valB: resB.annualAccountingROI,
      format: (v) => (v != null ? fmtPct(v) : '—'),
      better: 'higher',
      diffFormat: (d) => `${d > 0 ? '+' : ''}${fmtPct(d)}`,
    },
    {
      label: 'معدل العائد الداخلي للمشروع (Project IRR)',
      valA: resA.projectIRR,
      valB: resB.projectIRR,
      format: (v) => (v != null ? fmtPct(v) : '—'),
      better: 'higher',
      diffFormat: (d) => `${d > 0 ? '+' : ''}${fmtPct(d)}`,
    },
    {
      label: 'العائد الداخلي لحقوق الملكية (Equity IRR)',
      valA: resA.equityIRR,
      valB: resB.equityIRR,
      format: (v) => (v != null ? fmtPct(v) : '—'),
      better: 'higher',
      diffFormat: (d) => `${d > 0 ? '+' : ''}${fmtPct(d)}`,
    },
    {
      label: 'صافي القيمة الحالية (NPV — 5 سنوات)',
      valA: resA.npv5Years,
      valB: resB.npv5Years,
      format: (v, c) => (v != null ? `${fmtNum(v)} ${c}` : '—'),
      better: 'higher',
      diffFormat: (d, c) => `${d > 0 ? '+' : ''}${fmtNum(d)} ${c}`,
    },
  ];

  let scoreA = 0;
  let scoreB = 0;
  rows.forEach((r) => {
    if (r.valA == null || r.valB == null || Math.abs(r.valA - r.valB) < 0.001) return;
    const aWins = r.better === 'higher' ? r.valA > r.valB : r.valA < r.valB;
    if (aWins) scoreA += 1;
    else scoreB += 1;
  });

  return (
    <div className="space-y-6">
      {/* Section 1: Save & Manage Multiple Studies */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <BookmarkPlus className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <div>
              <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
                دراساتي المحفوظة ({savedStudies.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                احفظ نسخاً مختلفة من مشروعك (مثلاً: بتمويل ذاتي vs بقرض، أو مقر أكبر vs أصغر) لتفتحها وتقارن بينها في أي وقت.
              </p>
            </div>
          </div>
        </div>

        {/* Save current study form */}
        <form onSubmit={handleSaveSubmit} className="flex flex-col sm:flex-row gap-2.5 mb-5">
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="اسم النسخة الجديدة (مثال: مركز الزقازيق — بقرض 300 ألف)"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg bg-[#13233A] dark:bg-sky-600 hover:opacity-90 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
          >
            {justSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>تم حفظ النسخة!</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4" />
                <span>حفظ الدراسة الحالية كنسخة</span>
              </>
            )}
          </button>
        </form>

        {/* Saved Studies Cards Grid */}
        {savedStudies.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
            لا توجد دراسات محفوظة بعد — احفظ الدراسة الحالية أعلاه للبدء.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedStudies.map((study) => {
              const r = calculateFeasibility(study.data);
              return (
                <div
                  key={study.studyId}
                  className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50/70 dark:bg-slate-950/50 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {study.label}
                      </h3>
                      {r.loanAmount > 0 ? (
                        <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold">
                          بقرض
                        </span>
                      ) : (
                        <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                          ذاتي 100%
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {study.data.projectName}
                    </p>
                    <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                      <div>
                        <span className="block text-[10px] text-slate-500">رأس المال</span>
                        <strong className="num-mono text-slate-800 dark:text-slate-200">
                          {Math.round(r.totalRequiredCapital / 1000)}k
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">التعادل</span>
                        <strong className="num-mono text-amber-700 dark:text-amber-400">
                          {fmtPct(r.breakEvenUtilizationPercent)}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">IRR</span>
                        <strong className="num-mono text-emerald-700 dark:text-emerald-400">
                          {r.projectIRR != null ? fmtPct(r.projectIRR) : '—'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onLoadStudy(study.data)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      فتح للتعديل
                    </button>
                    <button
                      type="button"
                      title="نسخ كبديل جديد"
                      onClick={() => onDuplicateStudy(study)}
                      className="inline-flex items-center justify-center min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-sky-600 text-xs transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="حذف النسخة"
                      onClick={() => onDeleteStudy(study.studyId)}
                      className="inline-flex items-center justify-center min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 text-xs transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: Side-by-Side Comparison Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs print-card">
        <div className="bg-[#15253F] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <GitCompareArrows className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-bold text-base">
                مقارنة مباشرة بين بديلين استثماريين (Side-by-Side)
              </h2>
              <p className="text-xs text-slate-300">
                اختر أي دراستين محفوظتين أو قالبين جاهزين لمقارنة الجدوى والربحية والمخاطر في جدول واحد
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold">
            <Trophy className="w-4 h-4 text-amber-300" />
            <span>
              {scoreA > scoreB
                ? `البديل (أ) يتفوق في ${scoreA} مؤشرات مقابل ${scoreB}`
                : scoreB > scoreA
                ? `البديل (ب) يتفوق في ${scoreB} مؤشرات مقابل ${scoreA}`
                : `تعادل في عدد المؤشرات (${scoreA} مقابل ${scoreB})`}
            </span>
          </div>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
          <div>
            <label
              htmlFor="compare-select-a"
              className="block text-xs font-bold text-sky-700 dark:text-sky-400 mb-1.5"
            >
              البديل (أ)
            </label>
            <select
              id="compare-select-a"
              value={optA.key}
              onChange={(e) => setSelectedKeyA(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
            >
              {allOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="compare-select-b"
              className="block text-xs font-bold text-amber-700 dark:text-amber-400 mb-1.5"
            >
              البديل (ب)
            </label>
            <select
              id="compare-select-b"
              value={optB.key}
              onChange={(e) => setSelectedKeyB(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              {allOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-xs">
                <th className="text-right p-3 min-w-[220px]">المؤشر المالي</th>
                <th className="text-left p-3 text-sky-800 dark:text-sky-300">البديل (أ)</th>
                <th className="text-left p-3 text-amber-800 dark:text-amber-300">البديل (ب)</th>
                <th className="text-left p-3">الفرق (أ − ب)</th>
                <th className="text-center p-3">الأفضل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((row, idx) => {
                const canCompare =
                  row.valA != null &&
                  row.valB != null &&
                  Math.abs(row.valA - row.valB) >= 0.001;
                const aWins = canCompare
                  ? row.better === 'higher'
                    ? (row.valA as number) > (row.valB as number)
                    : (row.valA as number) < (row.valB as number)
                  : false;
                const bWins = canCompare && !aWins;
                const diff =
                  row.valA != null && row.valB != null ? row.valA - row.valB : null;

                return (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">
                      {row.label}
                    </td>
                    <td
                      className={`p-3 text-left num-mono font-bold ${
                        aWins
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {row.format(row.valA, curA)}
                    </td>
                    <td
                      className={`p-3 text-left num-mono font-bold ${
                        bWins
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {row.format(row.valB, curB)}
                    </td>
                    <td className="p-3 text-left num-mono text-xs text-slate-500 dark:text-slate-400">
                      {diff != null && row.diffFormat ? row.diffFormat(diff, curA) : '—'}
                    </td>
                    <td className="p-3 text-center text-xs font-bold">
                      {aWins ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300">
                          البديل (أ)
                        </span>
                      ) : bWins ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                          البديل (ب)
                        </span>
                      ) : (
                        <span className="text-slate-400">متساوي</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
