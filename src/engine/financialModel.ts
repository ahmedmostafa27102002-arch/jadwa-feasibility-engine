export interface FixedAssetItem {
  id: string;
  name: string;
  cost: number;
  usefulLifeYears: number;
}

export interface ExpenseItem {
  id: string;
  name: string;
  cost: number;
}

export interface StaffRoleItem {
  id: string;
  role: string;
  qualification: string;
  count: number;
  monthlySalaryPerPerson: number;
}

export interface FinancingInputs {
  loanEnabled: boolean;
  loanAmount: number;
  annualInterestRatePercent: number;
  termYears: number; // سداد أقساط أصل متساوية سنوياً
}

export interface ReportContent {
  preparedBy: string;
  supervisor: string;
  projectDescription: string;
  marketStudy: string;
  technicalStudy: string;
  conclusion: string;
}

export interface FeasibilityInputs {
  id: string;
  projectName: string;
  institutionOrOwner: string;
  location: string;
  legalForm: string;
  currency: string;
  logoDataUrl?: string;
  unitLabelSingular: string;
  unitLabelPlural: string;

  providersCount: number;
  unitsPerProviderPerDay: number;
  workingDaysPerMonth: number;
  useManualMaxCapacity: boolean;
  manualMaxCapacity: number;
  unitPrice: number;
  variableCostPerUnit: number;
  variableCostNote: string;

  fixedAssets: FixedAssetItem[];
  setupExpenses: ExpenseItem[];
  refundableDeposits: ExpenseItem[];
  workingCapitalMonths: number;
  autoWorkingCapital: boolean;
  manualWorkingCapital: number;

  staff: StaffRoleItem[];
  monthlyOpex: ExpenseItem[];

  taxRatePercent: number;
  realisticUtilizationPercent: number;
  conservativeUnits: number;
  annualVolumeGrowthPercent: number;
  annualPriceGrowthPercent: number;
  annualCostInflationPercent: number;
  discountRatePercent: number;

  financing: FinancingInputs;
  report: ReportContent;
}

export interface ScenarioResult {
  id: string;
  name: string;
  units: number;
  utilizationPercent: number;
  revenue: number;
  variableCosts: number;
  fixedPlusDepreciation: number;
  interest: number;
  ebt: number;
  tax: number;
  netProfitMonthly: number;
  netProfitAnnual: number;
  cashFlowAnnual: number;
  isBaseline?: boolean;
}

export interface LoanScheduleRow {
  year: number;
  openingBalance: number;
  principal: number;
  interest: number;
  payment: number;
  closingBalance: number;
}

export interface YearlyProjection {
  year: number;
  unitsPerMonth: number;
  utilizationPercent: number;
  unitPrice: number;
  annualRevenue: number;
  annualVariableCost: number;
  grossProfit: number;
  annualCashFixedCost: number;
  annualDepreciation: number;
  ebit: number;
  interestExpense: number;
  ebt: number;
  tax: number;
  netProfit: number;
  netCashFlow: number; // صافي الربح + الإهلاك
  principalRepayment: number;
  equityCashFlow: number; // بعد سداد أصل القرض
  projectCashFlow: number; // تدفق المشروع قبل التمويل
  cumulativeCashFlow: number; // متراكم تدفق المشروع
}

export interface BalanceSheetYear {
  year: number; // 0 = الافتتاح
  netFixedAssets: number;
  setupAssets: number;
  deposits: number;
  cash: number;
  totalAssets: number;
  loanBalance: number;
  paidInCapital: number;
  retainedEarnings: number;
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
}

export interface SensitivityCell {
  price: number;
  utilizationPercent: number;
  units: number;
  monthlyNetProfit: number;
  annualROI: number;
}

export interface FeasibilityResults {
  maxCapacityMonthly: number;
  totalFixedAssets: number;
  annualDepreciation: number;
  monthlyDepreciation: number;
  totalSetupExpenses: number;
  totalRefundableDeposits: number;
  preOpeningInvestment: number;
  totalStaffCount: number;
  totalMonthlyPayroll: number;
  totalOtherMonthlyOpex: number;
  monthlyCashOpex: number;
  monthlyFixedPlusDepreciation: number;
  workingCapitalReserve: number;
  totalRequiredCapital: number;

  loanAmount: number;
  equityAmount: number;
  loanSchedule: LoanScheduleRow[];
  monthlyInterestYear1: number;

