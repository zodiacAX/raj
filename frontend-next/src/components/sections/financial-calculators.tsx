'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Calculator,
  ChevronDown,
  HeartPulse,
  Percent,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  calculateAmortizationSchedule,
  calculateEmi,
  calculateFinancialHealth,
  calculateGst,
  calculateResilienceAnalysis,
  formatInr,
} from '@/lib/calculators';
import { SITE_COPY, useSiteLanguage } from '@/lib/i18n';

export type CalculatorTab = 'emi' | 'resilience' | 'analytics' | 'health' | 'gst';

interface DebtEntry {
  id: string;
  label: string;
  balance: number;
  monthlyEmi: number;
}

function DonutChart({
  principalPercent,
  interestPercent,
}: {
  principalPercent: number;
  interestPercent: number;
}) {
  const radius = 58;
  const circumference = Number((2 * Math.PI * radius).toFixed(2));
  const principalDash = Number(((principalPercent / 100) * circumference).toFixed(2));
  const interestDash = Number(((interestPercent / 100) * circumference).toFixed(2));

  return (
    <svg
      viewBox="0 0 160 160"
      className="h-36 w-36 shrink-0"
      role="img"
      aria-label={`Principal ${principalPercent.toFixed(1)}%, Interest ${interestPercent.toFixed(1)}%`}
    >
      <circle
        cx="80"
        cy="80"
        r={radius}
        fill="none"
        stroke="hsl(var(--surface-muted))"
        strokeWidth="18"
      />
      <motion.circle
        suppressHydrationWarning
        cx="80"
        cy="80"
        r={radius}
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth="18"
        initial={false}
        animate={{ strokeDasharray: `${principalDash} ${circumference}` }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        transform="rotate(-90 80 80)"
      />
      <motion.circle
        suppressHydrationWarning
        cx="80"
        cy="80"
        r={radius}
        fill="none"
        stroke="hsl(var(--accent))"
        strokeWidth="18"
        initial={false}
        animate={{
          strokeDasharray: `${interestDash} ${circumference}`,
          strokeDashoffset: -principalDash,
        }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        transform="rotate(-90 80 80)"
      />
      <text
        x="80"
        y="76"
        textAnchor="middle"
        className="fill-foreground text-[11px] font-semibold"
      >
        Principal
      </text>
      <text
        x="80"
        y="93"
        textAnchor="middle"
        className="fill-accent text-xs font-bold tabular-nums"
      >
        {principalPercent.toFixed(0)}%
      </text>
    </svg>
  );
}

export function FinancialCalculators({
  activeTab,
  onTabChange,
  onAskAi,
  onUseInConsultation,
}: {
  activeTab?: CalculatorTab;
  onTabChange?: (tab: CalculatorTab) => void;
  onAskAi?: (prompt: string) => void;
  onUseInConsultation?: (serviceCategory: string, note: string) => void;
}) {
  const { lang } = useSiteLanguage();
  const copy = SITE_COPY[lang];

  const [internalTab, setInternalTab] = useState<CalculatorTab>('emi');
  const currentTab = activeTab ?? internalTab;
  const handleTabChange = (value: string) => {
    const next = value as CalculatorTab;
    setInternalTab(next);
    onTabChange?.(next);
  };

  // Tab 1: EMI State
  const [loanType, setLoanType] = useState<'home' | 'personal' | 'car' | 'education'>('home');
  const [principal, setPrincipal] = useState(5_000_000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);
  const [extraMonthly, setExtraMonthly] = useState(0);
  const [lumpSum, setLumpSum] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);

  const emiResult = useMemo(
    () => calculateEmi({ principal, annualRate: rate, tenureYears: tenure, extraMonthly, lumpSum }),
    [principal, rate, tenure, extraMonthly, lumpSum]
  );

  const amortizationRows = useMemo(
    () =>
      showSchedule
        ? calculateAmortizationSchedule({
            principal,
            annualRate: rate,
            tenureYears: tenure,
            extraMonthly,
            lumpSum,
          })
        : [],
    [showSchedule, principal, rate, tenure, extraMonthly, lumpSum]
  );

  // Tab 2 & 3: Household & Analytics State
  const [income, setIncome] = useState(85_000);
  const [expenses, setExpenses] = useState(28_000);
  const [existingEmi, setExistingEmi] = useState(8_000);
  const [liquidSavings, setLiquidSavings] = useState(300_000);

  // Stress & Analytics Controls
  const [incomeDropPct, setIncomeDropPct] = useState(20);
  const [rateHikePct, setRateHikePct] = useState(2);
  const [expenseHikePct, setExpenseHikePct] = useState(10);
  const [emergencyTargetMonths, setEmergencyTargetMonths] = useState(6);
  const [monthlyEmergencyContrib, setMonthlyEmergencyContrib] = useState(10_000);
  const [affordBenchmarkPct, setAffordBenchmarkPct] = useState(35);
  const [debtEntries, setDebtEntries] = useState<DebtEntry[]>([]);
  const [newDebtLabel, setNewDebtLabel] = useState('');
  const [newDebtBalance, setNewDebtBalance] = useState(200_000);
  const [newDebtEmi, setNewDebtEmi] = useState(6_000);

  const listedDebtTotalBalance = useMemo(
    () => debtEntries.reduce((sum, item) => sum + item.balance, 0),
    [debtEntries]
  );
  const listedDebtMonthlyEmi = useMemo(
    () => debtEntries.reduce((sum, item) => sum + item.monthlyEmi, 0),
    [debtEntries]
  );

  const effectiveExistingEmi = debtEntries.length > 0 ? listedDebtMonthlyEmi : existingEmi;

  const resilience = useMemo(
    () =>
      calculateResilienceAnalysis({
        principal,
        annualRate: rate,
        tenureYears: tenure,
        monthlyIncome: income,
        essentialExpenses: expenses,
        existingEmis: effectiveExistingEmi,
        emergencySavings: liquidSavings,
        incomeDropPct,
        rateHikePct,
        expenseHikePct,
        affordBenchmarkPct,
        emergencyTargetMonths,
        monthlyEmergencyContribution: monthlyEmergencyContrib,
      }),
    [
      principal,
      rate,
      tenure,
      income,
      expenses,
      effectiveExistingEmi,
      liquidSavings,
      incomeDropPct,
      rateHikePct,
      expenseHikePct,
      affordBenchmarkPct,
      emergencyTargetMonths,
      monthlyEmergencyContrib,
    ]
  );

  // Tab 4: Health Score State
  const healthResult = useMemo(
    () =>
      calculateFinancialHealth({
        monthlyIncome: income,
        monthlyExpenses: expenses,
        monthlyEmi: existingEmi,
        liquidSavings,
      }),
    [income, expenses, existingEmi, liquidSavings]
  );

  // Tab 5: GST State
  const [gstAmount, setGstAmount] = useState(100_000);
  const [gstRate, setGstRate] = useState(18);
  const [gstMode, setGstMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [gstSupply, setGstSupply] = useState<'intra' | 'inter'>('intra');

  const gstResult = useMemo(
    () =>
      calculateGst({
        amount: gstAmount,
        ratePercent: gstRate,
        mode: gstMode,
        supplyType: gstSupply,
      }),
    [gstAmount, gstRate, gstMode, gstSupply]
  );

  const applyLoanPreset = (type: 'home' | 'personal' | 'car' | 'education') => {
    setLoanType(type);
    if (type === 'home') {
      setPrincipal(5_000_000);
      setRate(8.5);
      setTenure(20);
    } else if (type === 'personal') {
      setPrincipal(500_000);
      setRate(11.5);
      setTenure(4);
    } else if (type === 'car') {
      setPrincipal(1_000_000);
      setRate(9.2);
      setTenure(5);
    } else {
      setPrincipal(1_500_000);
      setRate(9.8);
      setTenure(8);
    }
  };

  const addDebtItem = () => {
    const label = newDebtLabel.trim() || `Loan #${debtEntries.length + 1}`;
    setDebtEntries((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        label,
        balance: Math.max(0, newDebtBalance),
        monthlyEmi: Math.max(0, newDebtEmi),
      },
    ]);
    setNewDebtLabel('');
  };

  const removeDebtItem = (id: string) => {
    setDebtEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const healthBars = [
    { label: 'EMI Burden', value: healthResult.breakdown.emiBurden },
    { label: 'Savings Rate', value: healthResult.breakdown.savingsRate },
    { label: 'Emergency Fund', value: healthResult.breakdown.emergencyFund },
    { label: 'Expense Control', value: healthResult.breakdown.expenseControl },
  ];

  const totalCashFlowBase = Math.max(1, income);
  const expSharePct = Math.min(100, (expenses / totalCashFlowBase) * 100);
  const emiSharePct = Math.min(100 - expSharePct, (resilience.totalEmis / totalCashFlowBase) * 100);
  const surplusSharePct = Math.max(0, 100 - expSharePct - emiSharePct);

  return (
    <section id="tools" className="border-y border-border bg-surface/50 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-accent">{copy.toolsEyebrow}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {copy.toolsTitle}
              </h2>
              <p className="mt-3 text-base text-muted-foreground">{copy.toolsSubtitle}</p>
            </div>
            <p className="text-xs font-medium text-muted-foreground">
              Browser-only · Indicative planning
            </p>
          </div>
        </BlurFade>

        <Tabs value={currentTab} onValueChange={handleTabChange} className="mt-10">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl p-1">
            <TabsTrigger value="emi" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
              <Calculator className="h-3.5 w-3.5" /> MCS - EMI Calculator
            </TabsTrigger>
            <TabsTrigger
              value="resilience"
              className="gap-1.5 whitespace-nowrap text-xs sm:text-sm"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> MCS - EMI Resilience Lab
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="gap-1.5 whitespace-nowrap text-xs sm:text-sm"
            >
              <Activity className="h-3.5 w-3.5" /> MCS - Financial Analytics
            </TabsTrigger>
            <TabsTrigger
              value="health"
              className="gap-1.5 whitespace-nowrap text-xs sm:text-sm data-[state=inactive]:text-brand-gold"
            >
              <HeartPulse className="h-3.5 w-3.5" /> MCS - Financial Health Score
            </TabsTrigger>
            <TabsTrigger value="gst" className="gap-1.5 whitespace-nowrap text-xs sm:text-sm">
              <Percent className="h-3.5 w-3.5" /> GST Estimator
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: MCS - EMI CALCULATOR */}
          <TabsContent value="emi" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-5">
                  <div className="flex flex-wrap gap-1.5">
                    {(['home', 'personal', 'car', 'education'] as const).map((t) => (
                      <Button
                        key={t}
                        type="button"
                        size="sm"
                        variant={loanType === t ? 'default' : 'outline'}
                        onClick={() => applyLoanPreset(t)}
                        className="rounded-lg capitalize"
                      >
                        {t} loan
                      </Button>
                    ))}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      applyLoanPreset('home');
                      setExtraMonthly(0);
                      setLumpSum(0);
                    }}
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
                  </Button>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="emi-principal"
                      className="flex justify-between text-xs font-medium text-muted-foreground"
                    >
                      <span>Loan amount (₹)</span>
                      <span className="tabular-nums font-semibold text-foreground">
                        {formatInr(principal)}
                      </span>
                    </label>
                    <Input
                      id="emi-principal"
                      type="number"
                      min={10000}
                      step={50000}
                      value={principal}
                      onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-2 tabular-nums"
                    />
                    <input
                      aria-label="Loan amount slider"
                      type="range"
                      min={100000}
                      max={30000000}
                      step={50000}
                      value={Math.min(principal, 30000000)}
                      onChange={(e) => setPrincipal(Number(e.target.value))}
                      className="mt-2 w-full accent-accent"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="emi-rate"
                      className="flex justify-between text-xs font-medium text-muted-foreground"
                    >
                      <span>Annual interest rate (%)</span>
                      <span className="tabular-nums font-semibold text-foreground">
                        {rate.toFixed(2)}%
                      </span>
                    </label>
                    <Input
                      id="emi-rate"
                      type="number"
                      min={0}
                      max={36}
                      step={0.1}
                      value={rate}
                      onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-2 tabular-nums"
                    />
                    <input
                      aria-label="Interest rate slider"
                      type="range"
                      min={1}
                      max={24}
                      step={0.1}
                      value={Math.min(rate, 24)}
                      onChange={(e) => setRate(Number(e.target.value))}
                      className="mt-2 w-full accent-accent"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="emi-tenure"
                      className="flex justify-between text-xs font-medium text-muted-foreground"
                    >
                      <span>Tenure (years)</span>
                      <span className="tabular-nums font-semibold text-foreground">
                        {tenure} yrs
                      </span>
                    </label>
                    <Input
                      id="emi-tenure"
                      type="number"
                      min={0.5}
                      max={40}
                      step={0.5}
                      value={tenure}
                      onChange={(e) => setTenure(Math.max(0.5, Number(e.target.value) || 0.5))}
                      className="mt-2 tabular-nums"
                    />
                    <input
                      aria-label="Tenure slider"
                      type="range"
                      min={1}
                      max={30}
                      step={1}
                      value={Math.min(tenure, 30)}
                      onChange={(e) => setTenure(Number(e.target.value))}
                      className="mt-2 w-full accent-accent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="emi-extra"
                        className="block text-xs font-medium text-muted-foreground"
                      >
                        Extra monthly (₹)
                      </label>
                      <Input
                        id="emi-extra"
                        type="number"
                        min={0}
                        step={500}
                        value={extraMonthly}
                        onChange={(e) => setExtraMonthly(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-2 tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="emi-lump"
                        className="block text-xs font-medium text-muted-foreground"
                      >
                        One-time prepay (₹)
                      </label>
                      <Input
                        id="emi-lump"
                        type="number"
                        min={0}
                        step={5000}
                        value={lumpSum}
                        onChange={(e) => setLumpSum(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-2 tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 lg:col-span-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Estimated Monthly EMI
                  </span>
                  <div className="mt-1 font-display text-4xl font-medium tabular-nums text-foreground">
                    {formatInr(emiResult.emi)}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-6">
                    <DonutChart
                      principalPercent={emiResult.principalPercent}
                      interestPercent={emiResult.interestPercent}
                    />
                    <div className="space-y-2.5 text-sm">
                      <div>
                        <span className="text-xs text-muted-foreground">Principal</span>
                        <div className="font-semibold tabular-nums text-foreground">
                          {formatInr(emiResult.principal)}
                        </div>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground">Total Interest</span>
                        <div className="font-semibold tabular-nums text-accent">
                          {formatInr(emiResult.totalInterest)}
                        </div>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground">Total Repayment</span>
                        <div className="font-semibold tabular-nums text-foreground">
                          {formatInr(emiResult.totalPayment)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {(emiResult.interestSaved > 0 || emiResult.monthsReduced > 0) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mt-5 overflow-hidden rounded-2xl border border-accent/30 bg-accent/10 p-3.5 text-xs"
                      >
                        <span className="font-semibold text-foreground">Prepayment impact: </span>
                        <span className="tabular-nums text-foreground">
                          Save ~{formatInr(emiResult.interestSaved)} interest and reduce tenure by{' '}
                          {emiResult.monthsReduced} months.
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => setShowSchedule((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span>{showSchedule ? 'Hide' : 'View'} Yearly Schedule</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${showSchedule ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-lg"
                      onClick={() => handleTabChange('resilience')}
                    >
                      Test in Resilience Lab →
                    </Button>
                    {onUseInConsultation && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() =>
                          onUseInConsultation(
                            'Banking & Loan Assistance',
                            `${loanType} loan estimate — Principal ${formatInr(principal)}, ${rate}% for ${tenure} yrs (EMI ${formatInr(emiResult.emi)}/mo)`
                          )
                        }
                      >
                        Use in Consultation
                      </Button>
                    )}
                    {onAskAi && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() =>
                          onAskAi(
                            `Explain my EMI estimate: loan ${formatInr(principal)} at ${rate}% for ${tenure} years gives EMI ${formatInr(emiResult.emi)} and total interest ${formatInr(emiResult.totalInterest)}. How can I manage interest effectively?`
                          )
                        }
                      >
                        Ask AI
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {showSchedule && (
              <div className="mt-4 rounded-2xl border border-border bg-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Year-by-Year Amortization Schedule
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {amortizationRows.length} {amortizationRows.length === 1 ? 'year' : 'years'}
                  </span>
                </div>
                <div className="mt-3 max-h-72 overflow-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-surface">
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="py-2 pr-4 font-semibold">Year</th>
                        <th className="py-2 pr-4 font-semibold">Principal Paid</th>
                        <th className="py-2 pr-4 font-semibold">Interest Paid</th>
                        <th className="py-2 font-semibold">Closing Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {amortizationRows.map((row) => (
                        <tr key={row.year} className="border-b border-border/60">
                          <td className="py-2 pr-4 font-mono tabular-nums text-foreground">
                            Year {row.year}
                          </td>
                          <td className="py-2 pr-4 font-mono tabular-nums text-foreground">
                            {formatInr(row.principalPaid)}
                          </td>
                          <td className="py-2 pr-4 font-mono tabular-nums text-accent">
                            {formatInr(row.interestPaid)}
                          </td>
                          <td className="py-2 font-mono tabular-nums text-muted-foreground">
                            {formatInr(row.endingBalance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          {/* TAB 2: MCS - EMI RESILIENCE LAB */}
          <TabsContent value="resilience" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-6">
                <p className="text-xs font-semibold tracking-wide text-accent">
                  Beyond the EMI · Household Comfort Test
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-foreground">
                  EMI Resilience Lab
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Synced with your proposed {formatInr(principal)} loan ({formatInr(emiResult.emi)}
                  /mo EMI). Enter monthly household figures to test carrying capacity.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="res-income"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Monthly take-home income (₹)
                    </label>
                    <Input
                      id="res-income"
                      type="number"
                      min={1}
                      step={1000}
                      value={income}
                      onChange={(e) => setIncome(Math.max(1, Number(e.target.value) || 1))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-expenses"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Essential monthly expenses (₹)
                    </label>
                    <Input
                      id="res-expenses"
                      type="number"
                      min={0}
                      step={500}
                      value={expenses}
                      onChange={(e) => setExpenses(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-existing"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Other existing EMIs (₹)
                    </label>
                    <Input
                      id="res-existing"
                      type="number"
                      min={0}
                      step={500}
                      value={existingEmi}
                      onChange={(e) => setExistingEmi(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-savings"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Emergency savings reserve (₹)
                    </label>
                    <Input
                      id="res-savings"
                      type="number"
                      min={0}
                      step={5000}
                      value={liquidSavings}
                      onChange={(e) => setLiquidSavings(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 lg:col-span-6">
                <div>
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Household Comfort Assessment
                      </span>
                      <div className="mt-1 font-display text-3xl font-medium text-foreground">
                        {resilience.comfortBand}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-muted-foreground">Total EMI Ratio</span>
                      <div className="font-mono text-xl font-semibold tabular-nums text-accent">
                        {resilience.emiToIncomeRatio.toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    <div className="rounded-xl bg-surface-muted p-3">
                      <span className="text-muted-foreground">Proposed EMI</span>
                      <strong className="mt-0.5 block font-mono tabular-nums text-foreground">
                        {formatInr(resilience.proposedEmi)}
                      </strong>
                    </div>
                    <div className="rounded-xl bg-surface-muted p-3">
                      <span className="text-muted-foreground">All EMIs</span>
                      <strong className="mt-0.5 block font-mono tabular-nums text-foreground">
                        {formatInr(resilience.totalEmis)}
                      </strong>
                    </div>
                    <div className="rounded-xl bg-surface-muted p-3">
                      <span className="text-muted-foreground">Monthly Surplus</span>
                      <strong className="mt-0.5 block font-mono tabular-nums text-foreground">
                        {formatInr(resilience.monthlySurplus)}
                      </strong>
                    </div>
                    <div className="rounded-xl bg-surface-muted p-3">
                      <span className="text-muted-foreground">Reserve Runway</span>
                      <strong className="mt-0.5 block font-mono tabular-nums text-foreground">
                        {resilience.emergencyRunwayMonths.toFixed(1)} mo
                      </strong>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-border bg-background/60 p-4 text-xs">
                    <div className="flex items-center justify-between font-medium text-foreground">
                      <span>
                        Shock Test ({incomeDropPct}% pay drop · +{rateHikePct}% rate)
                      </span>
                      <span className="font-mono tabular-nums text-accent">
                        Surplus: {formatInr(resilience.stressedSurplus)}/mo
                      </span>
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      Under a +{rateHikePct}% interest hike, the proposed EMI rises to{' '}
                      <strong className="font-mono text-foreground">
                        {formatInr(resilience.stressedEmi)}
                      </strong>
                      . Fine-tune stress sliders inside MCS - Financial Analytics.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                    onClick={() => handleTabChange('analytics')}
                  >
                    Open Full Analytics Suite →
                  </Button>
                  <div className="flex flex-wrap gap-2">
                    {onUseInConsultation && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() =>
                          onUseInConsultation(
                            'Banking & Loan Assistance',
                            `EMI Resilience Lab — Comfort: ${resilience.comfortBand} (${resilience.emiToIncomeRatio.toFixed(1)}% EMI ratio), Proposed EMI ${formatInr(resilience.proposedEmi)}/mo, Surplus ${formatInr(resilience.monthlySurplus)}/mo`
                          )
                        }
                      >
                        Use in Consultation
                      </Button>
                    )}
                    {onAskAi && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() =>
                          onAskAi(
                            `Review my loan comfort: Monthly income ${formatInr(income)}, total EMIs ${formatInr(resilience.totalEmis)} (${resilience.emiToIncomeRatio.toFixed(1)}% ratio), surplus ${formatInr(resilience.monthlySurplus)}, emergency reserve ${resilience.emergencyRunwayMonths.toFixed(1)} months.`
                          )
                        }
                      >
                        Ask AI
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* TAB 3: MCS - FINANCIAL ANALYTICS */}
          <TabsContent value="analytics" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* Snapshot & Cash-Flow Allocation */}
              <div className="rounded-3xl border border-border bg-surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-semibold text-accent">
                      01 · Financial Health &amp; Risk Snapshot
                    </p>
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      Monthly Commitments &amp; Cash-Flow Allocation
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 rounded-lg"
                      onClick={() => window.print()}
                    >
                      <Printer className="h-3.5 w-3.5" /> Save / Print Report
                    </Button>
                    {onUseInConsultation && (
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        className="rounded-lg"
                        onClick={() =>
                          onUseInConsultation(
                            'Financial Consultancy',
                            `MCS Financial Analytics — Income ${formatInr(income)}/mo, All EMIs ${formatInr(resilience.totalEmis)}/mo (${resilience.emiToIncomeRatio.toFixed(1)}%), Max Affordable EMI (${affordBenchmarkPct}%) ${formatInr(resilience.maxAffordableEmi)}/mo`
                          )
                        }
                      >
                        Use in Consultation
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl bg-surface-muted p-4">
                    <span className="text-xs text-muted-foreground">Total Monthly EMIs</span>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-foreground">
                      {formatInr(resilience.totalEmis)}
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      Existing + Proposed loan
                    </span>
                  </div>
                  <div className="rounded-xl bg-surface-muted p-4">
                    <span className="text-xs text-muted-foreground">Monthly Surplus</span>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-foreground">
                      {formatInr(resilience.monthlySurplus)}
                    </div>
                    <span className="text-[11px] text-muted-foreground">After expenses &amp; EMIs</span>
                  </div>
                  <div className="rounded-xl bg-surface-muted p-4">
                    <span className="text-xs text-muted-foreground">EMI-to-Income Ratio</span>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-accent">
                      {resilience.emiToIncomeRatio.toFixed(1)}%
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {resilience.comfortBand} band
                    </span>
                  </div>
                  <div className="rounded-xl bg-surface-muted p-4">
                    <span className="text-xs text-muted-foreground">Emergency Runway</span>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-foreground">
                      {resilience.emergencyRunwayMonths.toFixed(1)} mo
                    </div>
                    <span className="text-[11px] text-muted-foreground">At current outflow</span>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Cash-Flow Allocation ({formatInr(income)} income)</span>
                    <span className="font-mono tabular-nums">
                      Expenses {expSharePct.toFixed(0)}% · EMIs {emiSharePct.toFixed(0)}% · Buffer{' '}
                      {surplusSharePct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="bg-muted-foreground/60 transition-all"
                      style={{ width: `${expSharePct}%` }}
                    />
                    <div
                      className="bg-accent transition-all"
                      style={{ width: `${emiSharePct}%` }}
                    />
                    <div
                      className="bg-emerald-500 transition-all"
                      style={{ width: `${surplusSharePct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {/* 02 Advanced Stress Testing */}
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <p className="font-mono text-xs font-semibold text-accent">02 · Stress Testing</p>
                  <h4 className="mt-1 font-display text-base font-semibold text-foreground">
                    Income, Rate &amp; Expense Shocks
                  </h4>

                  <div className="mt-4 space-y-3.5 text-xs">
                    <div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Income reduction</span>
                        <span className="font-mono font-semibold text-foreground">
                          {incomeDropPct}%
                        </span>
                      </div>
                      <input
                        aria-label="Income reduction percent"
                        type="range"
                        min={0}
                        max={50}
                        step={5}
                        value={incomeDropPct}
                        onChange={(e) => setIncomeDropPct(Number(e.target.value))}
                        className="mt-1.5 w-full accent-accent"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Interest rate hike</span>
                        <span className="font-mono font-semibold text-foreground">
                          +{rateHikePct}%
                        </span>
                      </div>
                      <input
                        aria-label="Interest rate increase percent"
                        type="range"
                        min={0}
                        max={5}
                        step={0.5}
                        value={rateHikePct}
                        onChange={(e) => setRateHikePct(Number(e.target.value))}
                        className="mt-1.5 w-full accent-accent"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Expense inflation</span>
                        <span className="font-mono font-semibold text-foreground">
                          +{expenseHikePct}%
                        </span>
                      </div>
                      <input
                        aria-label="Expense increase percent"
                        type="range"
                        min={0}
                        max={50}
                        step={5}
                        value={expenseHikePct}
                        onChange={(e) => setExpenseHikePct(Number(e.target.value))}
                        className="mt-1.5 w-full accent-accent"
                      />
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-surface-muted p-3.5">
                    <span className="text-xs text-muted-foreground">Stressed Monthly Surplus</span>
                    <div
                      className={`mt-0.5 font-mono text-lg font-semibold tabular-nums ${
                        resilience.stressedSurplus < 0 ? 'text-destructive' : 'text-foreground'
                      }`}
                    >
                      {formatInr(resilience.stressedSurplus)}
                    </div>
                  </div>
                </div>

                {/* 03 Emergency Fund Planner */}
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <p className="font-mono text-xs font-semibold text-accent">
                    03 · Emergency Planner
                  </p>
                  <h4 className="mt-1 font-display text-base font-semibold text-foreground">
                    Reserve Coverage Target
                  </h4>

                  <div className="mt-4 space-y-3 text-xs">
                    <div>
                      <label htmlFor="an-target-mo" className="block text-muted-foreground">
                        Target reserve coverage
                      </label>
                      <select
                        id="an-target-mo"
                        value={emergencyTargetMonths}
                        onChange={(e) => setEmergencyTargetMonths(Number(e.target.value))}
                        className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-xs"
                      >
                        {[3, 6, 9, 12].map((m) => (
                          <option key={m} value={m}>
                            {m} months of outflow
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="an-contrib" className="block text-muted-foreground">
                        Planned monthly saving (₹)
                      </label>
                      <Input
                        id="an-contrib"
                        type="number"
                        min={0}
                        step={1000}
                        value={monthlyEmergencyContrib}
                        onChange={(e) =>
                          setMonthlyEmergencyContrib(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="mt-1 h-9 tabular-nums"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Funded so far</span>
                        <span className="font-mono font-semibold text-foreground">
                          {resilience.emergencyCoveragePercent.toFixed(0)}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full bg-accent transition-all"
                          style={{ width: `${resilience.emergencyCoveragePercent}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="rounded-lg bg-surface-muted p-2.5">
                        <span className="text-[11px] text-muted-foreground">Shortfall</span>
                        <strong className="block font-mono tabular-nums text-foreground">
                          {formatInr(resilience.emergencyShortfall)}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-surface-muted p-2.5">
                        <span className="text-[11px] text-muted-foreground">Time to goal</span>
                        <strong className="block font-mono tabular-nums text-foreground">
                          {resilience.monthsToEmergencyTarget === null
                            ? '—'
                            : resilience.monthsToEmergencyTarget === 0
                              ? 'Funded'
                              : `${resilience.monthsToEmergencyTarget} mo`}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 04 Loan Affordability Predictor */}
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <p className="font-mono text-xs font-semibold text-accent">
                    04 · Affordability Predictor
                  </p>
                  <h4 className="mt-1 font-display text-base font-semibold text-foreground">
                    Indicative Safe Borrowing Capacity
                  </h4>
                  <div className="mt-4 space-y-3 text-xs">
                    <div>
                      <label htmlFor="an-bench" className="block text-muted-foreground">
                        Max EMI-to-income benchmark (%)
                      </label>
                      <Input
                        id="an-bench"
                        type="number"
                        min={1}
                        max={80}
                        value={affordBenchmarkPct}
                        onChange={(e) =>
                          setAffordBenchmarkPct(
                            Math.min(80, Math.max(1, Number(e.target.value) || 35))
                          )
                        }
                        className="mt-1 h-9 tabular-nums"
                      />
                    </div>
                    <div className="rounded-xl bg-surface-muted p-3">
                      <span className="text-muted-foreground">Available New EMI Capacity</span>
                      <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-foreground">
                        {formatInr(resilience.maxAffordableEmi)} / mo
                      </div>
                    </div>
                    <div className="rounded-xl bg-surface-muted p-3">
                      <span className="text-muted-foreground">
                        Indicative Loan ({rate}% · {tenure} yrs)
                      </span>
                      <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-accent">
                        {formatInr(resilience.estimatedMaxLoan)}
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Illustrative budget estimate only—not a bank sanction or eligibility offer.
                    </p>
                  </div>
                </div>
              </div>

              {/* 05 Scenario Comparison & 06 Debt Burden Analyzer */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-6">
                  <p className="font-mono text-xs font-semibold text-accent">
                    05 · Scenario Comparison
                  </p>
                  <h4 className="mt-1 font-display text-base font-semibold text-foreground">
                    Normal vs Moderate vs Severe Shocks
                  </h4>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="py-2 pr-3 font-semibold">Scenario</th>
                          <th className="py-2 pr-3 font-semibold">Income</th>
                          <th className="py-2 pr-3 font-semibold">Total EMIs</th>
                          <th className="py-2 font-semibold">Surplus (Ratio)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {resilience.scenarios.map((sc) => (
                          <tr key={sc.label} className="border-b border-border/60">
                            <td className="py-2.5 pr-3 font-medium text-foreground">{sc.label}</td>
                            <td className="py-2.5 pr-3 font-mono tabular-nums text-muted-foreground">
                              {formatInr(sc.income)}
                            </td>
                            <td className="py-2.5 pr-3 font-mono tabular-nums text-foreground">
                              {formatInr(sc.totalEmi)}
                            </td>
                            <td
                              className={`py-2.5 font-mono tabular-nums ${
                                sc.surplus < 0 ? 'text-destructive' : 'text-accent'
                              }`}
                            >
                              {formatInr(sc.surplus)} ({sc.emiRatio.toFixed(0)}%)
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-accent">
                        06 · Debt Burden Analyzer
                      </p>
                      <h4 className="mt-0.5 font-display text-base font-semibold text-foreground">
                        Itemised Existing Loans (Optional)
                      </h4>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      Total: {formatInr(listedDebtTotalBalance)} ({formatInr(listedDebtMonthlyEmi)}
                      /mo)
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-12">
                    <Input
                      type="text"
                      value={newDebtLabel}
                      onChange={(e) => setNewDebtLabel(e.target.value)}
                      placeholder="Loan label (e.g. Car Loan)"
                      className="h-9 text-xs sm:col-span-5"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={newDebtBalance}
                      onChange={(e) => setNewDebtBalance(Math.max(0, Number(e.target.value) || 0))}
                      placeholder="Balance (₹)"
                      className="h-9 text-xs tabular-nums sm:col-span-3"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={newDebtEmi}
                      onChange={(e) => setNewDebtEmi(Math.max(0, Number(e.target.value) || 0))}
                      placeholder="EMI (₹)"
                      className="h-9 text-xs tabular-nums sm:col-span-2"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={addDebtItem}
                      className="h-9 gap-1 rounded-lg sm:col-span-2"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </Button>
                  </div>

                  {debtEntries.length > 0 ? (
                    <ul className="mt-3 space-y-1.5 text-xs">
                      {debtEntries.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2"
                        >
                          <span className="font-medium text-foreground">{item.label}</span>
                          <div className="flex items-center gap-3 font-mono tabular-nums text-muted-foreground">
                            <span>Bal {formatInr(item.balance)}</span>
                            <span className="text-foreground">{formatInr(item.monthlyEmi)}/mo</span>
                            <button
                              type="button"
                              onClick={() => removeDebtItem(item.id)}
                              aria-label={`Remove ${item.label}`}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-muted-foreground">
                      Adding loans here overrides the summary &ldquo;Other existing EMIs&rdquo;
                      field across this dashboard to avoid double counting.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* TAB 4: MCS - FINANCIAL HEALTH SCORE */}
          <TabsContent value="health" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-6">
                <h3 className="text-lg font-semibold text-foreground">Monthly Cash-Flow Snapshot</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Enter approximate monthly figures in INR.
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fh-income"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Monthly take-home income (₹)
                    </label>
                    <Input
                      id="fh-income"
                      type="number"
                      min={1}
                      step={1000}
                      value={income}
                      onChange={(e) => setIncome(Math.max(1, Number(e.target.value) || 1))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fh-exp"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Monthly living expenses (₹)
                    </label>
                    <Input
                      id="fh-exp"
                      type="number"
                      min={0}
                      step={500}
                      value={expenses}
                      onChange={(e) => setExpenses(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fh-emi"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Total monthly loan EMIs (₹)
                    </label>
                    <Input
                      id="fh-emi"
                      type="number"
                      min={0}
                      step={500}
                      value={existingEmi}
                      onChange={(e) => setExistingEmi(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fh-sav"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Liquid emergency savings (₹)
                    </label>
                    <Input
                      id="fh-sav"
                      type="number"
                      min={0}
                      step={5000}
                      value={liquidSavings}
                      onChange={(e) => setLiquidSavings(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Indicative Stability Score
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-4xl font-medium tabular-nums text-foreground">
                        {healthResult.score}
                      </span>
                      <span className="text-sm text-muted-foreground">/ 100</span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-accent">{healthResult.grade}</span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-surface-muted p-3">
                    <span className="text-muted-foreground">Monthly surplus</span>
                    <strong className="mt-0.5 block tabular-nums text-foreground">
                      {formatInr(healthResult.surplus)}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-surface-muted p-3">
                    <span className="text-muted-foreground">EMI ratio</span>
                    <strong className="mt-0.5 block tabular-nums text-foreground">
                      {healthResult.emiRatio.toFixed(1)}%
                    </strong>
                  </div>
                  <div className="rounded-xl bg-surface-muted p-3">
                    <span className="text-muted-foreground">Reserve cover</span>
                    <strong className="mt-0.5 block tabular-nums text-foreground">
                      {healthResult.emergencyCoverMonths.toFixed(1)} mo
                    </strong>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {healthBars.map((bar) => (
                    <div key={bar.label} className="space-y-1 text-xs">
                      <div className="flex justify-between text-muted-foreground">
                        <span>{bar.label}</span>
                        <span className="tabular-nums font-semibold text-foreground">
                          {bar.value} / 25
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                        <motion.div
                          className="h-full rounded-full bg-accent"
                          initial={false}
                          animate={{ width: `${(bar.value / 25) * 100}%` }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                  {healthResult.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>

                {onUseInConsultation && (
                  <div className="mt-5 flex justify-end border-t border-border pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-lg"
                      onClick={() =>
                        onUseInConsultation(
                          'Financial Consultancy',
                          `Cash-flow & EMI review — Income ${formatInr(income)}/mo, EMIs ${formatInr(existingEmi)}/mo (${healthResult.emiRatio.toFixed(1)}% ratio), Stability Score ${healthResult.score}/100`
                        )
                      }
                    >
                      Use in Consultation
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </TabsContent>

          {/* TAB 5: GST QUICK ESTIMATOR */}
          <TabsContent value="gst" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-6">
                <h3 className="text-lg font-semibold text-foreground">GST Amount &amp; Split Estimator</h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="gst-amt"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Amount (₹)
                    </label>
                    <Input
                      id="gst-amt"
                      type="number"
                      min={0}
                      step={500}
                      value={gstAmount}
                      onChange={(e) => setGstAmount(Math.max(0, Number(e.target.value) || 0))}
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="gst-rate"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      GST Rate
                    </label>
                    <select
                      id="gst-rate"
                      value={gstRate}
                      onChange={(e) => setGstRate(Number(e.target.value))}
                      className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm tabular-nums"
                    >
                      {[0, 5, 12, 18, 28].map((r) => (
                        <option key={r} value={r}>
                          {r}%
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="gst-mode"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Calculation Mode
                    </label>
                    <select
                      id="gst-mode"
                      value={gstMode}
                      onChange={(e) => setGstMode(e.target.value as 'exclusive' | 'inclusive')}
                      className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="exclusive">Exclusive (Add GST)</option>
                      <option value="inclusive">Inclusive (Extract GST)</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="gst-supply"
                      className="block text-xs font-medium text-muted-foreground"
                    >
                      Supply Type
                    </label>
                    <select
                      id="gst-supply"
                      value={gstSupply}
                      onChange={(e) => setGstSupply(e.target.value as 'intra' | 'inter')}
                      className="mt-1.5 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="intra">Intra-State (CGST + SGST)</option>
                      <option value="inter">Inter-State (IGST)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Total Invoice Value
                </span>
                <div className="mt-1 font-display text-4xl font-medium tabular-nums text-foreground">
                  {formatInr(gstResult.totalValue, 2)}
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                  <div className="rounded-xl bg-surface-muted p-3">
                    <span className="text-muted-foreground">Taxable value</span>
                    <strong className="mt-0.5 block tabular-nums text-foreground">
                      {formatInr(gstResult.taxableValue, 2)}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-surface-muted p-3">
                    <span className="text-muted-foreground">Total GST ({gstRate}%)</span>
                    <strong className="mt-0.5 block tabular-nums text-accent">
                      {formatInr(gstResult.gstAmount, 2)}
                    </strong>
                  </div>
                  <div className="col-span-2 rounded-xl bg-surface-muted p-3 sm:col-span-1">
                    <span className="text-muted-foreground">
                      {gstSupply === 'intra' ? 'CGST + SGST' : 'IGST'}
                    </span>
                    <strong className="mt-0.5 block tabular-nums text-foreground">
                      {gstSupply === 'intra'
                        ? `${formatInr(gstResult.cgst, 2)} + ${formatInr(gstResult.sgst, 2)}`
                        : formatInr(gstResult.igst, 2)}
                    </strong>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <p className="text-[11px] text-muted-foreground">
                    Indicative estimation only; verify HSN/SAC rates before issuing an invoice.
                  </p>
                  {onUseInConsultation && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-lg"
                      onClick={() =>
                        onUseInConsultation(
                          'Accounting & Taxation',
                          `GST ${gstRate}% (${gstMode}, ${gstSupply === 'intra' ? 'Intra-State' : 'Inter-State'}) on ${formatInr(gstAmount)} — Total ${formatInr(gstResult.totalValue, 2)}`
                        )
                      }
                    >
                      Use in Consultation
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
