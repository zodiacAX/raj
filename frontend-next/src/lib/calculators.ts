export function formatInr(amount: number, maximumFractionDigits = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits,
  }).format(safe);
}

export interface EmiCalculationResult {
  emi: number;
  principal: number;
  totalInterest: number;
  totalPayment: number;
  months: number;
  principalPercent: number;
  interestPercent: number;
  interestSaved: number;
  monthsReduced: number;
}

export function calculateEmi(params: {
  principal: number;
  annualRate: number;
  tenureYears: number;
  extraMonthly?: number;
  lumpSum?: number;
}): EmiCalculationResult {
  const principal = Math.max(0, params.principal);
  const months = Math.max(1, Math.round(params.tenureYears * 12));
  const monthlyRate = Math.max(0, params.annualRate) / 1200;

  const emi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);

  const baselineTotal = emi * months;
  const baselineInterest = Math.max(0, baselineTotal - principal);

  // Prepayment simulation (month-by-month reducing balance)
  const extraMonthly = Math.max(0, params.extraMonthly ?? 0);
  const lumpSum = Math.max(0, params.lumpSum ?? 0);

  let interestSaved = 0;
  let monthsReduced = 0;

  if (extraMonthly > 0 || lumpSum > 0) {
    let balance = Math.max(0, principal - lumpSum);
    let actualInterest = 0;
    let actualMonths = 0;
    while (balance > 0.01 && actualMonths < months) {
      const interestForMonth = balance * monthlyRate;
      const payment = Math.min(balance + interestForMonth, emi + extraMonthly);
      const principalPaid = payment - interestForMonth;
      actualInterest += interestForMonth;
      balance = Math.max(0, balance - principalPaid);
      actualMonths += 1;
      if (principalPaid <= 0) break;
    }
    interestSaved = Math.max(0, baselineInterest - actualInterest);
    monthsReduced = Math.max(0, months - actualMonths);
  }

  const totalPayment = principal + baselineInterest;
  const principalPercent = totalPayment > 0 ? (principal / totalPayment) * 100 : 50;
  const interestPercent = 100 - principalPercent;

  return {
    emi,
    principal,
    totalInterest: baselineInterest,
    totalPayment,
    months,
    principalPercent,
    interestPercent,
    interestSaved,
    monthsReduced,
  };
}

export interface GstCalculationResult {
  taxableValue: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalValue: number;
}

export function calculateGst(params: {
  amount: number;
  ratePercent: number;
  mode: 'exclusive' | 'inclusive';
  supplyType: 'intra' | 'inter';
}): GstCalculationResult {
  const amount = Math.max(0, params.amount);
  const rate = Math.max(0, params.ratePercent);

  const taxableValue = params.mode === 'inclusive' ? amount / (1 + rate / 100) : amount;
  const gstAmount = params.mode === 'inclusive' ? amount - taxableValue : amount * (rate / 100);
  const totalValue = taxableValue + gstAmount;

  return {
    taxableValue,
    gstAmount,
    cgst: params.supplyType === 'intra' ? gstAmount / 2 : 0,
    sgst: params.supplyType === 'intra' ? gstAmount / 2 : 0,
    igst: params.supplyType === 'inter' ? gstAmount : 0,
    totalValue,
  };
}

