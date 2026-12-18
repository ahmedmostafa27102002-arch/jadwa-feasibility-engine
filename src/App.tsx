import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calculator,
  Download,
  FileSpreadsheet,
  FileText,
  GitCompareArrows,
  Landmark,
  Moon,
  Printer,
  RotateCcw,
  Sliders,
  Sun,
  Table2,
  TrendingUp,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { calculateFeasibility, FeasibilityInputs } from './engine/financialModel';
import {
  CURRENCY_OPTIONS,
  normalizeInputs,
  PRESET_TEMPLATES,
  ZAGAZIG_CENTER_TEMPLATE,
} from './data/templates';
import { fmtNum, fmtPct } from './utils/formatters';
import { exportFeasibilityToExcel } from './utils/excelExport';
import { exportFeasibilityToWord } from './utils/wordExport';
import {
  createSavedStudySnapshot,
  loadSavedStudies,
  persistSavedStudies,
  SavedStudy,
} from './utils/studiesStore';
import { ChartsPanel } from './components/ChartsPanel';
import { InputsEditor } from './components/InputsEditor';
import { ResultsTables } from './components/ResultsTables';
import { FinancialStatements } from './components/FinancialStatements';
import { CompareStudies } from './components/CompareStudies';

type ActiveTab = 'overview' | 'inputs' | 'scenarios' | 'statements' | 'projections' | 'compare';

const STORAGE_KEY = 'feasibility_engine_active_study_v1';

