import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Trash2, 
  Plus, 
  Edit3, 
  Check, 
  AlertTriangle, 
  Calendar, 
  DollarSign, 
  CheckCircle2,
  TrendingDown,
  Clock
} from 'lucide-react';
import { BankLoan, PaymentScheduleItem } from '../types/loan';
import { ALGERIAN_BANKS } from '../data/banks';
import { formatDZD, parseDZDInput } from '../utils/loanCalculations';

interface ManageLoanTabProps {
  loans: BankLoan[];
  currentLoan: BankLoan | undefined;
  onSelectLoanId: (id: string) => void;
  onUpdateLoan: (updatedLoan: BankLoan) => void;
  onDeleteLoan: (loanId: string) => void;
  onOpenAddLoan: () => void;
  lang: 'fr' | 'ar';
}

export const ManageLoanTab: React.FC<ManageLoanTabProps> = ({
  loans,
  currentLoan,
  onSelectLoanId,
  onUpdateLoan,
  onDeleteLoan,
  onOpenAddLoan,
  lang,
}) => {
  const [loanToDelete, setLoanToDelete] = useState<BankLoan | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Edit form state: The 4 exact fields requested with decimal comma support
  const [title, setTitle] = useState(currentLoan?.title || '');
  const [bankId, setBankId] = useState(currentLoan?.bankId || 'cnep');
  const [monthlyPaymentInput, setMonthlyPaymentInput] = useState<string>('35000');
  const [durationYears, setDurationYears] = useState((currentLoan?.durationMonths || 240) / 12);
  const [paidAmountInput, setPaidAmountInput] = useState<string>('0');
  const [remainingAmountInput, setRemainingAmountInput] = useState<string>('0');
  const [paymentDay, setPaymentDay] = useState(currentLoan?.paymentDayOfMonth || 26);
  const [accountType, setAccountType] = useState<'ccp' | 'bank_account'>(currentLoan?.accountType || 'ccp');

  // Payer à partir d'une date
  const [useDateForPayments, setUseDateForPayments] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<string>(() => currentLoan?.startDate || new Date().toISOString().split('T')[0]);
  const [paidUntilDate, setPaidUntilDate] = useState<string>(() => new Date().toISOString().split('T')[0]);

  const monthlyPayment = parseDZDInput(monthlyPaymentInput);
  const totalMonths = Math.max(1, durationYears * 12);
  const totalLoanCost = monthlyPayment * totalMonths;

  // Sync state when currentLoan changes
  useEffect(() => {
    if (currentLoan) {
      setTitle(currentLoan.title);
      setBankId(currentLoan.bankId);
      setMonthlyPaymentInput(currentLoan.monthlyPayment.toString().replace('.', ','));
      setDurationYears(currentLoan.durationMonths / 12);
      
      const paid = currentLoan.schedule.filter(s => s.isPaid).reduce((acc, i) => acc + i.totalPayment, 0);
      const rem = currentLoan.schedule.filter(s => !s.isPaid).reduce((acc, i) => acc + i.totalPayment, 0);
      setPaidAmountInput(paid.toString().replace('.', ','));
      setRemainingAmountInput((rem > 0 ? rem : Math.max(0, currentLoan.monthlyPayment * currentLoan.durationMonths - paid)).toString().replace('.', ','));
      setPaymentDay(currentLoan.paymentDayOfMonth);
      setAccountType(currentLoan.accountType);
      setStartDate(currentLoan.startDate || new Date().toISOString().split('T')[0]);
    }
  }, [currentLoan]);

  // When date mode is active, recalculate paid & remaining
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

  const handleMonthlyChange = (valStr: string) => {
    setMonthlyPaymentInput(valStr);
    const m = parseDZDInput(valStr);
    const total = m * totalMonths;
    const currentPaid = parseDZDInput(paidAmountInput);
    setRemainingAmountInput(Math.max(0, total - currentPaid).toString().replace('.', ','));
  };

  const handleDurationChange = (years: number) => {
    const safeY = Math.max(1, years);
    setDurationYears(safeY);
    const total = monthlyPayment * safeY * 12;
    const currentPaid = parseDZDInput(paidAmountInput);
    setRemainingAmountInput(Math.max(0, total - currentPaid).toString().replace('.', ','));
  };

  const handlePaidAmountChange = (valStr: string) => {
    setPaidAmountInput(valStr);
    const paid = parseDZDInput(valStr);
    setRemainingAmountInput(Math.max(0, totalLoanCost - paid).toString().replace('.', ','));
  };

  const handleRemainingAmountChange = (valStr: string) => {
    setRemainingAmountInput(valStr);
    const rem = parseDZDInput(valStr);
    setPaidAmountInput(Math.max(0, totalLoanCost - rem).toString().replace('.', ','));
  };

  const currentPaid = parseDZDInput(paidAmountInput);
  const paidMonthsCount = monthlyPayment > 0 
    ? Math.min(totalMonths, Math.round(currentPaid / monthlyPayment))
    : 0;
  const remainingMonthsCount = totalMonths - paidMonthsCount;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLoan || monthlyPayment <= 0) return;

    const baseStart = useDateForPayments && startDate ? new Date(startDate) : new Date(currentLoan.startDate || new Date());
    if (!useDateForPayments) {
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

    const updated: BankLoan = {
      ...currentLoan,
      title: title || currentLoan.title,
      bankId,
      principalAmount: totalLoanCost,
      monthlyPayment,
      durationMonths: totalMonths,
      paymentDayOfMonth: paymentDay,
      accountType,
      schedule,
      totalCost: totalLoanCost,
      status: remainingMonthsCount === 0 ? 'completed' : 'active',
      startDate: baseStart.toISOString().split('T')[0],
    };

    onUpdateLoan(updated);
    setIsEditing(false);
  };

  return (
    <div className="space-y-4 pb-20 animate-in fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            {lang === 'fr' ? 'Configuration des Prêts' : 'إعدادات وإدارة القرض'}
          </h2>
          <p className="text-xs text-slate-400">
            {lang === 'fr' ? 'Échéancier fixe, nombre d’années, montants payés et reste' : 'القسط الثابت، عدد السنوات، المبالغ المسددة والمتبقي'}
          </p>
        </div>

        <button
          onClick={onOpenAddLoan}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'fr' ? 'Nouveau Prêt' : 'قرض جديد'}</span>
        </button>
      </div>

      {/* Loan Cards */}
      <div className="space-y-3">
        {loans.map(loan => {
          const bank = ALGERIAN_BANKS.find(b => b.id === loan.bankId) || ALGERIAN_BANKS[0];
          const isSelected = currentLoan?.id === loan.id;
          const paidCount = loan.schedule.filter(s => s.isPaid).length;
          const totalCount = loan.durationMonths;

          return (
            <div
              key={loan.id}
              className={`p-4 rounded-3xl border transition ${
                isSelected 
                  ? 'bg-slate-900 border-emerald-500/70 shadow-xl' 
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div 
                  onClick={() => onSelectLoanId(loan.id)}
                  className="flex items-start gap-3 flex-1 cursor-pointer"
                >
                  <div 
                    className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-white text-xs shrink-0 shadow"
                    style={{ backgroundColor: bank.color }}
                  >
                    {bank.shortName}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{loan.title}</h3>
                    <p className="text-xs text-slate-400">{bank.fullName}</p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-300">
                      <span>Échéancier : <strong className="text-emerald-400">{formatDZD(loan.monthlyPayment)}</strong>/mois</span>
                      <span>•</span>
                      <span>{loan.durationMonths / 12} ans</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      onSelectLoanId(loan.id);
                      setIsEditing(true);
                    }}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                    title="Modifier ce prêt"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setLoanToDelete(loan)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                    title="Supprimer ce prêt"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isSelected && (
                <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-emerald-400 font-semibold">✓ Prêt actuellement sous surveillance</span>
                  <span>{paidCount} / {totalCount} traites ({Math.round((paidCount / totalCount) * 100)}%)</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Edit Form Modal (4 Fields with Comma Support & Pay From Date) */}
      {isEditing && currentLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-white space-y-4 my-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-extrabold flex items-center gap-2 text-white">
                <Edit3 className="w-4 h-4 text-emerald-400" />
                <span>Modifier le Prêt Bancaire</span>
              </h3>
              <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              {/* Titre & Banque */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Banque</label>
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
                  <label className="text-slate-300 font-bold block mb-1">Nom du prêt</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* 1. MONTANT ÉCHÉANCIER FIXE (Accepte les virgules) */}
              <div className="p-3 rounded-2xl bg-slate-950 border border-emerald-500/40 space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-slate-200 font-black">1. Montant de l’échéancier fixe (DZD)</label>
                  <span className="text-emerald-400 font-mono text-[10px]">DZD / mois (virgule acceptée)</span>
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={monthlyPaymentInput}
                  onChange={(e) => handleMonthlyChange(e.target.value)}
                  placeholder="Ex: 35000 ou 28750,50"
                  className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* 2. NOMBRE DES ANNÉES */}
              <div className="p-3 rounded-2xl bg-slate-950 border border-sky-500/40 space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-slate-200 font-black">2. Le nombre des années</label>
                  <span className="text-sky-400 font-mono text-[10px]">{totalMonths} mois</span>
                </div>
                <input
                  type="number"
                  min="1"
                  max="40"
                  required
                  value={durationYears}
                  onChange={(e) => handleDurationChange(Number(e.target.value))}
                  className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-sky-300 font-bold text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* OPTION : PAYER À PARTIR D'UNE DATE */}
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Payer à partir d’une date</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setUseDateForPayments(!useDateForPayments)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition ${
                      useDateForPayments 
                        ? 'bg-emerald-600 border-emerald-500 text-white' 
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {useDateForPayments ? '✓ Activé' : 'Activer'}
                  </button>
                </div>

                {useDateForPayments && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Date de début :</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Payé jusqu'au :</label>
                      <input
                        type="date"
                        value={paidUntilDate}
                        onChange={(e) => setPaidUntilDate(e.target.value)}
                        className="w-full p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-emerald-400 font-mono font-bold text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 3. MONTANTS DÉJÀ PAYÉS & 4. LE RESTE */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-600/40 space-y-1">
                  <label className="text-[11px] font-black text-emerald-400 block">3. Montant Déjà Payé</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={paidAmountInput}
                    onChange={(e) => handlePaidAmountChange(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-slate-700 text-emerald-300 font-mono font-bold text-xs"
                  />
                  <span className="text-[10px] text-slate-400 block">{paidMonthsCount} traites</span>
                </div>

                <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-600/40 space-y-1">
                  <label className="text-[11px] font-black text-amber-400 block">4. Le Reste à Payer</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={remainingAmountInput}
                    onChange={(e) => handleRemainingAmountChange(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono font-bold text-xs"
                  />
                  <span className="text-[10px] text-slate-400 block">{remainingMonthsCount} traites</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg"
                >
                  Sauvegarder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {loanToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-rose-800/60 p-5 shadow-2xl text-white space-y-4">
            <div className="flex items-center gap-2.5 text-rose-400">
              <div className="w-10 h-10 rounded-2xl bg-rose-950/80 border border-rose-800 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Supprimer ce prêt ?</h3>
                <span className="text-[11px] text-slate-400">Action irréversible</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <p className="font-bold text-white">{loanToDelete.title}</p>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Échéancier :</span>
                <span className="text-emerald-400 font-mono">{formatDZD(loanToDelete.monthlyPayment)} / mois</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setLoanToDelete(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  onDeleteLoan(loanToDelete.id);
                  setLoanToDelete(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