export interface HealthScoreResult {
  score: number;
  grade: 'Strong' | 'Healthy' | 'Needs Attention' | 'At Risk';
  surplus: number;
  emiRatio: number;
  savingRate: number;
  emergencyCoverMonths: number;
  breakdown: {
    emiBurden: number;
    savingsRate: number;
    emergencyFund: number;
    expenseControl: number;
  };
  tips: string[];
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function calculateFinancialHealth(params: {
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlyEmi: number;
  liquidSavings: number;
}): HealthScoreResult {
  const income = Math.max(1, params.monthlyIncome);
  const expenses = Math.max(0, params.monthlyExpenses);
  const emi = Math.max(0, params.monthlyEmi);
  const savings = Math.max(0, params.liquidSavings);

  const surplus = income - expenses - emi;
  const emiRatio = emi / income;
  const savingRate = surplus / income;
  const monthlyOutgo = expenses + emi;
  const emergencyCoverMonths = monthlyOutgo > 0 ? savings / monthlyOutgo : savings > 0 ? 12 : 0;
  const expenseRatio = expenses / income;

  const emiBurden = Math.round(25 * (1 - clamp((emiRatio - 0.2) / 0.5, 0, 1)));
  const savingsRatePts = Math.round(25 * clamp(savingRate / 0.2, 0, 1));
  const emergencyFund = Math.round(25 * clamp(emergencyCoverMonths / 6, 0, 1));
  const expenseControl = Math.round(25 * (1 - clamp((expenseRatio - 0.5) / 0.4, 0, 1)));

  const score = clamp(emiBurden + savingsRatePts + emergencyFund + expenseControl, 0, 100);
  const grade =
    score >= 80
      ? 'Strong'
      : score >= 65
        ? 'Healthy'
        : score >= 45
          ? 'Needs Attention'
          : 'At Risk';

  const tips: string[] = [];
  if (emiRatio > 0.4) {
    tips.push('EMIs use over 40% of take-home income. Review obligations before adding new debt.');
  } else if (emiRatio > 0.3) {
    tips.push('Keep an eye on EMI ratio and direct surplus increments toward debt reduction.');
  }
  if (surplus <= 0) {
    tips.push('Monthly outgo meets or exceeds income. Review discretionary expenses first.');
  } else if (savingRate < 0.15) {
    tips.push('Build toward saving 15–20% of monthly income consistently.');
  }
  if (emergencyCoverMonths < 3) {
    tips.push('Liquid savings cover under 3 months of outgo. Target a 3–6 month emergency reserve.');
  } else if (emergencyCoverMonths < 6) {
    tips.push('Strengthen your accessible emergency reserve toward 6 months of outgo.');
  }
  if (!tips.length) {
    tips.push('Cash-flow indicators look balanced. Review obligations and tax planning periodically.');
  }

  return {
    score,
    grade,
    surplus,
    emiRatio: emiRatio * 100,
    savingRate: savingRate * 100,
    emergencyCoverMonths,
    breakdown: {
      emiBurden,
      savingsRate: savingsRatePts,
      emergencyFund,
      expenseControl,
    },
    tips,
  };
}

export interface AmortizationYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export function calculateAmortizationSchedule(params: {
  principal: number;
  annualRate: number;
  tenureYears: number;
  extraMonthly?: number;
  lumpSum?: number;
}): AmortizationYearRow[] {
  const principal = Math.max(0, params.principal);
  const months = Math.max(1, Math.round(params.tenureYears * 12));
  const monthlyRate = Math.max(0, params.annualRate) / 1200;
  const extraMonthly = Math.max(0, params.extraMonthly ?? 0);
  const lumpSum = Math.max(0, params.lumpSum ?? 0);

  const emi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);