  contributionMarginPerUnit: number;
  contributionMarginRatio: number;
  breakEvenUnits: number;
  breakEvenRevenue: number;
  breakEvenUtilizationPercent: number;
  marginOfSafetyPercent: number;

  scenarios: ScenarioResult[];
  baselineScenario: ScenarioResult;

  paybackYears: number | null;
  paybackMonths: number | null;
  discountedPaybackYears: number | null;
  annualAccountingROI: number;
  annualCashROI: number;

  fiveYearProjections: YearlyProjection[];
  balanceSheets: BalanceSheetYear[];
  npv5Years: number;
  projectIRR: number | null;
  equityIRR: number | null;

  sensitivityPrices: number[];
  sensitivityUtilizations: number[];
  sensitivityMatrix: SensitivityCell[][];
}

/** معدل العائد الداخلي بطريقة التنصيف — يرجع null لو لا يوجد حل */
export function computeIRR(flows: number[]): number | null {
  const npvAt = (r: number) => flows.reduce((s, cf, t) => s + cf / Math.pow(1 + r, t), 0);
  let lo = -0.99;
  let hi = 10;
  let fLo = npvAt(lo);
  const fHi = npvAt(hi);
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi) || fLo * fHi > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npvAt(mid);
    if (Math.abs(fMid) < 1e-6) return mid * 100;
    if (fLo * fMid < 0) {
      hi = mid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return ((lo + hi) / 2) * 100;
}

export function buildLoanSchedule(financing: FinancingInputs | undefined): LoanScheduleRow[] {
  if (!financing || !financing.loanEnabled) return [];
  const amount = Math.max(0, Number(financing.loanAmount) || 0);
  const term = Math.max(1, Math.round(Number(financing.termYears) || 1));
  const rate = Math.max(0, Number(financing.annualInterestRatePercent) || 0) / 100;
  if (amount <= 0) return [];
  const principalPerYear = amount / term;
  const rows: LoanScheduleRow[] = [];
  let balance = amount;
  for (let y = 1; y <= term; y++) {
    const interest = balance * rate;
    const principal = Math.min(balance, principalPerYear);
    const closing = balance - principal;
    rows.push({
      year: y,
      openingBalance: balance,
      principal,
      interest,
      payment: principal + interest,
      closingBalance: closing,
    });
    balance = closing;
  }
  return rows;
}