export const App: React.FC = () => {
  const [inputs, setInputs] = useState<FeasibilityInputs>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeInputs(JSON.parse(saved) as Partial<FeasibilityInputs>);
    } catch {
      // fallback to default template
    }
    return ZAGAZIG_CENTER_TEMPLATE;
  });

  const [exportingWord, setExportingWord] = useState<boolean>(false);
  const [savedStudies, setSavedStudies] = useState<SavedStudy[]>(() => loadSavedStudies());
  const [quickSavedBanner, setQuickSavedBanner] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [showSimulator, setShowSimulator] = useState<boolean>(true);

  // What-If Live Simulator state
  const [priceDelta, setPriceDelta] = useState<number>(0);
  const [opexDelta, setOpexDelta] = useState<number>(0);
  const [utilOverride, setUtilOverride] = useState<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));
    } catch {
      // ignore storage quota errors
    }
  }, [inputs]);

  useEffect(() => {
    persistSavedStudies(savedStudies);
  }, [savedStudies]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const results = useMemo(
    () =>
      calculateFeasibility(inputs, {
        priceDeltaPercent: priceDelta,
        opexDeltaPercent: opexDelta,
        utilizationOverridePercent: utilOverride,
      }),
    [inputs, priceDelta, opexDelta, utilOverride]
  );

  const isSimulatorModified = priceDelta !== 0 || opexDelta !== 0 || utilOverride !== null;

  const resetSimulator = () => {
    setPriceDelta(0);
    setOpexDelta(0);
    setUtilOverride(null);
  };

  const handleSelectTemplate = (templateId: string) => {
    const found = PRESET_TEMPLATES.find((t) => t.data.id === templateId);
    if (found) {
      // Deep clone so edits never mutate preset constants
      setInputs(JSON.parse(JSON.stringify(found.data)) as FeasibilityInputs);
      resetSimulator();
    }
  };

  const handleSaveCurrentAs = (label: string) => {
    const snap = createSavedStudySnapshot(label, inputs);
    setSavedStudies((prev) => [snap, ...prev]);
  };

  const handleQuickSave = () => {
    const suffix = inputs.financing.loanEnabled ? 'بقرض' : 'تمويل ذاتي';
    handleSaveCurrentAs(`${inputs.projectName} — ${suffix} (${savedStudies.length + 1})`);
    setQuickSavedBanner(true);
    setTimeout(() => setQuickSavedBanner(false), 2000);
  };

  const handleLoadSavedStudy = (data: FeasibilityInputs) => {
    setInputs(normalizeInputs(JSON.parse(JSON.stringify(data)) as Partial<FeasibilityInputs>));
    resetSimulator();
    setActiveTab('overview');
  };

  const handleDuplicateStudy = (study: SavedStudy) => {
    const clone = createSavedStudySnapshot(`${study.label} (نسخة)`, study.data);
    setSavedStudies((prev) => [clone, ...prev]);
  };

  const handleDeleteStudy = (studyId: string) => {
    setSavedStudies((prev) => prev.filter((s) => s.studyId !== studyId));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(inputs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inputs.projectName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<FeasibilityInputs>;
        if (parsed && parsed.projectName && Array.isArray(parsed.fixedAssets)) {
          setInputs(normalizeInputs(parsed));
          resetSimulator();
        }
      } catch {
        alert('تعذر قراءة ملف الدراسة — تأكد من اختيار ملف JSON صالح.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const cur = inputs.currency;
  const isViable =
    results.baselineScenario.netProfitMonthly > 0 &&
    Number.isFinite(results.breakEvenUtilizationPercent) &&
    results.breakEvenUtilizationPercent < 70;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-14">
      {/* Executive Navy Header */}
      <header className="bg-[#13233A] text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              {inputs.logoDataUrl ? (
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/40 p-1 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <img
                    src={inputs.logoDataUrl}
                    alt="شعار المشروع"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Calculator className="w-6 h-6 text-amber-400" />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/25">
                    مُحرّك الجداول المالية لدراسات الجدوى
                  </span>
                  <span className="text-xs text-slate-300">{inputs.legalForm}</span>
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight mt-1">
                  {inputs.projectName}
                </h1>
                <p className="text-xs text-slate-300 mt-0.5">
                  {inputs.institutionOrOwner} — {inputs.location}
                </p>
              </div>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-2 no-print">
              <select
                aria-label="اختيار نموذج الدراسة"
                value={
                  PRESET_TEMPLATES.some((t) => t.data.id === inputs.id) ? inputs.id : 'custom'
                }
                onChange={(e) => handleSelectTemplate(e.target.value)}
                className="min-h-[40px] rounded-lg bg-slate-800/90 border border-slate-700 text-white text-xs font-semibold px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                {PRESET_TEMPLATES.map((tpl) => (
                  <option key={tpl.data.id} value={tpl.data.id}>
                    قالب: {tpl.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="اختيار العملة"
                value={inputs.currency}
                onChange={(e) => setInputs((prev) => ({ ...prev, currency: e.target.value }))}
                className="min-h-[40px] rounded-lg bg-slate-800/90 border border-slate-700 text-amber-300 text-xs font-bold px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleQuickSave}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold transition cursor-pointer"
              >
                {quickSavedBanner ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>تم الحفظ</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-4 h-4 text-amber-300" />
                    <span>حفظ نسخة</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={exportingWord}
                onClick={async () => {
                  try {
                    setExportingWord(true);
                    await exportFeasibilityToWord(inputs, results);
                  } finally {
                    setExportingWord(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>{exportingWord ? 'جاري التجهيز...' : 'تصدير Word'}</span>
              </button>

              <button
                type="button"
                onClick={() => exportFeasibilityToExcel(inputs, results)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>تصدير Excel</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('overview');
                  setTimeout(() => window.print(), 120);
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة / PDF</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                title="حفظ ملف الدراسة JSON"
                className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>

              <label
                title="استيراد ملف دراسة JSON"
                className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                aria-label="تبديل الوضع الليلي والنهاري"
                onClick={() => setDarkMode((d) => !d)}
                className="inline-flex items-center justify-center min-h-[40px] w-10 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Top 4 Executive KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-break-inside-avoid">
          {/* Total Capital */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>إجمالي رأس المال المطلوب</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                شامل الاحتياطي
              </span>
            </div>
            <div className="mt-2 text-2xl font-extrabold num-mono text-slate-900 dark:text-white">
              {fmtNum(results.totalRequiredCapital)}{' '}
              <span className="text-sm font-bold text-slate-500">{cur}</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              قبل الافتتاح: <span className="num-mono font-semibold">{fmtNum(results.preOpeningInvestment)}</span> + احتياطي:{' '}
              <span className="num-mono font-semibold">{fmtNum(results.workingCapitalReserve)}</span>
            </p>
          </div>

          {/* Break-Even */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>نقطة التعادل الشهرية</span>
              <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold">
                {fmtPct(results.breakEvenUtilizationPercent)} من الطاقة
              </span>
            </div>
            <div className="mt-2 text-2xl font-extrabold num-mono text-amber-600 dark:text-amber-400">
              {fmtNum(results.breakEvenUnits)}{' '}
              <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {inputs.unitLabelSingular}/شهر
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              من أصل <span className="num-mono font-semibold">{fmtNum(results.maxCapacityMonthly)}</span> | هامش أمان تشغيلي:{' '}
              <span className="num-mono font-bold text-emerald-600 dark:text-emerald-400">
                {fmtPct(results.marginOfSafetyPercent)}
              </span>
            </p>
          </div>

          {/* Realistic Net Profit */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>صافي الربح بعد الضريبة (واقعي)</span>
              <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold">
                تشغيل {fmtPct(results.baselineScenario.utilizationPercent, 0)}
              </span>
            </div>
            <div
              className={`mt-2 text-2xl font-extrabold num-mono ${
                results.baselineScenario.netProfitMonthly >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {fmtNum(results.baselineScenario.netProfitMonthly)}{' '}
              <span className="text-sm font-bold text-slate-500">{cur}/شهر</span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              سنوياً: <span className="num-mono font-semibold">{fmtNum(results.baselineScenario.netProfitAnnual)}</span> | تدفق نقدي:{' '}
              <span className="num-mono font-semibold">{fmtNum(results.baselineScenario.cashFlowAnnual)}</span>
            </p>
          </div>

          {/* Payback & ROI */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs print-card">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>فترة الاسترداد والعائد السنوي</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold ${
                  isViable
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                }`}
              >
                {isViable ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> مجدٍ اقتصادياً
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" /> يحتاج مراجعة
                  </>
                )}
              </span>
            </div>
            <div className="mt-2 text-2xl font-extrabold num-mono text-slate-900 dark:text-white">
              {results.paybackYears != null ? `${fmtNum(results.paybackYears, 2)} سنة` : '—'}
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mr-2">
                ({fmtPct(results.annualAccountingROI)} ROI)
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {results.paybackMonths != null
                ? `يسترد رأس ماله خلال ${fmtNum(results.paybackMonths, 1)} شهراً تقريباً`
                : 'التدفق النقدي الحالي لا يغطي استرداد رأس المال'}
            </p>
          </div>
        </section>

        {/* Live What-If Defense Simulator (Hidden in Print) */}
        <section className="bg-white dark:bg-slate-900 border border-sky-200/80 dark:border-sky-900/60 rounded-xl p-4 shadow-xs no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowSimulator((s) => !s)}
              className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-slate-100 cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>محاكي المناقشة الفوري (What-If Simulator)</span>
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                — اختبر تأثير تغيّر الأسعار أو المصروفات أو نسبة التشغيل لحظياً بدون مسح أرقامك الأصلية
              </span>
            </button>
            <div className="flex items-center gap-2">
              {isSimulatorModified && (
                <button
                  type="button"
                  onClick={resetSimulator}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-bold hover:opacity-90 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  إلغاء المحاكاة والرجوع للأرقام الأساسية
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSimulator((s) => !s)}
                className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                {showSimulator ? 'إخفاء' : 'إظهار'}
              </button>
            </div>
          </div>

          {showSimulator && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <label htmlFor="sim-price" className="text-slate-700 dark:text-slate-300">
                    تغيير سعر الـ{inputs.unitLabelSingular}
                  </label>
                  <span className="num-mono text-sky-700 dark:text-sky-400">
                    {priceDelta > 0 ? `+${priceDelta}%` : `${priceDelta}%`} (
                    {fmtNum(Math.round(inputs.unitPrice * (1 + priceDelta / 100)))} {cur})
                  </span>
                </div>
                <input
                  id="sim-price"
                  type="range"
                  min={-35}
                  max={40}
                  step={5}
                  value={priceDelta}
                  onChange={(e) => setPriceDelta(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <label htmlFor="sim-opex" className="text-slate-700 dark:text-slate-300">
                    تغيير الرواتب والمصروفات الشهرية
                  </label>
                  <span className="num-mono text-amber-700 dark:text-amber-400">
                    {opexDelta > 0 ? `+${opexDelta}%` : `${opexDelta}%`} (
                    {fmtNum(results.monthlyCashOpex)} {cur})
                  </span>
                </div>
                <input
                  id="sim-opex"
                  type="range"
                  min={-25}
                  max={50}
                  step={5}
                  value={opexDelta}
                  onChange={(e) => setOpexDelta(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <label htmlFor="sim-util" className="text-slate-700 dark:text-slate-300">
                    نسبة التشغيل الواقعي
                  </label>
                  <span className="num-mono text-emerald-700 dark:text-emerald-400">
                    {fmtPct(results.baselineScenario.utilizationPercent, 0)} (
                    {fmtNum(results.baselineScenario.units)} {inputs.unitLabelSingular})
                  </span>
                </div>
                <input
                  id="sim-util"
                  type="range"
                  min={15}
                  max={100}
                  step={1}
                  value={Math.round(
                    utilOverride ?? inputs.realisticUtilizationPercent
                  )}
                  onChange={(e) => setUtilOverride(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>
          )}
        </section>

        {/* Navigation Tabs */}
        <nav
          aria-label="أقسام الأداة"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3 no-print"
        >
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {
                  id: 'overview',
                  label: 'التقرير المالي المتكامل (للعرض والطباعة)',
                  icon: Sparkles,
                },
                {
                  id: 'inputs',
                  label: 'تعديل الأرقام والبنود',
                  icon: Table2,
                },
                {
                  id: 'scenarios',
                  label: 'السيناريوهات ونقطة التعادل',
                  icon: Calculator,
                },
                {
                  id: 'statements',
                  label: 'القوائم المالية والتمويل (IRR / الميزانية)',
                  icon: Landmark,
                },
                {
                  id: 'projections',
                  label: 'توقعات 5 سنوات وتحليل الحساسية',
                  icon: TrendingUp,
                },
                {
                  id: 'compare',
                  label: `دراساتي والمقارنة (${savedStudies.length})`,
                  icon: GitCompareArrows,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#13233A] dark:bg-sky-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleSelectTemplate(inputs.id)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            إعادة ضبط القالب الحالي
          </button>
        </nav>

        {/* Tab Views */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Auto-generated Executive Decision Banner */}
            <div className="bg-[#15253F] text-white rounded-xl p-5 shadow-xs print-card print-break-inside-avoid">
              <h2 className="font-extrabold text-sm sm:text-base text-amber-300 mb-1.5">
                الخلاصة والقرار الاستثماري الآلي
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-100">
                يحتاج مشروع <strong>«{inputs.projectName}»</strong> إلى رأس مال إجمالي قدره{' '}
                <strong className="num-mono text-amber-300">
                  {fmtNum(results.totalRequiredCapital)} {cur}
                </strong>{' '}
                (شاملاً احتياطي تشغيل لمدة {inputs.workingCapitalMonths} شهور). يحقق المشروع نقطة
                التعادل عند{' '}
                <strong className="num-mono text-amber-300">
                  {fmtNum(results.breakEvenUnits)} {inputs.unitLabelSingular} شهرياً
                </strong>{' '}
                أي ما يعادل{' '}
                <strong className="num-mono text-emerald-300">
                  {fmtPct(results.breakEvenUtilizationPercent)}
                </strong>{' '}
                فقط من طاقته الاستيعابية القصوى ({fmtNum(results.maxCapacityMonthly)}{' '}
                {inputs.unitLabelSingular}). وعند مستوى التشغيل الواقعي (
                {fmtPct(results.baselineScenario.utilizationPercent, 0)} ={' '}
                {fmtNum(results.baselineScenario.units)} {inputs.unitLabelSingular}/شهر)، يحقق صافي
                ربح شهري بعد الضريبة ({inputs.taxRatePercent}%) قدره{' '}
                <strong className="num-mono text-emerald-300">
                  {fmtNum(results.baselineScenario.netProfitMonthly)} {cur}
                </strong>{' '}
                {results.paybackYears != null && (
                  <>
                    ويسترد رأس ماله خلال{' '}
                    <strong className="num-mono text-amber-300">
                      {fmtNum(results.paybackYears, 2)} سنة
                    </strong>{' '}
                    (حوالي {fmtNum(results.paybackMonths ?? 0, 1)} شهراً) بمعدل عائد سنوي{' '}
                    <strong className="num-mono text-emerald-300">
                      {fmtPct(results.annualAccountingROI)}
                    </strong>
                    .
                  </>
                )}
              </p>
            </div>

            <ChartsPanel inputs={inputs} results={results} />
            <ResultsTables inputs={inputs} results={results} sectionFilter="all" />
            <FinancialStatements inputs={inputs} results={results} />
          </div>
        )}

        {activeTab === 'inputs' && (
          <InputsEditor inputs={inputs} results={results} onChange={setInputs} />
        )}

        {activeTab === 'scenarios' && (
          <div className="space-y-6">
            <ChartsPanel inputs={inputs} results={results} />
            <ResultsTables inputs={inputs} results={results} sectionFilter="scenarios" />
          </div>
        )}

        {activeTab === 'statements' && (
          <FinancialStatements inputs={inputs} results={results} />
        )}

        {activeTab === 'projections' && (
          <ResultsTables inputs={inputs} results={results} sectionFilter="projections" />
        )}

        {activeTab === 'compare' && (
          <CompareStudies
            currentInputs={inputs}
            savedStudies={savedStudies}
            onSaveCurrentAs={handleSaveCurrentAs}
            onLoadStudy={handleLoadSavedStudy}
            onDuplicateStudy={handleDuplicateStudy}
            onDeleteStudy={handleDeleteStudy}
          />
        )}
      </main>
    </div>
  );
};

export default App;
