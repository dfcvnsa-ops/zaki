import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Check, 
  Building2, 
  Sparkles, 
  PlusCircle, 
  ArrowRight, 
  Percent, 
  Calendar,
  Layers,
  Info,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  PieChart,
  ChevronDown
} from 'lucide-react';
import { LoanCategory, BankLoan } from '../types/loan';
import { ALGERIAN_BANKS, LOAN_CATEGORIES } from '../data/banks';
import { 
  calculateAmortizationSchedule, 
  calculatePrincipalFromMonthlyPayment, 
  formatDZD 
} from '../utils/loanCalculations';

interface SimulatorTabProps {
  lang: 'fr' | 'ar';
  onSaveAsLoan: (loanData: Partial<BankLoan>) => void;
}

export const SimulatorTab: React.FC<SimulatorTabProps> = ({ lang, onSaveAsLoan }) => {
  // Mode: 'by_principal' = Montant prêt -> Mensualité
  //       'by_installment' = Échéancier fixe + Durée fixe + Taux fixe -> Montant Global du prêt & Capital
  const [simMode, setSimMode] = useState<'by_installment' | 'by_principal'>('by_installment');

  const [category, setCategory] = useState<LoanCategory>('immobilier_bonifie_1');
  const [selectedBankId, setSelectedBankId] = useState<string>('cnep');
  
  // Amounts in DZD
  const [principal, setPrincipal] = useState<number>(4000000);
  const [fixedInstallment, setFixedInstallment] = useState<number>(35000); // Échéance fixe mensuelle
  const [durationYears, setDurationYears] = useState<number>(20); // Durée fixe
  const [interestRate, setInterestRate] = useState<number>(1.0); // Taux fixe
  const [insuranceRate, setInsuranceRate] = useState<number>(0.35); // Taux assurance fixe
  const [maxRatioPercent, setMaxRatioPercent] = useState<number>(30); // 30% ou 40%
  const [showSchedulePreview, setShowSchedulePreview] = useState<boolean>(false);

  // When category changes, set realistic defaults
  const handleCategoryChange = (newCat: LoanCategory) => {
    setCategory(newCat);
    const catMeta = LOAN_CATEGORIES[newCat];
    setInterestRate(catMeta.defaultRate);
    
    if (newCat === 'consommation_vehicule') {
      setPrincipal(1800000);
      setFixedInstallment(35000);
      setDurationYears(4);
    } else if (newCat === 'consommation_equipement') {
      setPrincipal(500000);
      setFixedInstallment(18000);
      setDurationYears(2);
    } else if (newCat === 'mourabaha_immobiliere') {
      setPrincipal(5000000);
      setFixedInstallment(40000);
      setDurationYears(20);
      setSelectedBankId('albaraka');
    } else {
      setPrincipal(4500000);
      setFixedInstallment(35000);
      setDurationYears(20);
      setSelectedBankId('cnep');
    }
  };

  const isIslamic = LOAN_CATEGORIES[category]?.isIslamic || false;
  const totalMonths = Math.max(1, durationYears * 12);

  // Calculation when starting from fixed monthly payment, fixed duration, and fixed rate
  const reverseCalculation = useMemo(() => {
    if (simMode !== 'by_installment') return null;
    return calculatePrincipalFromMonthlyPayment(
      fixedInstallment,
      totalMonths,
      interestRate,
      insuranceRate,
      isIslamic
    );
  }, [simMode, fixedInstallment, totalMonths, interestRate, insuranceRate, isIslamic]);

  // The active principal used for schedule and results
  const effectivePrincipal = simMode === 'by_installment' 
    ? (reverseCalculation?.principalAmount || 0)
    : principal;

  // Full amortization schedule based on effective principal
  const calculation = useMemo(() => {
    return calculateAmortizationSchedule(
      effectivePrincipal,
      totalMonths,
      interestRate,
      insuranceRate,
      new Date().toISOString().split('T')[0],
      26,
      isIslamic
    );
  }, [effectivePrincipal, totalMonths, interestRate, insuranceRate, isIslamic]);

  // Exact global total amount of the loan (Sum of all monthly payments)
  const globalTotalAmount = simMode === 'by_installment' 
    ? (fixedInstallment * totalMonths)
    : calculation.totalCost;

  const totalInterestOrProfit = simMode === 'by_installment'
    ? Math.max(0, globalTotalAmount - effectivePrincipal - (reverseCalculation?.totalInsurance || 0))
    : calculation.totalInterest;

  const totalInsuranceCost = simMode === 'by_installment'
    ? (reverseCalculation?.totalInsurance || 0)
    : calculation.totalInsurance;

  // Breakdown percentages of global amount
  const principalShare = globalTotalAmount > 0 ? Math.round((effectivePrincipal / globalTotalAmount) * 100) : 0;
  const interestShare = globalTotalAmount > 0 ? Math.round((totalInterestOrProfit / globalTotalAmount) * 100) : 0;
  const insuranceShare = Math.max(0, 100 - principalShare - interestShare);

  // Minimum required salary in Algeria based on 30% or 40% debt limit
  const activeMonthlyPayment = simMode === 'by_installment' ? fixedInstallment : calculation.monthlyPayment;
  const minRequiredIncome = activeMonthlyPayment / (maxRatioPercent / 100);

  // Compare across Algerian banks
  const comparisonList = useMemo(() => {
    return ALGERIAN_BANKS.map(bank => {
      let rate = interestRate;
      if (category === 'immobilier_standard') {
        rate = bank.averageRate;
      }

      if (simMode === 'by_installment') {
        const rev = calculatePrincipalFromMonthlyPayment(
          fixedInstallment,
          totalMonths,
          rate,
          insuranceRate,
          bank.type === 'islamic'
        );
        return {
          bank,
          rate,
          monthly: fixedInstallment,
          principalGranted: rev.principalAmount,
          globalAmount: fixedInstallment * totalMonths,
          totalCost: rev.totalCost,
          totalInterest: rev.totalInterest,
        };
      } else {
        const sim = calculateAmortizationSchedule(
          principal,
          totalMonths,
          rate,
          insuranceRate,
          new Date().toISOString().split('T')[0],
          26,
          bank.type === 'islamic'
        );
        return {
          bank,
          rate,
          monthly: sim.monthlyPayment,
          principalGranted: principal,
          globalAmount: sim.totalCost,
          totalCost: sim.totalCost,
          totalInterest: sim.totalInterest,
        };
      }
    });
  }, [simMode, fixedInstallment, principal, totalMonths, interestRate, insuranceRate, category]);

  const handleSave = () => {
    onSaveAsLoan({
      title: `${LOAN_CATEGORIES[category].name} - ${formatDZD(effectivePrincipal)}`,
      bankId: selectedBankId,
      category,
      principalAmount: effectivePrincipal,
      durationMonths: totalMonths,
      annualRate: interestRate,
      annualInsuranceRate: insuranceRate,
      startDate: new Date().toISOString().split('T')[0],
      paymentDayOfMonth: 26,
      monthlyPayment: simMode === 'by_installment' ? fixedInstallment : calculation.monthlyPayment,
      totalInterest: totalInterestOrProfit,
      totalInsurance: totalInsuranceCost,
      totalCost: globalTotalAmount,
      status: 'active',
      accountType: 'ccp',
      schedule: calculation.schedule,
    });
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-400" />
          <span>{lang === 'fr' ? 'Simulateur de Crédit Bancaire Algérie' : 'محاكي القروض في الجزائر'}</span>
        </h2>
        <p className="text-xs text-slate-400">
          {lang === 'fr' 
            ? 'Calcul du montant global du prêt à partir d’une échéance fixe, d’une durée fixe et d’un taux fixe' 
            : 'معرفة المبلغ الإجمالي ورأس مال القرض انطلاقاً من قسط ثابت ومدة ثابتة وفائدة ثابتة'}
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="p-1 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-2 gap-1 text-xs">
        <button
          onClick={() => setSimMode('by_installment')}
          className={`py-2 px-3 rounded-xl font-bold transition flex items-center justify-center gap-1.5 ${
            simMode === 'by_installment'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>{lang === 'fr' ? 'Échéancier & Taux Fixes' : 'قسط ثابت ونسبة ثابتة'}</span>
        </button>

        <button
          onClick={() => setSimMode('by_principal')}
          className={`py-2 px-3 rounded-xl font-bold transition flex items-center justify-center gap-1.5 ${
            simMode === 'by_principal'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>{lang === 'fr' ? 'À partir du Montant' : 'انطلاقاً من رأس المال'}</span>
        </button>
      </div>

      {/* Category Selection Tabs */}
      <div className="space-y-1.5">
        <label className="text-xs text-slate-300 font-semibold block">
          {lang === 'fr' ? 'Type de Financement en Algérie' : 'نوع التمويل البنكي'}
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {(Object.keys(LOAN_CATEGORIES) as LoanCategory[]).map(catKey => {
            const cat = LOAN_CATEGORIES[catKey];
            const isSelected = category === catKey;

            return (
              <button
                key={catKey}
                onClick={() => handleCategoryChange(catKey)}
                className={`p-2.5 rounded-xl border text-left transition-all relative ${
                  isSelected
                    ? 'bg-emerald-950/80 border-emerald-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    cat.isBonified 
                      ? 'bg-amber-500/20 text-amber-300' 
                      : cat.isIslamic 
                        ? 'bg-teal-500/20 text-teal-300' 
                        : 'bg-slate-800 text-slate-300'
                  }`}>
                    {cat.badge}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <h4 className="text-xs font-bold text-white mt-1 leading-tight">
                  {lang === 'fr' ? cat.name : cat.nameAr}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Taux indicatif : {cat.defaultRate}%
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inputs Card (Échéancier fixe + Durée fixe + Taux fixe) */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
        {simMode === 'by_installment' ? (
          /* Mode: Échéancier fixe */
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-200 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>1. {lang === 'fr' ? 'Échéance Fixe Mensuelle (DZD)' : 'القسط الشهري الثابت (د.ج)'}</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="1000"
                  min="2000"
                  max="500000"
                  value={fixedInstallment}
                  onChange={(e) => setFixedInstallment(Math.max(1000, Number(e.target.value)))}
                  className="w-32 text-right p-1.5 rounded-lg bg-slate-950 border border-emerald-500/50 text-emerald-400 font-mono font-extrabold text-sm focus:outline-none focus:border-emerald-400"
                />
                <span className="text-xs text-slate-400 font-mono">DZD</span>
              </div>
            </div>

            <input
              type="range"
              min="5000"
              max="150000"
              step="2500"
              value={fixedInstallment}
              onChange={(e) => setFixedInstallment(Number(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {[15000, 25000, 35000, 45000, 60000, 80000].map(amt => (
                <button
                  key={amt}
                  onClick={() => setFixedInstallment(amt)}
                  className={`text-[10px] px-2 py-1 rounded-lg border transition ${
                    fixedInstallment === amt 
                      ? 'bg-emerald-600 border-emerald-500 text-white font-bold' 
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {formatDZD(amt)}/mois
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Mode: Montant du prêt */
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-200 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>1. {lang === 'fr' ? 'Montant Emprunté (DZD)' : 'مبلغ القرض (د.ج)'}</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="100000"
                  min="200000"
                  max="25000000"
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(100000, Number(e.target.value)))}
                  className="w-36 text-right p-1.5 rounded-lg bg-slate-950 border border-emerald-500/50 text-emerald-400 font-mono font-extrabold text-sm focus:outline-none focus:border-emerald-400"
                />
                <span className="text-xs text-slate-400 font-mono">DZD</span>
              </div>
            </div>

            <input
              type="range"
              min="300000"
              max="15000000"
              step="100000"
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {[1000000, 2000000, 4000000, 6000000, 8000000, 10000000].map(amt => (
                <button
                  key={amt}
                  onClick={() => setPrincipal(amt)}
                  className={`text-[10px] px-2 py-1 rounded-lg border transition ${
                    principal === amt 
                      ? 'bg-emerald-600 border-emerald-500 text-white font-bold' 
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {(amt / 1000000).toFixed(amt % 1000000 === 0 ? 0 : 1)} M DZD
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 2. Durée fixe */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-slate-200 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>2. {lang === 'fr' ? 'Durée Fixe' : 'المدة الثابتة'}</span>
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={LOAN_CATEGORIES[category].minDurationYears}
                max={LOAN_CATEGORIES[category].maxDurationYears}
                value={durationYears}
                onChange={(e) => setDurationYears(Math.max(1, Number(e.target.value)))}
                className="w-16 text-center p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold text-sm focus:outline-none focus:border-emerald-500"
              />
              <span className="text-xs text-slate-300 font-medium">{lang === 'fr' ? 'ans' : 'سنوات'} ({totalMonths} traites)</span>
            </div>
          </div>

          <input
            type="range"
            min={LOAN_CATEGORIES[category].minDurationYears}
            max={LOAN_CATEGORIES[category].maxDurationYears}
            step="1"
            value={durationYears}
            onChange={(e) => setDurationYears(Number(e.target.value))}
            className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
          />

          <div className="flex gap-1.5">
            {[3, 5, 10, 15, 20, 25, 30].filter(y => y >= LOAN_CATEGORIES[category].minDurationYears && y <= LOAN_CATEGORIES[category].maxDurationYears).map(y => (
              <button
                key={y}
                onClick={() => setDurationYears(y)}
                className={`text-[10px] px-2 py-0.5 rounded border ${
                  durationYears === y ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {y} ans
              </button>
            ))}
          </div>
        </div>

        {/* 3. Taux fixe & Assurance */}
        <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] text-slate-200 font-bold block mb-1">
              3. {isIslamic ? 'Marge Fixe (%)' : 'Taux d’intérêt Fixe (%)'}
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.05"
                min="0.1"
                max="20"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full text-xs p-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold focus:outline-none focus:border-emerald-500"
              />
              <span className="text-xs text-slate-400">%</span>
            </div>
          </div>

          <div>
            <label className="text-[11px] text-slate-200 font-bold block mb-1">
              4. Assurance Fixe (%)
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.05"
                min="0"
                max="2"
                value={insuranceRate}
                onChange={(e) => setInsuranceRate(Number(e.target.value))}
                className="w-full text-xs p-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold focus:outline-none focus:border-emerald-500"
              />
              <span className="text-xs text-slate-400">%</span>
            </div>
          </div>
        </div>

        {/* Banque algérienne */}
        <div>
          <label className="text-[11px] text-slate-300 font-medium block mb-1">
            {lang === 'fr' ? 'Banque en Algérie' : 'البنك الجزائري'}
          </label>
          <select
            value={selectedBankId}
            onChange={(e) => setSelectedBankId(e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
          >
            {ALGERIAN_BANKS.map(b => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.fullName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* RESULTATS MAJEURS : MONTANT GLOBAL DU PRÊT */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 border-2 border-emerald-500/50 shadow-2xl space-y-4">
        {/* Banner with Global Total */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-extrabold text-emerald-400 tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>{lang === 'fr' ? 'Montant Global Total du Prêt' : 'المبلغ الإجمالي للقرض (المسدد)'}</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {totalMonths} traites × {formatDZD(activeMonthlyPayment)}
            </span>
          </div>

          {/* Huge Global Total */}
          <div className="mt-2 p-3.5 rounded-2xl bg-slate-950/90 border border-emerald-600/50 shadow-inner">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-300 font-semibold">
                {lang === 'fr' ? 'Montant Global Total à Rembourser :' : 'المبلغ الإجمالي الكلي للتمويل :'}
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono tracking-tight mt-1">
              {formatDZD(globalTotalAmount)}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Formule exacte : <strong>{formatDZD(activeMonthlyPayment)} / mois</strong> × <strong>{totalMonths} mois</strong> ({durationYears} ans) au taux fixe de <strong>{interestRate}%</strong>.
            </p>
          </div>
        </div>

        {/* Visual Composition Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>{lang === 'fr' ? 'Répartition du Montant Global :' : 'توزيع المبلغ الإجمالي :'}</span>
            <span className="text-emerald-400 font-bold">{formatDZD(globalTotalAmount)}</span>
          </div>
          
          <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden flex">
            {/* Capital share */}
            <div 
              style={{ width: `${principalShare}%` }} 
              className="h-full bg-emerald-500 hover:opacity-90 transition-all"
              title={`Capital net : ${principalShare}%`}
            />
            {/* Interest share */}
            <div 
              style={{ width: `${interestShare}%` }} 
              className="h-full bg-amber-500 hover:opacity-90 transition-all"
              title={`Intérêts / Marge : ${interestShare}%`}
            />
            {/* Insurance share */}
            <div 
              style={{ width: `${insuranceShare}%` }} 
              className="h-full bg-sky-500 hover:opacity-90 transition-all"
              title={`Assurance : ${insuranceShare}%`}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 flex-wrap gap-1">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Capital net ({principalShare}%)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              {isIslamic ? 'Marge fixe' : 'Intérêts fixes'} ({interestShare}%)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              Assurance ({insuranceShare}%)
            </span>
          </div>
        </div>

        {/* Detailed Financial Breakdown Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-2 border-t border-emerald-900/40">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-500/30">
            <span className="text-[10px] text-slate-400 block font-semibold">
              {lang === 'fr' ? 'Capital Net Emprunté' : 'رأس المال المقترض الصافي'}
            </span>
            <span className="text-base font-black text-emerald-400 font-mono block mt-0.5">
              {formatDZD(effectivePrincipal)}
            </span>
            <span className="text-[10px] text-slate-500">Montant débloqué par la banque</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-semibold">
              {isIslamic ? 'Marge Bénéficiaire Fixe' : 'Coût Total des Intérêts'}
            </span>
            <span className="text-base font-black text-amber-400 font-mono block mt-0.5">
              {formatDZD(totalInterestOrProfit)}
            </span>
            <span className="text-[10px] text-slate-500">Au taux fixe de {interestRate}%</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-semibold">
              {lang === 'fr' ? 'Coût Total Assurance' : 'إجمالي التأمين'}
            </span>
            <span className="text-base font-black text-sky-400 font-mono block mt-0.5">
              {formatDZD(totalInsuranceCost)}
            </span>
            <span className="text-[10px] text-slate-500">Au taux fixe de {insuranceRate}%</span>
          </div>
        </div>

        {/* Required Income Analysis according to Bank of Algeria */}
        <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">
              {lang === 'fr' ? 'Revenu net mensuel exigé en Algérie :' : 'الدخل الصافي الشهري المطلوب في الجزائر :'}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMaxRatioPercent(30)}
                className={`text-[9px] px-1.5 py-0.5 rounded ${maxRatioPercent === 30 ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 bg-slate-800'}`}
              >
                Seuil 30%
              </button>
              <button
                onClick={() => setMaxRatioPercent(40)}
                className={`text-[9px] px-1.5 py-0.5 rounded ${maxRatioPercent === 40 ? 'bg-amber-600 text-white font-bold' : 'text-slate-400 bg-slate-800'}`}
              >
                Seuil 40%
              </button>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-lg font-black text-white font-mono">
              {formatDZD(minRequiredIncome)}
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold">
              Pour une traite de {formatDZD(activeMonthlyPayment)}/mois
            </span>
          </div>
        </div>

        {/* Toggle Amortization Schedule Preview */}
        <button
          onClick={() => setShowSchedulePreview(!showSchedulePreview)}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition"
        >
          <span className="flex items-center gap-1.5 font-bold">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>{lang === 'fr' ? 'Aperçu de l’échéancier mois par mois' : 'معاينة جدول الأقساط شهراً بشهر'}</span>
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showSchedulePreview ? 'rotate-180' : ''}`} />
        </button>

        {/* Schedule preview box */}
        {showSchedulePreview && (
          <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden text-xs max-h-60 overflow-y-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400 text-[10px] uppercase border-b border-slate-800 sticky top-0">
                <tr>
                  <th className="py-2 px-2.5">N°</th>
                  <th className="py-2 px-2">Traite Fixe</th>
                  <th className="py-2 px-2">Capital</th>
                  <th className="py-2 px-2">Intérêt</th>
                  <th className="py-2 px-2.5 text-right">Restant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {calculation.schedule.slice(0, 15).map(item => (
                  <tr key={item.installmentNumber} className="hover:bg-slate-900/50">
                    <td className="py-1.5 px-2.5 text-slate-400">{item.installmentNumber}</td>
                    <td className="py-1.5 px-2 font-bold text-emerald-400">{formatDZD(item.totalPayment)}</td>
                    <td className="py-1.5 px-2 text-slate-300">{formatDZD(item.principalPayment)}</td>
                    <td className="py-1.5 px-2 text-amber-400">{formatDZD(item.interestPayment)}</td>
                    <td className="py-1.5 px-2.5 text-right text-slate-400">{formatDZD(item.remainingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {calculation.schedule.length > 15 && (
              <p className="p-2 text-center text-[10px] text-slate-500 bg-slate-900/60">
                Affichage des 15 premières traites sur {totalMonths} au total.
              </p>
            )}
          </div>
        )}

        {/* Button to save in active loans */}
        <button
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg active:scale-[0.98] transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{lang === 'fr' ? 'Enregistrer ce Prêt dans Mes Prêts' : 'حفظ وإضافة إلى قروضي'}</span>
        </button>
      </div>

      {/* Comparison Across Algerian Banks */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider px-1">
          {simMode === 'by_installment' 
            ? (lang === 'fr' ? `Montant Prêté par Banque pour ${formatDZD(fixedInstallment)}/mois` : `مبلغ القرض الممنوح حسب البنك لنفس القسط`)
            : (lang === 'fr' ? 'Comparatif des Mensualités par Banque' : 'مقارنة بين البنوك في الجزائر')}
        </h3>
        
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Banque</th>
                  <th className="py-2.5 px-2">Type</th>
                  <th className="py-2.5 px-2">Taux Fixe</th>
                  <th className="py-2.5 px-3 text-right">
                    {simMode === 'by_installment' ? 'Capital Prêté (DZD)' : 'Mensualité'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {comparisonList.slice(0, 6).map(({ bank, rate, monthly, principalGranted }) => (
                  <tr key={bank.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-black text-white shrink-0"
                          style={{ backgroundColor: bank.color }}
                        >
                          {bank.shortName.slice(0, 3)}
                        </span>
                        <span className="font-semibold text-white truncate max-w-[110px]">{bank.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-[10px] text-slate-400">
                      {bank.type === 'islamic' ? 'Islamique' : 'Publique'}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-slate-300">
                      {rate.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-400 font-mono">
                      {simMode === 'by_installment' ? formatDZD(principalGranted) : formatDZD(monthly)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