export function calculateFeasibility(
  inputs: FeasibilityInputs,
  whatIf?: {
    priceDeltaPercent?: number;
    opexDeltaPercent?: number;
    utilizationOverridePercent?: number | null;
  }
): FeasibilityResults {
  const priceMultiplier = 1 + (whatIf?.priceDeltaPercent ?? 0) / 100;
  const opexMultiplier = 1 + (whatIf?.opexDeltaPercent ?? 0) / 100;

  const effectiveUnitPrice = Math.max(0, inputs.unitPrice * priceMultiplier);
  const effectiveVariableCost = Math.max(0, inputs.variableCostPerUnit);

  const computedMaxCap =
    inputs.providersCount * inputs.unitsPerProviderPerDay * inputs.workingDaysPerMonth;
  const maxCapacityMonthly = Math.max(
    1,
    inputs.useManualMaxCapacity ? inputs.manualMaxCapacity : computedMaxCap
  );

  // CAPEX & Depreciation
  const totalFixedAssets = inputs.fixedAssets.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  const annualDepreciation = inputs.fixedAssets.reduce((sum, item) => {
    const cost = Number(item.cost) || 0;
    const life = Number(item.usefulLifeYears) || 0;
    return sum + (life > 0 ? cost / life : 0);
  }, 0);
  const monthlyDepreciation = annualDepreciation / 12;

  const totalSetupExpenses = inputs.setupExpenses.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  const totalRefundableDeposits = inputs.refundableDeposits.reduce(
    (sum, item) => sum + (Number(item.cost) || 0),
    0
  );
  const preOpeningInvestment = totalFixedAssets + totalSetupExpenses + totalRefundableDeposits;

  // Payroll & Monthly Cash OPEX
  const totalStaffCount = inputs.staff.reduce((sum, s) => sum + (Number(s.count) || 0), 0);
  const rawPayroll = inputs.staff.reduce(
    (sum, s) => sum + (Number(s.count) || 0) * (Number(s.monthlySalaryPerPerson) || 0),
    0
  );
  const rawOtherOpex = inputs.monthlyOpex.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);

  const totalMonthlyPayroll = rawPayroll * opexMultiplier;
  const totalOtherMonthlyOpex = rawOtherOpex * opexMultiplier;
  const monthlyCashOpex = totalMonthlyPayroll + totalOtherMonthlyOpex;
  const monthlyFixedPlusDepreciation = monthlyCashOpex + monthlyDepreciation;

  const workingCapitalReserve = inputs.autoWorkingCapital
    ? monthlyCashOpex * Math.max(0, inputs.workingCapitalMonths)
    : Math.max(0, inputs.manualWorkingCapital);

  const totalRequiredCapital = preOpeningInvestment + workingCapitalReserve;

  // Financing
  const loanSchedule = buildLoanSchedule(inputs.financing);
  const loanAmount = loanSchedule.length > 0 ? loanSchedule[0].openingBalance : 0;
  const equityAmount = totalRequiredCapital - loanAmount;
  const monthlyInterestYear1 = loanSchedule.length > 0 ? loanSchedule[0].interest / 12 : 0;

  // Break-even (يشمل فوائد السنة الأولى إن وجد قرض)
  const contributionMarginPerUnit = effectiveUnitPrice - effectiveVariableCost;
  const contributionMarginRatio =
    effectiveUnitPrice > 0 ? (contributionMarginPerUnit / effectiveUnitPrice) * 100 : 0;

  const monthlyFixedForBE = monthlyFixedPlusDepreciation + monthlyInterestYear1;
  const breakEvenUnits =
    contributionMarginPerUnit > 0 ? Math.ceil(monthlyFixedForBE / contributionMarginPerUnit) : Infinity;

  const breakEvenRevenue = Number.isFinite(breakEvenUnits) ? breakEvenUnits * effectiveUnitPrice : Infinity;

  const breakEvenUtilizationPercent =
    Number.isFinite(breakEvenUnits) && maxCapacityMonthly > 0
      ? (breakEvenUnits / maxCapacityMonthly) * 100
      : Infinity;

  const marginOfSafetyPercent = Number.isFinite(breakEvenUtilizationPercent)
    ? Math.max(0, 100 - breakEvenUtilizationPercent)
    : 0;

  const taxRate = Math.max(0, Math.min(100, inputs.taxRatePercent)) / 100;

  const evaluateUnits = (id: string, name: string, units: number, isBaseline = false): ScenarioResult => {
    const safeUnits = Math.max(0, Math.round(units));
    const utilizationPercent = (safeUnits / maxCapacityMonthly) * 100;
    const revenue = safeUnits * effectiveUnitPrice;
    const variableCosts = safeUnits * effectiveVariableCost;
    const ebt = revenue - variableCosts - monthlyFixedPlusDepreciation - monthlyInterestYear1;
    const tax = ebt > 0 ? ebt * taxRate : 0;
    const netProfitMonthly = ebt - tax;
    const netProfitAnnual = netProfitMonthly * 12;
    const cashFlowAnnual = netProfitAnnual + annualDepreciation;

    return {
      id,
      name,
      units: safeUnits,
      utilizationPercent,
      revenue,
      variableCosts,
      fixedPlusDepreciation: monthlyFixedPlusDepreciation,
      interest: monthlyInterestYear1,
      ebt,
      tax,
      netProfitMonthly,
      netProfitAnnual,
      cashFlowAnnual,
      isBaseline,
    };
  };

  const activeRealisticUtil =
    whatIf?.utilizationOverridePercent != null
      ? whatIf.utilizationOverridePercent
      : inputs.realisticUtilizationPercent;

  const realisticUnits = Math.round((activeRealisticUtil / 100) * maxCapacityMonthly);
  const conservativeUnits = Math.min(maxCapacityMonthly, Math.max(0, inputs.conservativeUnits));

  const conservativeScenario = evaluateUnits('conservative', 'متحفظ', conservativeUnits, false);
  const baselineScenario = evaluateUnits('realistic', 'واقعي (متوسط)', realisticUnits, true);
  const fullCapacityScenario = evaluateUnits('full', 'تشغيل كامل', maxCapacityMonthly, false);

  const scenarios = [conservativeScenario, baselineScenario, fullCapacityScenario];

  // Payback & ROI على رأس المال الكلي باستخدام تدفق المشروع قبل التمويل
  const baselineEbitAnnual =
    (baselineScenario.revenue - baselineScenario.variableCosts - monthlyFixedPlusDepreciation) * 12;
  const baselineProjectCF =
    baselineEbitAnnual - (baselineEbitAnnual > 0 ? baselineEbitAnnual * taxRate : 0) + annualDepreciation;

  const paybackYears =
    baselineProjectCF > 0 && totalRequiredCapital > 0 ? totalRequiredCapital / baselineProjectCF : null;
  const paybackMonths = paybackYears != null ? paybackYears * 12 : null;

  const annualAccountingROI =
    totalRequiredCapital > 0 ? (baselineScenario.netProfitAnnual / totalRequiredCapital) * 100 : 0;
  const annualCashROI =
    totalRequiredCapital > 0 ? (baselineScenario.cashFlowAnnual / totalRequiredCapital) * 100 : 0;

  // 5-Year Projections
  const fiveYearProjections: YearlyProjection[] = [];
  let cumulativeCashFlow = -totalRequiredCapital;
  const volGrowth = inputs.annualVolumeGrowthPercent / 100;
  const priceGrowth = inputs.annualPriceGrowthPercent / 100;
  const costInflation = inputs.annualCostInflationPercent / 100;

  for (let y = 1; y <= 5; y++) {
    const factorIndex = y - 1;
    const projectedUnits = Math.min(
      maxCapacityMonthly,
      Math.round(realisticUnits * Math.pow(1 + volGrowth, factorIndex))
    );
    const yearUnitPrice = effectiveUnitPrice * Math.pow(1 + priceGrowth, factorIndex);
    const yearVarUnitCost = effectiveVariableCost * Math.pow(1 + costInflation, factorIndex);
    const yearAnnualCashFixed = monthlyCashOpex * 12 * Math.pow(1 + costInflation, factorIndex);

    const yearDepreciation = inputs.fixedAssets.reduce((sum, item) => {
      const cost = Number(item.cost) || 0;
      const life = Number(item.usefulLifeYears) || 0;
      return sum + (life >= y && life > 0 ? cost / life : 0);
    }, 0);

    const loanRow = loanSchedule[y - 1];
    const interestExpense = loanRow ? loanRow.interest : 0;
    const principalRepayment = loanRow ? loanRow.principal : 0;

    const annualRevenue = projectedUnits * yearUnitPrice * 12;
    const annualVariableCost = projectedUnits * yearVarUnitCost * 12;
    const grossProfit = annualRevenue - annualVariableCost;
    const ebit = grossProfit - yearAnnualCashFixed - yearDepreciation;
    const ebt = ebit - interestExpense;
    const tax = ebt > 0 ? ebt * taxRate : 0;
    const netProfit = ebt - tax;
    const netCashFlow = netProfit + yearDepreciation;
    const equityCashFlow = netCashFlow - principalRepayment;

    const unleveredTax = ebit > 0 ? ebit * taxRate : 0;
    const projectCashFlow = ebit - unleveredTax + yearDepreciation;
    cumulativeCashFlow += projectCashFlow;

    fiveYearProjections.push({
      year: y,
      unitsPerMonth: projectedUnits,
      utilizationPercent: (projectedUnits / maxCapacityMonthly) * 100,
      unitPrice: yearUnitPrice,
      annualRevenue,
      annualVariableCost,
      grossProfit,
      annualCashFixedCost: yearAnnualCashFixed,
      annualDepreciation: yearDepreciation,
      ebit,
      interestExpense,
      ebt,
      tax,
      netProfit,
      netCashFlow,
      principalRepayment,
      equityCashFlow,
      projectCashFlow,
      cumulativeCashFlow,
    });
  }

  // NPV & IRR (مع استرداد التأمينات ورأس المال العامل في نهاية السنة الخامسة)
  const terminalRecovery = totalRefundableDeposits + workingCapitalReserve;
  const discountRate = Math.max(0, inputs.discountRatePercent) / 100;

  const projectFlows = [
    -totalRequiredCapital,
    ...fiveYearProjections.map((p) => p.projectCashFlow + (p.year === 5 ? terminalRecovery : 0)),
  ];
  const npv5Years = projectFlows.reduce((s, cf, t) => s + cf / Math.pow(1 + discountRate, t), 0);
  const projectIRR = computeIRR(projectFlows);

  const loanBalanceYear5 = loanSchedule.length >= 5 ? loanSchedule[4].closingBalance : 0;
  const equityIRR =
    loanAmount > 0 && equityAmount > 0
      ? computeIRR([
          -equityAmount,
          ...fiveYearProjections.map(
            (p) => p.equityCashFlow + (p.year === 5 ? terminalRecovery - loanBalanceYear5 : 0)
          ),
        ])
      : projectIRR;

  // Discounted payback (بدون القيمة الاستردادية)
  let discountedPaybackYears: number | null = null;
  {
    let cum = -totalRequiredCapital;
    for (const p of fiveYearProjections) {
      const dcf = p.projectCashFlow / Math.pow(1 + discountRate, p.year);
      if (cum + dcf >= 0 && dcf > 0) {
        discountedPaybackYears = p.year - 1 + -cum / dcf;
        break;
      }
      cum += dcf;
    }
  }

  // Balance sheets (الميزانية التقديرية — بدون توزيع أرباح)
  const balanceSheets: BalanceSheetYear[] = [];
  {
    let accumulatedDep = 0;
    let retained = 0;
    let cash = workingCapitalReserve;
    for (let y = 0; y <= 5; y++) {
      if (y > 0) {
        const p = fiveYearProjections[y - 1];
        accumulatedDep += p.annualDepreciation;
        retained += p.netProfit;
        cash += p.equityCashFlow;
      }
      const loanBalance =
        y === 0 ? loanAmount : loanSchedule[y - 1] ? loanSchedule[y - 1].closingBalance : 0;
      const netFixedAssets = Math.max(0, totalFixedAssets - accumulatedDep);
      const totalAssets = netFixedAssets + totalSetupExpenses + totalRefundableDeposits + cash;
      const totalEquity = equityAmount + retained;
      balanceSheets.push({
        year: y,
        netFixedAssets,
        setupAssets: totalSetupExpenses,
        deposits: totalRefundableDeposits,
        cash,
        totalAssets,
        loanBalance,
        paidInCapital: equityAmount,
        retainedEarnings: retained,
        totalEquity,
        totalLiabilitiesAndEquity: loanBalance + totalEquity,
      });
    }
  }

  // Sensitivity Matrix
  const priceMultipliers = [0.8, 0.9, 1.0, 1.1, 1.2];
  const sensitivityPrices = priceMultipliers.map((m) => Math.round(effectiveUnitPrice * m));
  const sensitivityUtilizations = [25, 32, 40, 60, 80];

  const sensitivityMatrix: SensitivityCell[][] = sensitivityPrices.map((p) =>
    sensitivityUtilizations.map((u) => {
      const units = Math.round((u / 100) * maxCapacityMonthly);
      const rev = units * p;
      const vc = units * effectiveVariableCost;
      const ebt = rev - vc - monthlyFixedPlusDepreciation - monthlyInterestYear1;
      const tax = ebt > 0 ? ebt * taxRate : 0;
      const monthlyNetProfit = ebt - tax;
      const annualROI =
        totalRequiredCapital > 0 ? ((monthlyNetProfit * 12) / totalRequiredCapital) * 100 : 0;
      return { price: p, utilizationPercent: u, units, monthlyNetProfit, annualROI };
    })
  );

  return {
    maxCapacityMonthly,
    totalFixedAssets,
    annualDepreciation,
    monthlyDepreciation,
    totalSetupExpenses,
    totalRefundableDeposits,
    preOpeningInvestment,
    totalStaffCount,
    totalMonthlyPayroll,
    totalOtherMonthlyOpex,
    monthlyCashOpex,
    monthlyFixedPlusDepreciation,
    workingCapitalReserve,
    totalRequiredCapital,
    loanAmount,
    equityAmount,
    loanSchedule,
    monthlyInterestYear1,
    contributionMarginPerUnit,
    contributionMarginRatio,
    breakEvenUnits,
    breakEvenRevenue,
    breakEvenUtilizationPercent,
    marginOfSafetyPercent,
    scenarios,
    baselineScenario,
    paybackYears,
    paybackMonths,
    discountedPaybackYears,
    annualAccountingROI,
    annualCashROI,
    fiveYearProjections,
    balanceSheets,
    npv5Years,
    projectIRR,
    equityIRR,
    sensitivityPrices,
    sensitivityUtilizations,
    sensitivityMatrix,
  };
}
