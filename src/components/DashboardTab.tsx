import React, { useState } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar, 
  PlusCircle, 
  Calculator, 
  Clock, 
  Wallet, 
  Check, 
  ChevronRight, 
  ArrowUpRight, 
  Building2, 
  Sparkles,
  TrendingDown,
  CreditCard,
  Receipt,
  ShieldCheck
} from 'lucide-react';
import { BankLoan, PaymentScheduleItem, UserFinancialProfile } from '../types/loan';
import { formatDZD } from '../utils/loanCalculations';
import { ALGERIAN_BANKS } from '../data/banks';

interface DashboardTabProps {
  loans: BankLoan[];
  userProfile: UserFinancialProfile;
  lang: 'fr' | 'ar';
  onNavigate: (tab: any) => void;
  onOpenAddLoan: () => void;
  onOpenProfile: () => void;
  onSelectLoan: (loan: BankLoan) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  loans,
  userProfile,
  lang,
  onNavigate,
  onOpenAddLoan,
  onOpenProfile,
  onSelectLoan,
}) => {
  const [selectedLoanFilter, setSelectedLoanFilter] = useState<string>('all');

  const activeLoans = selectedLoanFilter === 'all' 
    ? loans 
    : loans.filter(l => l.id === selectedLoanFilter);

  // Compute key totals
  const totalPrincipal = activeLoans.reduce((acc, l) => acc + l.principalAmount, 0);

  // Remaining debt: sum of remaining balance of unpaid items
  const totalRemaining = activeLoans.reduce((acc, l) => {
    const unpaid = l.schedule.filter(s => !s.isPaid);
    if (unpaid.length === 0) return acc;
    return acc + (unpaid[0].remainingBalance + unpaid[0].principalPayment);
  }, 0);

  // Total paid so far
  const totalPaid = Math.max(0, totalPrincipal - totalRemaining);
  const paidPercent = totalPrincipal > 0 ? Math.round((totalPaid / totalPrincipal) * 100) : 0;

  // Total monthly installments
  const totalPaidInstallments = activeLoans.reduce((acc, l) => acc + l.schedule.filter(s => s.isPaid).length, 0);
  const totalRemainingInstallments = activeLoans.reduce((acc, l) => acc + l.schedule.filter(s => !s.isPaid).length, 0);
  const totalInstallmentsCount = totalPaidInstallments + totalRemainingInstallments;

  // Next upcoming payment alert
  const now = new Date();
  const upcomingPayments = activeLoans.flatMap(loan => {
    const nextUnpaid = loan.schedule.find(s => !s.isPaid);
    if (!nextUnpaid) return [];
    const dueDate = new Date(nextUnpaid.dueDate);
    const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return [{
      loan,
      scheduleItem: nextUnpaid,
      diffDays,
      isOverdue: diffDays < 0,
      isImminent: diffDays >= 0 && diffDays <= 7,
    }];
  }).sort((a, b) => new Date(a.scheduleItem.dueDate).getTime() - new Date(b.scheduleItem.dueDate).getTime());

  const primaryAlert = upcomingPayments[0];

  return (
    <div className="space-y-4 pb-20">
      {/* Loan Switcher (if multiple loans) */}
      {loans.length > 1 && (
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800 text-xs overflow-x-auto">
          <button
            onClick={() => setSelectedLoanFilter('all')}
            className={`py-1.5 px-3 rounded-xl font-bold transition shrink-0 ${
              selectedLoanFilter === 'all' 
                ? 'bg-emerald-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {lang === 'fr' ? 'Vue Globale (Tous les prêts)' : 'نظرة شاملة'}
          </button>
          {loans.map(loan => (
            <button
              key={loan.id}
              onClick={() => setSelectedLoanFilter(loan.id)}
              className={`py-1.5 px-3 rounded-xl font-semibold transition shrink-0 ${
                selectedLoanFilter === loan.id 
                  ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {loan.title.length > 18 ? loan.title.slice(0, 18) + '...' : loan.title}
            </button>
          ))}
        </div>
      )}

      {/* HERO SECTION: LE RESTE À PAYER & DÉJÀ PAYÉ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* CARTE 1: LE RESTE À PAYER (HIGHLIGHTED) */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-950/60 via-slate-900 to-slate-900 border-2 border-amber-500/40 p-4 sm:p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-amber-400" />
              <span>{lang === 'fr' ? 'Reste à Payer (Dû)' : 'المبلغ المتبقي للدفع'}</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-700/60 text-amber-300 font-bold">
              {totalRemainingInstallments} {lang === 'fr' ? 'traites restantes' : 'قسط متبقي'}
            </span>
          </div>

          <div className="mt-2.5">
            <h2 className="text-2xl sm:text-3xl font-black text-amber-300 font-mono tracking-tight">
              {formatDZD(totalRemaining)}
            </h2>
            <p className="text-[11px] text-slate-400 mt-1">
              Capital restant à rembourser à la banque.
            </p>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">
              {lang === 'fr' ? 'Part restante :' : 'النسبة المتبقية :'} <strong className="text-slate-200">{100 - paidPercent}%</strong>
            </span>
            <button
              onClick={() => onNavigate('schedule')}
              className="text-amber-400 hover:text-amber-300 font-bold text-xs flex items-center gap-1"
            >
              <span>{lang === 'fr' ? 'Voir échéances' : 'جدول الأقساط'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* CARTE 2: DÉJÀ PAYÉ (HIGHLIGHTED) */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-900 border-2 border-emerald-500/40 p-4 sm:p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{lang === 'fr' ? 'Déjà Payé (Remboursé)' : 'المبلغ المسدد بالفعل'}</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-bold">
              {totalPaidInstallments} {lang === 'fr' ? 'traites payées' : 'قسط مدفوع'}
            </span>
          </div>

          <div className="mt-2.5">
            <h2 className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono tracking-tight">
              {formatDZD(totalPaid)}
            </h2>
            <p className="text-[11px] text-slate-400 mt-1">
              Montant déjà déboursé avec succès.
            </p>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="text-slate-400">{lang === 'fr' ? 'Progression :' : 'نسبة التقدم :'}</span>
              <span className="text-emerald-400 font-extrabold">{paidPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${paidPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION ALERTES EN DIRECT */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Bell className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {lang === 'fr' ? 'Centre d’Alertes Prêts' : 'مركز التنبيهات والأقساط'}
              </h3>
              <p className="text-[10px] text-slate-400">
                {lang === 'fr' ? 'Rappels de prélèvements et traites bancaires en Algérie' : 'تنبيهات مواعيد السداد والخصم'}
              </p>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
            En direct
          </span>
        </div>

        {/* Main Alert Card */}
        {primaryAlert ? (
          <div className={`p-4 rounded-2xl border transition-all ${
            primaryAlert.isOverdue 
              ? 'bg-rose-950/40 border-rose-600/60 text-white' 
              : primaryAlert.isImminent 
                ? 'bg-amber-950/30 border-amber-500/50 text-white' 
                : 'bg-slate-950/70 border-slate-800 text-white'
          }`}>
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    primaryAlert.isOverdue 
                      ? 'bg-rose-600 text-white animate-pulse' 
                      : primaryAlert.isImminent 
                        ? 'bg-amber-500 text-slate-950 font-black' 
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}>
                    {primaryAlert.isOverdue 
                      ? '⚠️ Traite en retard' 
                      : primaryAlert.diffDays === 0 
                        ? '⏰ Prélèvement Aujourd’hui' 
                        : `Dans ${primaryAlert.diffDays} jours`}
                  </span>
                  <span className="text-xs font-bold text-slate-200">
                    {primaryAlert.loan.title}
                  </span>
                </div>

                <div className="flex items-baseline gap-2 pt-1">
                  <span className="text-xl font-extrabold text-emerald-400 font-mono">
                    {formatDZD(primaryAlert.scheduleItem.totalPayment, true)}
                  </span>
                  <span className="text-xs text-slate-400">
                    (Échéance n°{primaryAlert.scheduleItem.installmentNumber})
                  </span>
                </div>

                <p className="text-xs text-slate-300">
                  Prélèvement prévu le <strong className="text-white">{primaryAlert.scheduleItem.dueDate}</strong> sur votre {primaryAlert.loan.accountType === 'ccp' ? 'compte CCP Algérie Poste' : 'compte bancaire'}.
                </p>
              </div>

              {/* Action: Point as paid right here */}
              <button
                onClick={() => onSelectLoan(primaryAlert.loan)}
                className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition active:scale-95 shrink-0 flex items-center gap-1 mt-1"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>{lang === 'fr' ? 'Pointer Payé' : 'تأكيد السداد'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-800/40 flex items-center gap-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              {lang === 'fr' 
                ? 'Félicitations ! Toutes vos traites actuelles sont à jour et payées.' 
                : 'تهانينا ! جميع أقساطك الحالية مسددة بانتظام.'}
            </span>
          </div>
        )}

        {/* Helpful Algerian Banking Reminder Alerts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start gap-2">
            <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block text-[11px]">Rappel Domiciliation Paie :</strong>
              <span className="text-[11px] text-slate-400">
                Les salaires en Algérie sont virés entre le 20 et le 25 du mois. Veillez à laisser le solde pour le prélèvement.
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start gap-2">
            <Receipt className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block text-[11px]">Reçus Baridimob & CCP :</strong>
              <span className="text-[11px] text-slate-400">
                Conservez toujours les numéros de transaction ou talons de virement pour votre décharge bancaire.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS BAR */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        <button
          onClick={onOpenAddLoan}
          className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold flex flex-col items-center justify-center text-center gap-1 transition active:scale-98 shadow"
        >
          <div className="w-8 h-8 rounded-xl bg-emerald-600/30 flex items-center justify-center text-emerald-400">
            <PlusCircle className="w-4 h-4" />
          </div>
          <span className="text-[11px] mt-0.5">{lang === 'fr' ? 'Nouveau Prêt' : 'إضافة قرض'}</span>
        </button>

        <button
          onClick={() => onNavigate('schedule')}
          className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold flex flex-col items-center justify-center text-center gap-1 transition active:scale-98 shadow"
        >
          <div className="w-8 h-8 rounded-xl bg-amber-600/30 flex items-center justify-center text-amber-400">
            <Calendar className="w-4 h-4" />
          </div>
          <span className="text-[11px] mt-0.5">{lang === 'fr' ? 'Traites & Pointage' : 'تسجيل الأقساط'}</span>
        </button>

        <button
          onClick={() => onNavigate('simulator')}
          className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold flex flex-col items-center justify-center text-center gap-1 transition active:scale-98 shadow"
        >
          <div className="w-8 h-8 rounded-xl bg-sky-600/30 flex items-center justify-center text-sky-400">
            <Calculator className="w-4 h-4" />
          </div>
          <span className="text-[11px] mt-0.5">{lang === 'fr' ? 'Simulateur DZD' : 'المحاكي'}</span>
        </button>
      </div>

      {/* LISTE DES PRÊTS SUIVIS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            {lang === 'fr' ? 'Prêts sous Surveillance' : 'القروض المتابعة'} ({loans.length})
          </h3>
          <button
            onClick={() => onNavigate('loans')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-0.5"
          >
            <span>{lang === 'fr' ? 'Gérer les prêts' : 'إدارة القروض'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {loans.map(loan => {
            const bank = ALGERIAN_BANKS.find(b => b.id === loan.bankId) || ALGERIAN_BANKS[0];
            const paidItems = loan.schedule.filter(s => s.isPaid);
            const unpaidItems = loan.schedule.filter(s => !s.isPaid);
            const loanRemaining = unpaidItems.length > 0 
              ? (unpaidItems[0].remainingBalance + unpaidItems[0].principalPayment)
              : 0;
            const paidCount = paidItems.length;
            const totalCount = loan.durationMonths;
            const pct = Math.round((paidCount / totalCount) * 100);

            return (
              <div
                key={loan.id}
                onClick={() => onSelectLoan(loan)}
                className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-600/40 transition cursor-pointer active:scale-[0.99] shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-xs shrink-0"
                      style={{ backgroundColor: bank.color }}
                    >
                      {bank.shortName}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white leading-tight">
                        {loan.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {bank.fullName} • Mensualité : <strong className="text-emerald-400">{formatDZD(loan.monthlyPayment)}</strong>
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-slate-300 font-mono">
                    {pct}%
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs pt-2.5 border-t border-slate-800/80">
                  <div className="p-2 rounded-xl bg-slate-950/60">
                    <span className="text-[10px] text-slate-400 block font-semibold">{lang === 'fr' ? 'Déjà Payé' : 'المسدد'}</span>
                    <span className="font-bold text-emerald-400 font-mono">
                      {formatDZD(loan.principalAmount - loanRemaining)}
                    </span>
                    <span className="text-[9px] text-slate-500 block">{paidCount} traites</span>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-950/60">
                    <span className="text-[10px] text-slate-400 block font-semibold">{lang === 'fr' ? 'Reste à Payer' : 'المتبقي'}</span>
                    <span className="font-bold text-amber-400 font-mono">
                      {formatDZD(loanRemaining)}
                    </span>
                    <span className="text-[9px] text-slate-500 block">{totalCount - paidCount} traites</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
