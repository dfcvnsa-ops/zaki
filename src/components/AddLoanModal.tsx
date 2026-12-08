import React, { useState, useEffect } from 'react';
import { X, PlusCircle, Check, DollarSign, Calendar, TrendingDown, CheckCircle2, Clock } from 'lucide-react';
import { BankLoan, PaymentScheduleItem } from '../types/loan';
import { ALGERIAN_BANKS } from '../data/banks';
import { formatDZD, parseDZDInput } from '../utils/loanCalculations';

interface AddLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLoan: (loan: BankLoan) => void;
  lang: 'fr' | 'ar';
}

export const AddLoanModal: React.FC<AddLoanModalProps> = ({
  isOpen,
  onClose,
  onAddLoan,
  lang,
}) => {
  // 1. Montant de l'échéancier fixe (accepte les virgules ex: "35000,50")
  const [monthlyPaymentInput, setMonthlyPaymentInput] = useState<string>('35000');
  
  // 2. Le nombre d'années
  const [durationYears, setDurationYears] = useState<number>(20);
  
  // 3. Montant déjà payé & 4. Le reste
  const [paidAmountInput, setPaidAmountInput] = useState<string>('700000');
  const [remainingAmountInput, setRemainingAmountInput] = useState<string>('7700000');

  // Payer à partir d'une date
  const [useDateForPayments, setUseDateForPayments] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 2); // 2 years ago default
    return d.toISOString().split('T')[0];
  });
  const [paidUntilDate, setPaidUntilDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0]; // today
  });

  // Secondary details
  const [title, setTitle] = useState('');
  const [bankId, setBankId] = useState('cnep');
  const [paymentDay, setPaymentDay] = useState(26);
  const [accountType, setAccountType] = useState<'ccp' | 'bank_account'>('ccp');

  const monthlyPayment = parseDZDInput(monthlyPaymentInput);
  const totalMonths = Math.max(1, durationYears * 12);
  const totalLoanCost = monthlyPayment * totalMonths;

  // If using date to calculate payments
  useEffect(() => {
    if (useDateForPayments && startDate && paidUntilDate && monthlyPayment > 0) {
      const start = new Date(startDate);
      const until = new Date(paidUntilDate);
      
      const monthsDiff = Math.max(
        0,
        (until.getFullYear() - start.getFullYear()) * 12 + (until.getMonth() - start.getMonth()) + (until.getDate() >= paymentDay ? 1 : 0)
      );
      const cappedMonths = Math.min(totalMonths, monthsDiff);
      const computedPaid = Math.round(cappedMonths * monthlyPayment * 100) / 100;
      const computedRem = Math.max(0, Math.round((totalLoanCost - computedPaid) * 100) / 100);

      setPaidAmountInput(computedPaid.toString().replace('.', ','));
      setRemainingAmountInput(computedRem.toString().replace('.', ','));
    }
  }, [useDateForPayments, startDate, paidUntilDate, monthlyPayment, totalMonths, paymentDay, totalLoanCost]);

  // When monthly payment or duration changes, update remaining based on current paid amount
  const handleMonthlyChange = (valStr: string) => {
    setMonthlyPaymentInput(valStr);
    const m = parseDZDInput(valStr);
    const total = m * totalMonths;
    const currentPaid = parseDZDInput(paidAmountInput);
    const rem = Math.max(0, total - currentPaid);
    setRemainingAmountInput(rem.toString().replace('.', ','));
  };

  const handleDurationChange = (years: number) => {
    const safeY = Math.max(1, years);
    setDurationYears(safeY);
    const total = monthlyPayment * safeY * 12;
    const currentPaid = parseDZDInput(paidAmountInput);
    const rem = Math.max(0, total - currentPaid);
    setRemainingAmountInput(rem.toString().replace('.', ','));
  };

  // When paid amount changes manually
  const handlePaidAmountChange = (valStr: string) => {
    setPaidAmountInput(valStr);
    const paid = parseDZDInput(valStr);
    const rem = Math.max(0, totalLoanCost - paid);
    setRemainingAmountInput(rem.toString().replace('.', ','));
  };

  // When remaining amount changes manually
  const handleRemainingAmountChange = (valStr: string) => {
    setRemainingAmountInput(valStr);
    const rem = parseDZDInput(valStr);
    const paid = Math.max(0, totalLoanCost - rem);
    setPaidAmountInput(paid.toString().replace('.', ','));
  };

  if (!isOpen) return null;

  const currentPaid = parseDZDInput(paidAmountInput);
  const currentRem = parseDZDInput(remainingAmountInput);

  const paidMonthsCount = monthlyPayment > 0 
    ? Math.min(totalMonths, Math.round(currentPaid / monthlyPayment))
    : 0;
  const remainingMonthsCount = totalMonths - paidMonthsCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (monthlyPayment <= 0) {
      alert(lang === 'fr' ? "Veuillez saisir un montant d'échéancier valide." : "يرجى إدخال مبلغ قسط صحيح.");
      return;
    }

    const baseStart = useDateForPayments && startDate ? new Date(startDate) : new Date();
    if (!useDateForPayments) {
      // Offset start date according to paid installments
      const startYear = baseStart.getFullYear() - Math.floor(paidMonthsCount / 12);
      const startMonth = baseStart.getMonth() - (paidMonthsCount % 12);
      baseStart.setFullYear(startYear);
      baseStart.setMonth(startMonth);
    }

    const schedule: PaymentScheduleItem[] = [];

    for (let i = 1; i <= totalMonths; i++) {
      const dueDate = new Date(baseStart.getFullYear(), baseStart.getMonth() + i - 1, paymentDay);
      const isPaid = i <= paidMonthsCount;
      const rem = Math.max(0, Math.round((totalMonths - i) * monthlyPayment * 100) / 100);

      schedule.push({
        installmentNumber: i,
        dueDate: dueDate.toISOString().split('T')[0],
        principalPayment: Math.round(monthlyPayment * 0.85 * 100) / 100,
        interestPayment: Math.round(monthlyPayment * 0.15 * 100) / 100,
        insurancePayment: 0,
        totalPayment: monthlyPayment,
        remainingBalance: rem,
        isPaid,
        paidDate: isPaid ? dueDate.toISOString().split('T')[0] : undefined,
        paymentMethod: accountType === 'ccp' ? 'ccp_baridimob' : 'virement_bancaire',
      });
    }

    const selectedBank = ALGERIAN_BANKS.find(b => b.id === bankId);
    const defaultTitle = `${selectedBank?.shortName || 'Prêt'} (${formatDZD(monthlyPayment)}/mois)`;

    const newLoan: BankLoan = {
      id: `loan-${Date.now()}`,
      title: title || defaultTitle,
      bankId,
      category: 'immobilier_standard',
      principalAmount: totalLoanCost,
      durationMonths: totalMonths,
      annualRate: 5.0,
      annualInsuranceRate: 0.35,
      startDate: baseStart.toISOString().split('T')[0],
      paymentDayOfMonth: paymentDay,
      monthlyPayment,
      totalInterest: Math.max(0, Math.round(totalLoanCost * 0.2 * 100) / 100),
      totalInsurance: 0,
      totalCost: totalLoanCost,
      status: remainingMonthsCount === 0 ? 'completed' : 'active',
      accountType,
      schedule,
    };

    onAddLoan(newLoan);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-white space-y-4 my-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-extrabold text-white">
              {lang === 'fr' ? 'Ajouter un Prêt Bancaire' : 'إضافة قرض بنكي'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-xl text-lg font-bold"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* BANQUE & INTITULÉ */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-300 font-bold block mb-1">
                Banque en Algérie
              </label>
              <select
                value={bankId}
                onChange={(e) => setBankId(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-semibold focus:outline-none focus:border-emerald-500"
              >
                {ALGERIAN_BANKS.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-bold block mb-1">
                Nom du prêt (facultatif)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Logement CNEP, Auto BNA"
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* 1. MONTANT DE L'ÉCHÉANCIER FIXE (Accepte les virgules) */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/50 space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <label className="text-slate-200 font-black text-xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>1. {lang === 'fr' ? 'Montant de l’échéancier fixe' : 'مبلغ القسط الشهري الثابت'}</span>
              </label>
              <span className="text-[10px] text-emerald-400 font-bold font-mono">DZD / mois (virgule acceptée)</span>
            </div>

            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                required
                value={monthlyPaymentInput}
                onChange={(e) => handleMonthlyChange(e.target.value)}
                placeholder="Ex: 35000 ou 28750,50"
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-emerald-400 font-mono font-black text-base focus:outline-none focus:border-emerald-500"
              />
            </div>
            <p className="text-[10px] text-slate-400">
              Accepte les centimes avec virgule (ex: <strong>35 250,50 DZD</strong>).
            </p>
          </div>

          {/* 2. LE NOMBRE D'ANNÉES */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-sky-500/40 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-slate-200 font-black text-xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                <span>2. {lang === 'fr' ? 'Le nombre d’années' : 'عدد السنوات'}</span>
              </label>
              <span className="text-[10px] text-sky-400 font-mono font-bold">{totalMonths} mois au total</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="40"
                required
                value={durationYears}
                onChange={(e) => handleDurationChange(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sky-300 font-black text-base focus:outline-none focus:border-sky-500"
              />
              <span className="text-sm font-bold text-slate-300 font-mono">ans</span>
            </div>

            <div className="flex gap-1.5 pt-1">
              {[5, 10, 15, 20, 25, 30].map(yr => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => handleDurationChange(yr)}
                  className={`text-[10px] px-2 py-0.5 rounded-lg border transition ${
                    durationYears === yr 
                      ? 'bg-sky-600 border-sky-500 text-white font-bold' 
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {yr} ans
                </button>
              ))}
            </div>
          </div>

          {/* OPTION : PAYER À PARTIR D'UNE DATE */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">
                  {lang === 'fr' ? 'Payer à partir d’une date' : 'تحديد الدفع انطلاقاً من تاريخ'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setUseDateForPayments(!useDateForPayments)}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition ${
                  useDateForPayments 
                    ? 'bg-emerald-600 border-emerald-500 text-white' 
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {useDateForPayments ? '✓ Activé' : 'Activer'}
              </button>
            </div>

            {useDateForPayments ? (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">
                    Date de début du prêt :
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">
                    Payé jusqu'au :
                  </label>
                  <input
                    type="date"
                    required
                    value={paidUntilDate}
                    onChange={(e) => setPaidUntilDate(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-emerald-400 font-mono font-bold text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-slate-400">
                Vous pouvez calculer automatiquement les montants payés en indiquant la date de début et jusqu'à quelle date vous avez payé.
              </p>
            )}
          </div>

          {/* 3. MONTANT DÉJÀ PAYÉ & 4. LE RESTE (Accepte les virgules) */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Montant déjà payé */}
            <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-600/40 space-y-1">
              <label className="text-[11px] font-black text-emerald-400 block">
                3. {lang === 'fr' ? 'Montant déjà payé' : 'المسدد'}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={paidAmountInput}
                onChange={(e) => handlePaidAmountChange(e.target.value)}
                placeholder="Ex: 700000,00"
                className="w-full p-2 rounded-xl bg-slate-950 border border-slate-700 text-emerald-300 font-mono font-bold text-xs focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-slate-400 block">
                Soit <strong>{paidMonthsCount}</strong> traites payées
              </span>
            </div>

            {/* Le reste */}
            <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-600/40 space-y-1">
              <label className="text-[11px] font-black text-amber-400 block">
                4. {lang === 'fr' ? 'Le Reste à payer' : 'المتبقي'}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={remainingAmountInput}
                onChange={(e) => handleRemainingAmountChange(e.target.value)}
                placeholder="Ex: 7700000,00"
                className="w-full p-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono font-bold text-xs focus:outline-none focus:border-amber-500"
              />
              <span className="text-[10px] text-slate-400 block">
                Soit <strong>{remainingMonthsCount}</strong> traites restantes
              </span>
            </div>
          </div>

          {/* RÉSUMÉ DU MONTANT GLOBAL */}
          <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1 text-[11px]">
            <div className="flex justify-between text-slate-300">
              <span>Montant global total :</span>
              <strong className="text-white font-mono">{formatDZD(totalLoanCost)}</strong>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Formule :</span>
              <span>{formatDZD(monthlyPayment)}/mois × {totalMonths} mois</span>
            </div>
          </div>

          {/* Jour du prélèvement & Compte */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-slate-400 text-[10px] block mb-1">
                Jour de prélèvement du mois
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={paymentDay}
                onChange={(e) => setPaymentDay(Number(e.target.value))}
                className="w-full p-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-slate-400 text-[10px] block mb-1">
                Compte prélevé
              </label>
              <select
                value={accountType}
                onChange={(e: any) => setAccountType(e.target.value)}
                className="w-full p-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="ccp">Compte CCP / Baridimob</option>
                <option value="bank_account">Compte Bancaire</option>
              </select>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
            >
              {lang === 'fr' ? 'Annuler' : 'إلغاء'}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg active:scale-95 transition flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{lang === 'fr' ? 'Enregistrer le Prêt' : 'حفظ القرض'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
