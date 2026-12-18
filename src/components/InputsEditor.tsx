import React from 'react';
import { Plus, Trash2, Building2, Coins, Users, Settings2, Landmark, FileText, ImagePlus, X } from 'lucide-react';
import {
  FeasibilityInputs,
  FeasibilityResults,
  FixedAssetItem,
  ExpenseItem,
  StaffRoleItem,
} from '../engine/financialModel';
import { CURRENCY_OPTIONS } from '../data/templates';
import { fmtNum } from '../utils/formatters';

interface Props {
  inputs: FeasibilityInputs;
  results: FeasibilityResults;
  onChange: (next: FeasibilityInputs) => void;
}

export const InputsEditor: React.FC<Props> = ({ inputs, results, onChange }) => {
  const updateField = <K extends keyof FeasibilityInputs>(key: K, value: FeasibilityInputs[K]) => {
    onChange({ ...inputs, [key]: value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('يرجى اختيار ملف صورة (PNG أو JPG).');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      alert('حجم الصورة كبير — يفضل اختيار شعار أقل من 1.5 ميجابايت.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateField('logoDataUrl', String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Fixed Assets helpers
  const updateFixedAsset = (id: string, patch: Partial<FixedAssetItem>) => {
    updateField(
      'fixedAssets',
      inputs.fixedAssets.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };
  const addFixedAsset = () => {
    updateField('fixedAssets', [
      ...inputs.fixedAssets,
      { id: `fa-${Date.now()}`, name: 'بند أصل ثابت جديد', cost: 15000, usefulLifeYears: 5 },
    ]);
  };
  const removeFixedAsset = (id: string) => {
    updateField(
      'fixedAssets',
      inputs.fixedAssets.filter((item) => item.id !== id)
    );
  };

  // Setup & Deposit helpers
  const updateExpenseList = (
    listKey: 'setupExpenses' | 'refundableDeposits' | 'monthlyOpex',
    id: string,
    patch: Partial<ExpenseItem>
  ) => {
    updateField(
      listKey,
      inputs[listKey].map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };
  const addExpenseItem = (
    listKey: 'setupExpenses' | 'refundableDeposits' | 'monthlyOpex',
    defaultName: string,
    defaultCost: number
  ) => {
    updateField(listKey, [
      ...inputs[listKey],
      { id: `${listKey}-${Date.now()}`, name: defaultName, cost: defaultCost },
    ]);
  };
  const removeExpenseItem = (
    listKey: 'setupExpenses' | 'refundableDeposits' | 'monthlyOpex',
    id: string
  ) => {
    updateField(
      listKey,
      inputs[listKey].filter((item) => item.id !== id)
    );
  };

  // Staff helpers
  const updateStaff = (id: string, patch: Partial<StaffRoleItem>) => {
    updateField(
      'staff',
      inputs.staff.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };
  const addStaff = () => {
    updateField('staff', [
      ...inputs.staff,
      {
        id: `st-${Date.now()}`,
        role: 'وظيفة جديدة',
        qualification: 'مؤهل مناسب',
        count: 1,
        monthlySalaryPerPerson: 8000,
      },
    ]);
  };
  const removeStaff = (id: string) => {
    updateField(
      'staff',
      inputs.staff.filter((item) => item.id !== id)
    );
  };

  const inputCls =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500';

  return (
    <div className="space-y-6">
      {/* 1. Project Info & Unit Economics */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Building2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
            1. بيانات المشروع والطاقة الاستيعابية والتسعير
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              اسم المشروع
            </label>
            <input
              type="text"
              value={inputs.projectName}
              onChange={(e) => updateField('projectName', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              الجهة / المالك
            </label>
            <input
              type="text"
              value={inputs.institutionOrOwner}
              onChange={(e) => updateField('institutionOrOwner', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              الموقع والمقر
            </label>
            <input
              type="text"
              value={inputs.location}
              onChange={(e) => updateField('location', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              العملة المستخدمة
            </label>
            <select
              aria-label="العملة المستخدمة"
              value={inputs.currency}
              onChange={(e) => updateField('currency', e.target.value)}
              className={`${inputCls} cursor-pointer`}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              شعار المشروع (يظهر في الهيدر وغلاف تقرير Word و PDF)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-2 rounded-lg border border-dashed border-sky-400 dark:border-sky-600 bg-sky-50/60 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 text-xs font-bold hover:bg-sky-100/70 transition cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>{inputs.logoDataUrl ? 'تغيير الشعار (PNG / JPG)' : 'رفع شعار المشروع (PNG / JPG)'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {inputs.logoDataUrl && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <img
                    src={inputs.logoDataUrl}
                    alt="شعار المشروع"
                    className="w-8 h-8 object-contain rounded bg-white p-0.5"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    تم إرفاق الشعار
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField('logoDataUrl', undefined)}
                    title="إزالة الشعار"
                    className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              اسم الوحدة (مفرد)
            </label>
            <input
              type="text"
              value={inputs.unitLabelSingular}
              onChange={(e) => updateField('unitLabelSingular', e.target.value)}
              className={inputCls}
            />
          </div>

          {!inputs.useManualMaxCapacity ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  عدد مقدمي الخدمة
                </label>
                <input
                  type="number"
                  min={1}
                  value={inputs.providersCount}
                  onChange={(e) => updateField('providersCount', Number(e.target.value) || 0)}
                  className={`${inputCls} num-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  وحدات اليوم للفرد
                </label>
                <input
                  type="number"
                  min={1}
                  value={inputs.unitsPerProviderPerDay}
                  onChange={(e) =>
                    updateField('unitsPerProviderPerDay', Number(e.target.value) || 0)
                  }
                  className={`${inputCls} num-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  أيام العمل شهرياً
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={inputs.workingDaysPerMonth}
                  onChange={(e) => updateField('workingDaysPerMonth', Number(e.target.value) || 0)}
                  className={`${inputCls} num-mono`}
                />
              </div>
            </>
          ) : (
            <div className="col-span-3">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                الطاقة القصوى الشهرية المباشرة ({inputs.unitLabelPlural})
              </label>
              <input
                type="number"
                min={1}
                value={inputs.manualMaxCapacity}
                onChange={(e) => updateField('manualMaxCapacity', Number(e.target.value) || 1)}
                className={`${inputCls} num-mono`}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              سعر الـ{inputs.unitLabelSingular} ({inputs.currency})
            </label>
            <input
              type="number"
              min={0}
              value={inputs.unitPrice}
              onChange={(e) => updateField('unitPrice', Number(e.target.value) || 0)}
              className={`${inputCls} num-mono font-bold text-emerald-700 dark:text-emerald-400`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              التكلفة المتغيرة ({inputs.currency})
            </label>
            <input
              type="number"
              min={0}
              value={inputs.variableCostPerUnit}
              onChange={(e) => updateField('variableCostPerUnit', Number(e.target.value) || 0)}
              className={`${inputCls} num-mono font-bold text-rose-700 dark:text-rose-400`}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={inputs.useManualMaxCapacity}
              onChange={(e) => updateField('useManualMaxCapacity', e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span>إدخال الطاقة الاستيعابية القصوى يدوياً بدلاً من (الأفراد × وحدات اليوم × الأيام)</span>
          </label>
          <div className="font-semibold text-slate-800 dark:text-slate-200">
            الطاقة القصوى المحسوبة:{' '}
            <span className="num-mono text-sky-700 dark:text-sky-400 font-bold">
              {fmtNum(results.maxCapacityMonthly)}
            </span>{' '}
            {inputs.unitLabelSingular}/شهر | هامش المساهمة:{' '}
            <span className="num-mono text-emerald-700 dark:text-emerald-400 font-bold">
              {fmtNum(results.contributionMarginPerUnit)}
            </span>{' '}
            {inputs.currency}
          </div>
        </div>
      </section>

      {/* 2. CAPEX & Working Capital */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
              2. التكاليف الاستثمارية والأصول الثابتة ورأس المال (جدول 7.1)
            </h2>
          </div>
          <button
            type="button"
            onClick={addFixedAsset}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-bold hover:opacity-90 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إضافة أصل ثابت
          </button>
        </div>

        {/* Fixed Assets Table */}
        <div className="overflow-x-auto mb-6">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-xs">
                <th className="text-right p-2.5 rounded-r-lg">الأصل الثابت (خاضع للإهلاك)</th>
                <th className="text-left p-2.5 w-36">التكلفة ({inputs.currency})</th>
                <th className="text-left p-2.5 w-32">العمر (سنوات)</th>
                <th className="text-left p-2.5 w-32">إهلاك شهري</th>
                <th className="text-center p-2.5 w-14 rounded-l-lg">حذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {inputs.fixedAssets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-400 text-xs">
                    لا توجد أصول ثابتة مضافة — اضغط «إضافة أصل ثابت» لإدراج بند جديد.
                  </td>
                </tr>
              ) : (
                inputs.fixedAssets.map((fa) => {
                  const monthlyDep =
                    fa.usefulLifeYears > 0 ? fa.cost / (fa.usefulLifeYears * 12) : 0;
                  return (
                    <tr key={fa.id}>
                      <td className="p-2">
                        <input
                          type="text"
                          aria-label="اسم الأصل الثابت"
                          value={fa.name}
                          onChange={(e) => updateFixedAsset(fa.id, { name: e.target.value })}
                          className={inputCls}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          aria-label="تكلفة الأصل الثابت"
                          min={0}
                          value={fa.cost}
                          onChange={(e) =>
                            updateFixedAsset(fa.id, { cost: Number(e.target.value) || 0 })
                          }
                          className={`${inputCls} num-mono text-left`}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          aria-label="العمر الإنتاجي بالسنوات"
                          min={1}
                          max={50}
                          value={fa.usefulLifeYears}
                          onChange={(e) =>
                            updateFixedAsset(fa.id, {
                              usefulLifeYears: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className={`${inputCls} num-mono text-left`}
                        />
                      </td>
                      <td className="p-2 text-left num-mono text-slate-600 dark:text-slate-400 font-medium">
                        {fmtNum(monthlyDep)}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          aria-label={`حذف ${fa.name}`}
                          onClick={() => removeFixedAsset(fa.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 dark:bg-slate-800/40 font-bold text-slate-900 dark:text-slate-100">
                <td className="p-2.5">إجمالي الأصول الثابتة والإهلاك الشهري</td>
                <td className="p-2.5 text-left num-mono">{fmtNum(results.totalFixedAssets)}</td>
                <td className="p-2.5"></td>
                <td className="p-2.5 text-left num-mono text-amber-700 dark:text-amber-400">
                  {fmtNum(results.monthlyDepreciation)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Setup Expenses & Refundable Deposits side-by-side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Setup Expenses */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                مصاريف التأسيس (مرة واحدة — بلا إهلاك)
              </h3>
              <button
                type="button"
                onClick={() => addExpenseItem('setupExpenses', 'مصروف تأسيس جديد', 10000)}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> إضافة بند
              </button>
            </div>
            <div className="space-y-2">
              {inputs.setupExpenses.map((se) => (
                <div key={se.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label="اسم مصروف التأسيس"
                    value={se.name}
                    onChange={(e) =>
                      updateExpenseList('setupExpenses', se.id, { name: e.target.value })
                    }
                    className={inputCls}
                  />
                  <input
                    type="number"
                    aria-label="قيمة مصروف التأسيس"
                    min={0}
                    value={se.cost}
                    onChange={(e) =>
                      updateExpenseList('setupExpenses', se.id, {
                        cost: Number(e.target.value) || 0,
                      })
                    }
                    className={`${inputCls} num-mono w-32 text-left`}
                  />
                  <button
                    type="button"
                    aria-label={`حذف ${se.name}`}
                    onClick={() => removeExpenseItem('setupExpenses', se.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div className="pt-2 flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
                <span>إجمالي مصاريف التأسيس</span>
                <span className="num-mono">
                  {fmtNum(results.totalSetupExpenses)} {inputs.currency}
                </span>
              </div>
            </div>
          </div>

          {/* Refundable Deposits + Working Capital */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  التأمينات والمقدمات المستردة
                </h3>
                <button
                  type="button"
                  onClick={() => addExpenseItem('refundableDeposits', 'تأمين مسترد', 20000)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> إضافة بند
                </button>
              </div>
              <div className="space-y-2">
                {inputs.refundableDeposits.map((rd) => (
                  <div key={rd.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label="اسم التأمين المسترد"
                      value={rd.name}
                      onChange={(e) =>
                        updateExpenseList('refundableDeposits', rd.id, { name: e.target.value })
                      }
                      className={inputCls}
                    />
                    <input
                      type="number"
                      aria-label="قيمة التأمين المسترد"
                      min={0}
                      value={rd.cost}
                      onChange={(e) =>
                        updateExpenseList('refundableDeposits', rd.id, {
                          cost: Number(e.target.value) || 0,
                        })
                      }
                      className={`${inputCls} num-mono w-32 text-left`}
                    />
                    <button
                      type="button"
                      aria-label={`حذف ${rd.name}`}
                      onClick={() => removeExpenseItem('refundableDeposits', rd.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  احتياطي التشغيل (رأس المال العامل)
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inputs.autoWorkingCapital}
                    onChange={(e) => updateField('autoWorkingCapital', e.target.checked)}
                    className="rounded border-slate-300 text-sky-600"
                  />
                  حساب تلقائي (شهور × المصروف الشهري)
                </label>
              </div>
              {inputs.autoWorkingCapital ? (
                <div className="flex items-center gap-3">
                  <label className="text-xs text-slate-600 dark:text-slate-400">عدد الشهور:</label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={inputs.workingCapitalMonths}
                    onChange={(e) =>
                      updateField('workingCapitalMonths', Number(e.target.value) || 0)
                    }
                    className={`${inputCls} num-mono w-24 text-left`}
                  />
                  <span className="text-xs font-bold num-mono text-emerald-700 dark:text-emerald-400">
                    = {fmtNum(results.workingCapitalReserve)} {inputs.currency}
                  </span>
                </div>
              ) : (
                <input
                  type="number"
                  min={0}
                  value={inputs.manualWorkingCapital}
                  onChange={(e) =>
                    updateField('manualWorkingCapital', Number(e.target.value) || 0)
                  }
                  className={`${inputCls} num-mono text-left`}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Staff Payroll & Monthly OPEX */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
              3. فريق العمل والرواتب (6.3) والمصروفات الشهرية (7.2)
            </h2>
          </div>
          <button
            type="button"
            onClick={addStaff}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg bg-slate-900 dark:bg-emerald-600 text-white text-xs font-bold hover:opacity-90 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إضافة وظيفة
          </button>
        </div>

        <div className="overflow-x-auto mb-6">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-xs">
                <th className="text-right p-2.5 rounded-r-lg">الوظيفة</th>
                <th className="text-right p-2.5">المؤهل / الخبرة</th>
                <th className="text-left p-2.5 w-24">العدد</th>
                <th className="text-left p-2.5 w-36">راتب الفرد</th>
                <th className="text-left p-2.5 w-32">الإجمالي</th>
                <th className="text-center p-2.5 w-14 rounded-l-lg">حذف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {inputs.staff.map((st) => (
                <tr key={st.id}>
                  <td className="p-2">
                    <input
                      type="text"
                      aria-label="المسمى الوظيفي"
                      value={st.role}
                      onChange={(e) => updateStaff(st.id, { role: e.target.value })}
                      className={inputCls}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      aria-label="المؤهل والخبرة"
                      value={st.qualification}
                      onChange={(e) => updateStaff(st.id, { qualification: e.target.value })}
                      className={inputCls}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      aria-label="العدد"
                      min={0}
                      value={st.count}
                      onChange={(e) => updateStaff(st.id, { count: Number(e.target.value) || 0 })}
                      className={`${inputCls} num-mono text-left`}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      aria-label="راتب الفرد الشهري"
                      min={0}
                      value={st.monthlySalaryPerPerson}
                      onChange={(e) =>
                        updateStaff(st.id, {
                          monthlySalaryPerPerson: Number(e.target.value) || 0,
                        })
                      }
                      className={`${inputCls} num-mono text-left`}
                    />
                  </td>
                  <td className="p-2 text-left num-mono font-semibold text-slate-800 dark:text-slate-200">
                    {fmtNum(st.count * st.monthlySalaryPerPerson)}
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      aria-label={`حذف ${st.role}`}
                      onClick={() => removeStaff(st.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 dark:bg-slate-800/40 font-bold">
                <td className="p-2.5" colSpan={2}>
                  إجمالي الرواتب والأجور الشهرية (شاملة التأمينات)
                </td>
                <td className="p-2.5 text-left num-mono">{results.totalStaffCount} أفراد</td>
                <td></td>
                <td className="p-2.5 text-left num-mono text-emerald-700 dark:text-emerald-400">
                  {fmtNum(results.totalMonthlyPayroll)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Other Monthly OPEX */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              المصروفات التشغيلية الشهرية الأخرى (إيجار، مرافق، تسويق، صيانة...)
            </h3>
            <button
              type="button"
              onClick={() => addExpenseItem('monthlyOpex', 'مصروف تشغيلي جديد', 1500)}
              className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> إضافة مصروف شهري
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {inputs.monthlyOpex.map((op) => (
              <div key={op.id} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="اسم المصروف الشهري"
                  value={op.name}
                  onChange={(e) => updateExpenseList('monthlyOpex', op.id, { name: e.target.value })}
                  className={inputCls}
                />
                <input
                  type="number"
                  aria-label="قيمة المصروف الشهري"
                  min={0}
                  value={op.cost}
                  onChange={(e) =>
                    updateExpenseList('monthlyOpex', op.id, { cost: Number(e.target.value) || 0 })
                  }
                  className={`${inputCls} num-mono w-32 text-left`}
                />
                <button
                  type="button"
                  aria-label={`حذف ${op.name}`}
                  onClick={() => removeExpenseItem('monthlyOpex', op.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Taxes, Scenarios & 5-Year Assumptions */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Settings2 className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
            4. فرضيات الضرائب، السيناريوهات، وتوقعات الـ 5 سنوات
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              نسبة الضريبة (%)
            </label>
            <input
              type="number"
              step="0.5"
              min={0}
              max={60}
              value={inputs.taxRatePercent}
              onChange={(e) => updateField('taxRatePercent', Number(e.target.value) || 0)}
              className={`${inputCls} num-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              وحدات السيناريو المتحفظ
            </label>
            <input
              type="number"
              min={0}
              value={inputs.conservativeUnits}
              onChange={(e) => updateField('conservativeUnits', Number(e.target.value) || 0)}
              className={`${inputCls} num-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              نسبة التشغيل الواقعي (%)
            </label>
            <input
              type="number"
              step="0.5"
              min={1}
              max={100}
              value={Number(inputs.realisticUtilizationPercent.toFixed(2))}
              onChange={(e) =>
                updateField('realisticUtilizationPercent', Number(e.target.value) || 0)
              }
              className={`${inputCls} num-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              نمو الحجم السنوي (%)
            </label>
            <input
              type="number"
              step="1"
              value={inputs.annualVolumeGrowthPercent}
              onChange={(e) =>
                updateField('annualVolumeGrowthPercent', Number(e.target.value) || 0)
              }
              className={`${inputCls} num-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              زيادة السعر السنوية (%)
            </label>
            <input
              type="number"
              step="1"
              value={inputs.annualPriceGrowthPercent}
              onChange={(e) => updateField('annualPriceGrowthPercent', Number(e.target.value) || 0)}
              className={`${inputCls} num-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              تضخم المصروفات (%)
            </label>
            <input
              type="number"
              step="1"
              value={inputs.annualCostInflationPercent}
              onChange={(e) =>
                updateField('annualCostInflationPercent', Number(e.target.value) || 0)
              }
              className={`${inputCls} num-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              معدل الخصم لـ NPV (%)
            </label>
            <input
              type="number"
              step="1"
              min={0}
              max={60}
              value={inputs.discountRatePercent}
              onChange={(e) => updateField('discountRatePercent', Number(e.target.value) || 0)}
              className={`${inputCls} num-mono`}
            />
          </div>
        </div>
      </section>

      {/* 5. Financing & Bank Loan */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Landmark className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
              5. هيكل التمويل والقرض البنكي (اختياري)
            </h2>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={inputs.financing.loanEnabled}
              onChange={(e) =>
                updateField('financing', {
                  ...inputs.financing,
                  loanEnabled: e.target.checked,
                })
              }
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 w-4 h-4"
            />
            <span>إدراج قرض بنكي ضمن هيكل التمويل</span>
          </label>
        </div>

        {inputs.financing.loanEnabled ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  قيمة القرض ({inputs.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  max={results.totalRequiredCapital}
                  value={inputs.financing.loanAmount}
                  onChange={(e) =>
                    updateField('financing', {
                      ...inputs.financing,
                      loanAmount: Number(e.target.value) || 0,
                    })
                  }
                  className={`${inputCls} num-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  معدل الفائدة السنوي المتناقص (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={50}
                  value={inputs.financing.annualInterestRatePercent}
                  onChange={(e) =>
                    updateField('financing', {
                      ...inputs.financing,
                      annualInterestRatePercent: Number(e.target.value) || 0,
                    })
                  }
                  className={`${inputCls} num-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  مدة سداد القرض (سنوات)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={inputs.financing.termYears}
                  onChange={(e) =>
                    updateField('financing', {
                      ...inputs.financing,
                      termYears: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className={`${inputCls} num-mono`}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg p-3 text-amber-900 dark:text-amber-200">
              <span>
                التمويل الذاتي المطلوب:{' '}
                <strong className="num-mono">
                  {fmtNum(results.equityAmount)} {inputs.currency}
                </strong>
              </span>
              <span>|</span>
              <span>
                قيمة القرض:{' '}
                <strong className="num-mono">
                  {fmtNum(results.loanAmount)} {inputs.currency}
                </strong>
              </span>
              <span>|</span>
              <span>
                فائدة السنة الأولى شهرياً:{' '}
                <strong className="num-mono">
                  {fmtNum(results.monthlyInterestYear1)} {inputs.currency}
                </strong>
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            المشروع مموّل ذاتياً بنسبة 100% ({fmtNum(results.totalRequiredCapital)} {inputs.currency}) دون أعباء فوائد أو أقساط. فعّل الخيار أعلاه لإضافة قرض وحساب جدول الأقساط والفوائد وأثر الرفع المالي على الـ Equity IRR.
          </p>
        )}
      </section>

      {/* 6. Academic Report Narrative (for Word Export) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <FileText className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
            6. بيانات ونصوص تقرير Word الأكاديمي (الغلاف، التسويقية، الفنية، والخلاصة)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              إعداد (أسماء الفريق أو الباحث)
            </label>
            <input
              type="text"
              value={inputs.report.preparedBy}
              onChange={(e) =>
                updateField('report', { ...inputs.report, preparedBy: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              تحت إشراف (اسم الدكتور المشرف — اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: د. محمد نصر الهمشري"
              value={inputs.report.supervisor}
              onChange={(e) =>
                updateField('report', { ...inputs.report, supervisor: e.target.value })
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              وصف وفكرة المشروع
            </label>
            <textarea
              rows={3}
              value={inputs.report.projectDescription}
              onChange={(e) =>
                updateField('report', { ...inputs.report, projectDescription: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              ملخص الدراسة التسويقية
            </label>
            <textarea
              rows={3}
              value={inputs.report.marketStudy}
              onChange={(e) =>
                updateField('report', { ...inputs.report, marketStudy: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              ملخص الدراسة الفنية والتشغيلية
            </label>
            <textarea
              rows={3}
              value={inputs.report.technicalStudy}
              onChange={(e) =>
                updateField('report', { ...inputs.report, technicalStudy: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              الخلاصة والتوصية النهائية
            </label>
            <textarea
              rows={3}
              value={inputs.report.conclusion}
              onChange={(e) =>
                updateField('report', { ...inputs.report, conclusion: e.target.value })
              }
              className={inputCls}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
