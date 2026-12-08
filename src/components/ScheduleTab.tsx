import React, { useState } from 'react';
import { 
  CalendarCheck, 
  Download, 
  CheckCircle2, 
  Circle, 
  Zap, 
  ChevronRight, 
  ArrowDownCircle, 
  Clock, 
  Sparkles,
  FileSpreadsheet,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { BankLoan, PaymentScheduleItem } from '../types/loan';
import { formatDZD, simulateEarlyRepayment } from '../utils/loanCalculations';
import { ALGERIAN_BANKS } from '../data/banks';

interface ScheduleTabProps {
  loans: BankLoan[];
  selectedLoanId: string | null;
  onSelectLoanId: (id: string) => void;
  onTogglePaid: (loanId: string, installmentNumber: number) => void;
  onDeleteLoan?: (loanId: string) => void;
  lang: 'fr' | 'ar';
}

export const ScheduleTab: React.FC<ScheduleTabProps> = ({
  loans,
  selectedLoanId,
  onSelectLoanId,
  onTogglePaid,
  onDeleteLoan,
  lang,
}) => {
  const currentLoan = loans.find(l => l.id === selectedLoanId) || loans[0];
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [showPrepayment, setShowPrepayment] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Early repayment state
  const [prepayAmount, setPrepayAmount] = useState<number>(500000);
  const [reductionType, setReductionType] = useState<'duration' | 'monthly_payment'>('duration');

  if (!currentLoan) {
    return (
      <div className="text-center py-12 px-4 rounded-2xl bg-slate-900 border border-slate-800">
        <p className="text-sm text-slate-300">
          {lang === 'fr' ? 'Aucun prêt disponible pour afficher l’échéancier.' : 'لا يوجد أي قرض لعرض جدول الأقساط.'}
        </p>
      </div>
    );
  }

  const bank = ALGERIAN_BANKS.find(b => b.id === currentLoan.bankId) || ALGERIAN_BANKS[0];
  const paidCount = currentLoan.schedule.filter(s => s.isPaid).length;
  const remainingCount = currentLoan.durationMonths - paidCount;

  const filteredSchedule = currentLoan.schedule.filter(item => {
    if (filter === 'unpaid') return !item.isPaid;
    if (filter === 'paid') return item.isPaid;
    return true;
  });

  const prepaymentResult = currentLoan ? simulateEarlyRepayment(
    currentLoan,
    prepayAmount,
    reductionType,
    1.0
  ) : null;

  // Export Amortization Table to CSV
  const handleExportCSV = () => {
    const headers = ['N° Échéance', 'Date d’échéance', 'Capital Amorti (DZD)', 'Intérêts / Marge (DZD)', 'Assurance (DZD)', 'Mensualité Totale (DZD)', 'Capital Restant Dû (DZD)', 'Statut'];
    const rows = currentLoan.schedule.map(item => [
      item.installmentNumber,
      item.dueDate,
      item.principalPayment.toFixed(2),
      item.interestPayment.toFixed(2),
      item.insurancePayment.toFixed(2),
      item.totalPayment.toFixed(2),
      item.remainingBalance.toFixed(2),
      item.isPaid ? 'PAYÉ' : 'À PAYER'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + 
      [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Echeancier_${currentLoan.title.replace(/\s+/g, '_')}_DZD.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header and Loan Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-emerald-400" />
            <span>{lang === 'fr' ? 'Tableau d’Amortissement' : 'جدول اهتلاك القرض'}</span>
          </h2>
          <p className="text-xs text-slate-400">
            {lang === 'fr' ? 'Suivi mois par mois des traites bancaires en Algérie' : 'متابعة تفصيلية للأقساط شهراً بشهر'}
          </p>
        </div>

        {/* Loan selector if user has more than 1 loan */}
        {loans.length > 1 && (
          <select
            value={currentLoan.id}
            onChange={(e) => onSelectLoanId(e.target.value)}
            className="text-xs p-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-semibold focus:outline-none focus:border-emerald-500"
          >
            {loans.map(l => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Loan Summary Badge Card */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-xs shrink-0"
              style={{ backgroundColor: bank.color }}
            >
              {bank.shortName}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{currentLoan.title}</h3>
              <p className="text-xs text-slate-400">{bank.name} • Taux {currentLoan.annualRate}%</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition"
              title="Exporter en fichier CSV Excel"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>CSV</span>
            </button>

            {onDeleteLoan && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/70 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-800 transition"
                title={lang === 'fr' ? 'Supprimer ce prêt' : 'حذف هذا القرض'}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* High Contrast Tracking Counters: Reste à Payer vs Déjà Payé */}
        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
          <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-600/40">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
              {lang === 'fr' ? 'Reste à Payer' : 'المتبقي للدفع'}
            </span>
            <span className="text-base sm:text-lg font-black text-amber-300 font-mono block mt-0.5">
              {formatDZD(currentLoan.schedule.filter(s => !s.isPaid).length > 0 
                ? (currentLoan.schedule.find(s => !s.isPaid)!.remainingBalance + currentLoan.schedule.find(s => !s.isPaid)!.principalPayment)
                : 0)}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {remainingCount} {lang === 'fr' ? 'traites restantes' : 'قسط متبقي'}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-600/40">
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
              {lang === 'fr' ? 'Déjà Payé' : 'المسدد بالفعل'}
            </span>
            <span className="text-base sm:text-lg font-black text-emerald-300 font-mono block mt-0.5">
              {formatDZD(currentLoan.principalAmount - (currentLoan.schedule.filter(s => !s.isPaid).length > 0 
                ? (currentLoan.schedule.find(s => !s.isPaid)!.remainingBalance + currentLoan.schedule.find(s => !s.isPaid)!.principalPayment)
                : 0))}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {paidCount} {lang === 'fr' ? 'traites payées' : 'قسط مسدد'} ({Math.round((paidCount / currentLoan.durationMonths) * 100)}%)
            </span>
          </div>
        </div>

        {/* Toggle Early Prepayment Simulator */}
        <button
          onClick={() => setShowPrepayment(!showPrepayment)}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-emerald-950/60 to-slate-950 border border-emerald-800/40 text-xs text-emerald-300 hover:text-white transition"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span className="font-bold">
              {lang === 'fr' ? 'Simulateur Remboursement Anticipé' : 'محاكي السداد المسبق'}
            </span>
          </div>
          <span className="text-[11px] font-semibold">
            {showPrepayment ? 'Masquer' : 'Calculer les économies'}
          </span>
        </button>
      </div>

      {/* Early Prepayment Drawer / Box */}
      {showPrepayment && prepaymentResult && (
        <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/40 space-y-3 shadow-xl">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {lang === 'fr' ? 'Remboursement Anticipé Partiel ou Total' : 'السداد المسبق الجزئي أو الكلي'}
            </h4>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300">Montant du versement exceptionnel :</span>
              <span className="font-bold text-emerald-400 font-mono">{formatDZD(prepayAmount)}</span>
            </div>
            <input
              type="range"
              min="100000"
              max={currentLoan.principalAmount}
              step="50000"
              value={prepayAmount}
              onChange={(e) => setPrepayAmount(Number(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex gap-1.5 mt-2">
              {[200000, 500000, 1000000, 2000000].map(amt => (
                <button
                  key={amt}
                  onClick={() => setPrepayAmount(amt)}
                  className={`text-[10px] px-2 py-0.5 rounded border ${
                    prepayAmount === amt ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {formatDZD(amt)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setReductionType('duration')}
              className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-medium border transition ${
                reductionType === 'duration' 
                  ? 'bg-emerald-950 border-emerald-500 text-white font-bold' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              Réduire la durée
            </button>
            <button
              onClick={() => setReductionType('monthly_payment')}
              className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-medium border transition ${
                reductionType === 'monthly_payment' 
                  ? 'bg-emerald-950 border-emerald-500 text-white font-bold' 
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              Réduire la mensualité
            </button>
          </div>

          {/* Results of Prepayment */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Intérêts futurs économisés :</span>
              <span className="font-extrabold text-emerald-400 font-mono">
                {formatDZD(prepaymentResult.savedInterest)}
              </span>
            </div>
            {reductionType === 'duration' ? (
              <div className="flex justify-between">
                <span className="text-slate-400">Nouvelle durée restante :</span>
                <span className="font-bold text-white">
                  {prepaymentResult.newRemainingMonths} mois ({Math.round(prepaymentResult.newRemainingMonths / 12)} ans)
                </span>
              </div>
            ) : (
              <div className="flex justify-between">
                <span className="text-slate-400">Nouvelle mensualité allégée :</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {formatDZD(prepaymentResult.newMonthlyPayment, true)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>Pénalité légale ({prepaymentResult.penaltyRatePercent}%) :</span>
              <span>{formatDZD(prepaymentResult.penaltyAmount)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs for Months */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400'
            }`}
          >
            Toutes ({currentLoan.schedule.length})
          </button>
          <button
            onClick={() => setFilter('unpaid')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filter === 'unpaid' ? 'bg-amber-950 text-amber-300 border border-amber-800/40' : 'text-slate-400'
            }`}
          >
            À payer ({remainingCount})
          </button>
          <button
            onClick={() => setFilter('paid')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filter === 'paid' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40' : 'text-slate-400'
            }`}
          >
            Payées ({paidCount})
          </button>
        </div>

        <span className="text-[11px] text-slate-400">
          Cochez pour pointer
        </span>
      </div>

      {/* Month-by-month Schedule List */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden divide-y divide-slate-800/60 shadow">
        {filteredSchedule.slice(0, 60).map((item) => (
          <div
            key={item.installmentNumber}
            onClick={() => onTogglePaid(currentLoan.id, item.installmentNumber)}
            className={`p-3.5 flex items-center justify-between gap-3 cursor-pointer transition ${
              item.isPaid 
                ? 'bg-slate-950/40 hover:bg-slate-950/70' 
                : 'hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                  item.isPaid 
                    ? 'bg-emerald-500 text-slate-950' 
                    : 'border-2 border-slate-600 hover:border-emerald-400 text-transparent'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">
                    Traite n°{item.installmentNumber}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                    item.isPaid ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {item.isPaid ? 'Payée' : 'En attente'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                  <span>{item.dueDate}</span>
                  <span>•</span>
                  <span>Cap: {formatDZD(item.principalPayment)}</span>
                  <span>•</span>
                  <span>Int: {formatDZD(item.interestPayment)}</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className={`text-sm font-bold font-mono block ${
                item.isPaid ? 'text-slate-400 line-through' : 'text-emerald-400'
              }`}>
                {formatDZD(item.totalPayment, true)}
              </span>
              <span className="text-[10px] text-slate-500">
                Restant : {formatDZD(item.remainingBalance)}
              </span>
            </div>
          </div>
        ))}
        {filteredSchedule.length > 60 && (
          <div className="p-3 text-center text-xs text-slate-400 bg-slate-950">
            Affichage des 60 premières échéances. Exportez en CSV pour l'intégralité des {filteredSchedule.length} traites.
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-rose-800/60 p-5 shadow-2xl text-white space-y-4">
            <div className="flex items-center gap-2.5 text-rose-400">
              <div className="w-9 h-9 rounded-xl bg-rose-950/80 border border-rose-800 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  {lang === 'fr' ? 'Supprimer ce prêt ?' : 'حذف هذا القرض؟'}
                </h3>
                <span className="text-[11px] text-slate-400">Cette action est irréversible</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <p className="font-bold text-white">{currentLoan.title}</p>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Montant emprunté :</span>
                <span className="text-slate-200 font-mono">{formatDZD(currentLoan.principalAmount)}</span>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              {lang === 'fr' 
                ? 'Voulez-vous supprimer ce crédit et son échéancier ?' 
                : 'هل تريد حذف هذا القرض وجدول اهتلاكه؟'}
            </p>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                {lang === 'fr' ? 'Annuler' : 'إلغاء'}
              </button>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  if (onDeleteLoan) onDeleteLoan(currentLoan.id);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>{lang === 'fr' ? 'Supprimer' : 'تأكيد الحذف'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