  let balance = Math.max(0, principal - lumpSum);
  const rows: AmortizationYearRow[] = [];
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= months && balance > 0.01; m += 1) {
    const interestForMonth = balance * monthlyRate;
    const payment = Math.min(balance + interestForMonth, emi + extraMonthly);
    const principalPaid = Math.max(0, payment - interestForMonth);
    yearPrincipal += principalPaid;
    yearInterest += interestForMonth;
    balance = Math.max(0, balance - principalPaid);

    if (m % 12 === 0 || m === months || balance <= 0.01) {
      rows.push({
        year: Math.ceil(m / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        endingBalance: balance,
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  return rows;
}

export interface ResilienceScenario {
  label: 'Normal' | 'Moderate' | 'Severe';
  income: number;
  totalEmi: number;
  surplus: number;
  emiRatio: number;
}

export interface ResilienceAnalysisResult {
  proposedEmi: number;
  totalEmis: number;
  emiToIncomeRatio: number;
  monthlySurplus: number;
  comfortBand: 'Comfortable' | 'Moderate' | 'Stretched';
  stressedEmi: number;
  stressedIncome: number;
  stressedExpenses: number;
  stressedTotalEmis: number;
  stressedSurplus: number;
  emergencyRunwayMonths: number;
  scenarios: ResilienceScenario[];
  maxAffordableEmi: number;
  estimatedMaxLoan: number;
  targetEmergencyFund: number;
  emergencyShortfall: number;
  emergencyCoveragePercent: number;
  monthsToEmergencyTarget: number | null;
}

export function calculateMaxLoanFromEmi(params: {
  monthlyEmiCapacity: number;
  annualRate: number;
  tenureYears: number;
}): number {
  const emiCap = Math.max(0, params.monthlyEmiCapacity);
  const months = Math.max(1, Math.round(params.tenureYears * 12));
  const r = Math.max(0, params.annualRate) / 1200;

  if (emiCap <= 0) return 0;
  if (r === 0) return emiCap * months;

  const factor = Math.pow(1 + r, months);
  return (emiCap * (factor - 1)) / (r * factor);
}

export function calculateResilienceAnalysis(params: {
  principal: number;
  annualRate: number;
  tenureYears: number;
  monthlyIncome: number;
  essentialExpenses: number;
  existingEmis: number;
  emergencySavings: number;
  incomeDropPct: number;
  rateHikePct: number;
  expenseHikePct: number;
  affordBenchmarkPct: number;
  emergencyTargetMonths: number;
  monthlyEmergencyContribution: number;
}): ResilienceAnalysisResult {
  const income = Math.max(1, params.monthlyIncome);
  const expenses = Math.max(0, params.essentialExpenses);
  const existingEmis = Math.max(0, params.existingEmis);
  const savings = Math.max(0, params.emergencySavings);

  const baseLoan = calculateEmi({
    principal: params.principal,
    annualRate: params.annualRate,
    tenureYears: params.tenureYears,
  });
  const proposedEmi = baseLoan.emi;
  const totalEmis = existingEmis + proposedEmi;
  const emiToIncomeRatio = (totalEmis / income) * 100;
  const monthlySurplus = income - expenses - totalEmis;

  const comfortBand =
    emiToIncomeRatio <= 35 && monthlySurplus >= 0
      ? 'Comfortable'
      : emiToIncomeRatio <= 50 && monthlySurplus >= 0
        ? 'Moderate'
        : 'Stretched';

  const stressedLoan = calculateEmi({
    principal: params.principal,
    annualRate: params.annualRate + Math.max(0, params.rateHikePct),
    tenureYears: params.tenureYears,
  });
  const stressedIncome = income * (1 - clamp(params.incomeDropPct, 0, 90) / 100);
  const stressedExpenses = expenses * (1 + clamp(params.expenseHikePct, 0, 100) / 100);
  const stressedTotalEmis = existingEmis + stressedLoan.emi;
  const stressedSurplus = stressedIncome - stressedExpenses - stressedTotalEmis;

  const monthlyOutgo = expenses + totalEmis;
  const emergencyRunwayMonths = monthlyOutgo > 0 ? savings / monthlyOutgo : 0;

  const moderateLoan = calculateEmi({
    principal: params.principal,
    annualRate: params.annualRate + 1,
    tenureYears: params.tenureYears,
  });
  const severeLoan = calculateEmi({
    principal: params.principal,
    annualRate: params.annualRate + 2.5,
    tenureYears: params.tenureYears,
  });

  const makeScenario = (
    label: 'Normal' | 'Moderate' | 'Severe',
    scIncome: number,
    scExpenses: number,
    scEmis: number
  ): ResilienceScenario => ({
    label,
    income: scIncome,
    totalEmi: scEmis,
    surplus: scIncome - scExpenses - scEmis,
    emiRatio: scIncome > 0 ? (scEmis / scIncome) * 100 : 0,
  });

  const scenarios: ResilienceScenario[] = [
    makeScenario('Normal', income, expenses, totalEmis),
    makeScenario('Moderate', income * 0.9, expenses * 1.05, existingEmis + moderateLoan.emi),
    makeScenario('Severe', income * 0.75, expenses * 1.15, existingEmis + severeLoan.emi),
  ];

  const benchmark = clamp(params.affordBenchmarkPct, 1, 80);
  const maxAffordableEmi = Math.max(0, (income * benchmark) / 100 - existingEmis);
  const estimatedMaxLoan = calculateMaxLoanFromEmi({
    monthlyEmiCapacity: maxAffordableEmi,
    annualRate: params.annualRate,
    tenureYears: params.tenureYears,
  });

  const targetMonths = clamp(params.emergencyTargetMonths, 1, 24);
  const targetEmergencyFund = monthlyOutgo * targetMonths;
  const emergencyShortfall = Math.max(0, targetEmergencyFund - savings);
  const emergencyCoveragePercent =
    targetEmergencyFund > 0 ? clamp((savings / targetEmergencyFund) * 100, 0, 100) : 100;
  const monthlyContrib = Math.max(0, params.monthlyEmergencyContribution);
  const monthsToEmergencyTarget =
    emergencyShortfall <= 0
      ? 0
      : monthlyContrib > 0
        ? Math.ceil(emergencyShortfall / monthlyContrib)
        : null;

  return {
    proposedEmi,
    totalEmis,
    emiToIncomeRatio,
    monthlySurplus,
    comfortBand,
    stressedEmi: stressedLoan.emi,
    stressedIncome,
    stressedExpenses,
    stressedTotalEmis,
    stressedSurplus,
    emergencyRunwayMonths,
    scenarios,
    maxAffordableEmi,
    estimatedMaxLoan,
    targetEmergencyFund,
    emergencyShortfall,
    emergencyCoveragePercent,
    monthsToEmergencyTarget,
  };
}


