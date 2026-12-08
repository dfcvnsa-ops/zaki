import React, { useState } from 'react';
import { 
  CreditCard, 
  Calendar, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle2, 
  AlertCircle, 
  Bell, 
  Check, 
  Receipt, 
  ChevronRight, 
  Building2, 
  Plus, 
  Trash2,
  CalendarCheck,
  DollarSign,
  Smartphone,
  Download
} from 'lucide-react';
import { BankLoan, PaymentScheduleItem } from '../types/loan';
import { formatDZD } from '../utils/loanCalculations';
import { ALGERIAN_BANKS } from '../data/banks';

interface LoanTrackerDashboardProps {
  loans: BankLoan[];
  currentLoan: BankLoan | undefined;
  onSelectLoanId: (id: string) => void;
  onNavigateToSchedule: () => void;
  onNavigateToManage: () => void;
  onMarkPaymentPaid: (loanId: string, installmentNumber: number, receiptData?: any) => void;
  onOpenInstallGuide?: () => void;
  lang: 'fr' | 'ar';
}

export const LoanTrackerDashboard: React.FC<LoanTrackerDashboardProps> = ({
  loans,
  currentLoan,
  onSelectLoanId,
  onNavigateToSchedule,
  onNavigateToManage,
  onMarkPaymentPaid,
  onOpenInstallGuide,
  lang,
}) => {
  const [quickPayItem, setQuickPayItem] = useState<PaymentScheduleItem | null>(null);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'ccp_baridimob' | 'virement_bancaire' | 'prelevement_auto'>('ccp_baridimob');

  if (!currentLoan) {
    return (
      <div className="text-center py-12 px-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
        <Building2 className="w-12 h-12 text-slate-600 mx-auto" />
        <h3 className="text-sm font-bold text-white">
          {lang === 'fr' ? 'Aucun prêt bancaire enregistré' : 'لا يوجد قرض مسجل'}
        </h3>
        <p className="text-xs text-slate-400">
          {lang === 'fr' ? 'Ajoutez votre crédit bancaire pour commencer le suivi.' : 'أضف قرضك البنكي لبدء المتابعة.'}
        </p>
        <button
          onClick={onNavigateToManage}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg"
        >
          {lang === 'fr' ? 'Enregistrer mon prêt' : 'تسجيل القرض'}
        </button>
      </div>
    );
  }

  const bank = ALGERIAN_BANKS.find(b => b.id === currentLoan.bankId) || ALGERIAN_BANKS[0];

  // Calculations for the 4 core metrics requested
  const totalMonths = currentLoan.durationMonths;
  const durationYears = totalMonths / 12;
  const monthlyInstallment = currentLoan.monthlyPayment;

  // Paid items
  const paidItems = currentLoan.schedule.filter(s => s.isPaid);
  const paidCount = paidItems.length;
  const paidAmount = paidItems.reduce((acc, item) => acc + item.totalPayment, 0);

  // Remaining items
  const unpaidItems = currentLoan.schedule.filter(s => !s.isPaid);
  const remainingCount = unpaidItems.length;
  const remainingAmount = unpaidItems.reduce((acc, item) => acc + item.totalPayment, 0);

  // Capital remaining
  const remainingCapital = unpaidItems.length > 0 
    ? (unpaidItems[0].remainingBalance + unpaidItems[0].principalPayment)
    : 0;

  // Years progress
  const yearsPaid = (paidCount / 12).toFixed(1);
  const yearsRemaining = (remainingCount / 12).toFixed(1);
  const percentCompleted = totalMonths > 0 ? Math.round((paidCount / totalMonths) * 100) : 0;
  const currentYearNumber = Math.min(durationYears, Math.floor(paidCount / 12) + 1);

  // Next upcoming payment alert
  const nextPayment = unpaidItems[0];
  const now = new Date();
  const nextDueDate = nextPayment ? new Date(nextPayment.dueDate) : null;
  const diffDays = nextDueDate 
    ? Math.ceil((nextDueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const isOverdue = diffDays !== null && diffDays < 0;
  const isImminent = diffDays !== null && diffDays >= 0 && diffDays <= 7;

  const handleConfirmQuickPay = () => {
    if (!nextPayment) return;
    onMarkPaymentPaid(currentLoan.id, nextPayment.installmentNumber, {
      paymentMethod,
      receiptNumber: receiptNumber || `REC-${Date.now().toString().slice(-6)}`,
      paidDate: new Date().toISOString().split('T')[0],
    });
    setQuickPayItem(null);
    setReceiptNumber('');
  };

  return (
    <div className="space-y-4 pb-20 animate-in fade-in">
      {/* Top Loan Picker (if user tracks multiple loans) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          <div 
            className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white text-xs shadow-md shrink-0"
            style={{ backgroundColor: bank.color }}
          >
            {bank.shortName}
          </div>
          <div className="min-w-0">
            {loans.length > 1 ? (
              <select
                value={currentLoan.id}
                onChange={(e) => onSelectLoanId(e.target.value)}
                className="text-sm font-bold bg-slate-900 border border-slate-700 text-white rounded-xl py-1 px-2 focus:outline-none focus:border-emerald-500"
              >
                {loans.map(l => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
            ) : (
              <h2 className="text-base font-extrabold text-white truncate">{currentLoan.title}</h2>
            )}
            <p className="text-[11px] text-slate-400 truncate">
              {bank.fullName} • Prélèvement le {currentLoan.paymentDayOfMonth} du mois
            </p>
          </div>
        </div>

        <button
          onClick={onNavigateToManage}
          className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold shrink-0"
          title="Modifier les paramètres du prêt"
        >
          {lang === 'fr' ? 'Modifier' : 'تعديل'}
        </button>
      </div>

      {/* 🚨 BANNIÈRE D'ALERTE EN DIRECT (PROCHAINE TRAITE) */}
      {nextPayment && (
        <div className={`p-4 rounded-3xl border-2 shadow-xl transition-all ${
          isOverdue 
            ? 'bg-rose-950/40 border-rose-600/70 text-white' 
            : isImminent 
              ? 'bg-amber-950/40 border-amber-500/70 text-white' 
              : 'bg-gradient-to-r from-emerald-950/60 to-slate-900 border-emerald-600/50 text-white'
        }`}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isOverdue 
                    ? 'bg-rose-600 text-white animate-pulse' 
                    : isImminent 
                      ? 'bg-amber-500 text-slate-950' 
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}>
                  {isOverdue 
                    ? '⚠️ Alerte Retard' 
                    : diffDays === 0 
                      ? '⏰ Échéance Aujourd’hui' 
                      : `Alerte : Dans ${diffDays} jours`}
                </span>
                <span className="text-xs text-slate-300 font-medium">
                  Échéance n°{nextPayment.installmentNumber} sur {totalMonths}
                </span>
              </div>

              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                  {formatDZD(nextPayment.totalPayment, true)}
                </span>
              </div>

              <p className="text-xs text-slate-300">
                Date de prélèvement prévue : <strong className="text-white">{nextPayment.dueDate}</strong>
                <span className="block text-[11px] text-slate-400">
                  Compte débité : {currentLoan.accountType === 'ccp' ? 'CCP Algérie Poste / Baridimob' : 'Compte bancaire'}
                </span>
              </p>
            </div>

            {/* Bouton de pointage rapide */}
            <button
              onClick={() => setQuickPayItem(nextPayment)}
              className="px-3.5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg transition active:scale-95 shrink-0 flex items-center gap-1.5 mt-1"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{lang === 'fr' ? 'Pointer Payé' : 'تسجيل الدفع'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 4 CARTES MAJEURES DU PRÊT :
          1. Montant de l'échéancier
          2. Nombre des années
          3. Montant déjà payé
          4. Montant restant */}
      <div className="grid grid-cols-2 gap-3">
        {/* CARTE 1 : MONTANT DE L'ÉCHÉANCIER */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {lang === 'fr' ? 'Montant de l’Échéancier' : 'مبلغ القسط الشهري'}
              </span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-emerald-400 font-mono tracking-tight mt-0.5">
              {formatDZD(monthlyInstallment)}
            </h3>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
            Prélèvement chaque <strong>{currentLoan.paymentDayOfMonth}</strong> du mois.
          </p>
        </div>

        {/* CARTE 2 : NOMBRE DES ANNÉES */}
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {lang === 'fr' ? 'Nombre des Années' : 'عدد السنوات والمدة'}
              </span>
              <Calendar className="w-4 h-4 text-sky-400" />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-sky-300 font-mono tracking-tight mt-0.5">
              {durationYears} {lang === 'fr' ? 'ans' : 'سنوات'}
            </h3>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800/80">
            Année <strong>{currentYearNumber}</strong> sur {durationYears} ({totalMonths} mois au total).
          </p>
        </div>

        {/* CARTE 3 : MONTANTS PAYÉS */}
        <div className="p-4 rounded-3xl bg-emerald-950/30 border border-emerald-600/40 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-emerald-400 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Montants Payés' : 'المبالغ المسددة'}</span>
              </span>
              <span className="text-[10px] font-black font-mono text-emerald-300">{percentCompleted}%</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-emerald-300 font-mono tracking-tight mt-0.5">
              {formatDZD(paidAmount)}
            </h3>
          </div>
          <div className="mt-2 pt-2 border-t border-emerald-900/40 flex justify-between text-[10px] text-slate-300">
            <span><strong>{paidCount}</strong> traites payées</span>
            <span>{yearsPaid} an(s)</span>
          </div>
        </div>

        {/* CARTE 4 : MONTANTS RESTANTS */}
        <div className="p-4 rounded-3xl bg-amber-950/30 border border-amber-600/40 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-amber-400 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Montants Reste' : 'المبالغ المتبقية'}</span>
              </span>
              <span className="text-[10px] font-black font-mono text-amber-300">{100 - percentCompleted}%</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-amber-300 font-mono tracking-tight mt-0.5">
              {formatDZD(remainingAmount)}
            </h3>
          </div>
          <div className="mt-2 pt-2 border-t border-amber-900/40 flex justify-between text-[10px] text-slate-300">
            <span><strong>{remainingCount}</strong> traites à payer</span>
            <span>{yearsRemaining} an(s)</span>
          </div>
        </div>
      </div>

      {/* BARRE DE PROGRESSION VISUELLE DÉTAILLÉE */}
      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300 font-semibold">
            {lang === 'fr' ? 'Avancement du remboursement :' : 'نسبة تقدم سداد القرض :'}
          </span>
          <span className="text-emerald-400 font-extrabold font-mono text-sm">
            {percentCompleted}% complété
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
            style={{ width: `${percentCompleted}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
          <span>Début : 0 mois</span>
          <span className="text-emerald-400 font-bold">{paidCount} mois payés</span>
          <span className="text-amber-400 font-bold">{remainingCount} mois restants</span>
          <span>Fin : {totalMonths} mois</span>
        </div>
      </div>

      {/* ACCÈS DIRECT À L'ÉCHÉANCIER DÉTAILLÉ */}
      <button
        onClick={onNavigateToSchedule}
        className="w-full p-4 rounded-3xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition flex items-center justify-between shadow"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              {lang === 'fr' ? 'Consulter & Pointer l’Échéancier complet' : 'عرض وتأكيد جدول الأقساط كاملاً'}
            </h4>
            <p className="text-[11px] text-slate-400">
              Voir mois par mois toutes les traites payées et restantes.
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </button>

      {/* BANNIÈRE INSTALLATION SUR TÉLÉPHONE */}
      {onOpenInstallGuide && (
        <button
          onClick={onOpenInstallGuide}
          className="w-full p-3.5 rounded-3xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-900 border border-emerald-600/30 text-left transition flex items-center justify-between shadow-md hover:border-emerald-500/50 group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-emerald-300">
                  {lang === 'fr' ? 'Installer sur votre téléphone 📲' : 'تثبيت التطبيق على هاتفك المحمول 📲'}
                </h4>
                <span className="text-[9px] bg-emerald-900/80 text-emerald-300 px-1.5 py-0.2 rounded font-semibold border border-emerald-700/50">
                  Android & iOS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {lang === 'fr' 
                  ? 'Voir les étapes faciles pour ajouter DzPrêt à votre écran d’accueil' 
                  : 'دليل سهل وسريع لإضافة التطبيق لشاشة هاتفك واستخدامه دون إنترنت'}
              </p>
            </div>
          </div>
          <Download className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
        </button>
      )}

      {/* QUICK PAYMENT CONFIRMATION MODAL */}
      {quickPayItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-emerald-400">
                <Receipt className="w-5 h-5" />
                <h3 className="text-sm font-bold">
                  {lang === 'fr' ? 'Pointer la traite comme payée' : 'تأكيد دفع القسط'}
                </h3>
              </div>
              <button onClick={() => setQuickPayItem(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Traite n°{quickPayItem.installmentNumber} sur {totalMonths}</span>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-white">Date : {quickPayItem.dueDate}</span>
                <span className="text-lg font-black text-emerald-400 font-mono">
                  {formatDZD(quickPayItem.totalPayment, true)}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Mode de règlement
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e: any) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="ccp_baridimob">Prélèvement CCP Algérie Poste / Baridimob</option>
                  <option value="virement_bancaire">Virement bancaire automatique</option>
                  <option value="prelevement_auto">Débit direct en agence bancaire</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  N° de reçu ou Référence de virement (facultatif)
                </label>
                <input
                  type="text"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  placeholder="Ex: CCP-98231 ou Réf Baridimob"
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setQuickPayItem(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                {lang === 'fr' ? 'Annuler' : 'إلغاء'}
              </button>
              <button
                onClick={handleConfirmQuickPay}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg"
              >
                {lang === 'fr' ? 'Confirmer le paiement' : 'تأكيد السداد'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
