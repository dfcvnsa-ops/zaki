import React, { useState } from 'react';
import { 
  CalendarCheck, 
  CheckCircle2, 
  Clock, 
  Download, 
  Calendar, 
  Receipt,
  Check,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { BankLoan, PaymentScheduleItem } from '../types/loan';
import { formatDZD } from '../utils/loanCalculations';
import { ALGERIAN_BANKS } from '../data/banks';

interface ScheduleTrackingTabProps {
  currentLoan: BankLoan | undefined;
  loans: BankLoan[];
  onSelectLoanId: (id: string) => void;
  onTogglePaid: (loanId: string, installmentNumber: number) => void;
  onPayUntilDate: (loanId: string, targetDate: string) => void;
  lang: 'fr' | 'ar';
}

export const ScheduleTrackingTab: React.FC<ScheduleTrackingTabProps> = ({
  currentLoan,
  loans,
  onSelectLoanId,
  onTogglePaid,
  onPayUntilDate,
  lang,
}) => {
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [showBatchDateModal, setShowBatchDateModal] = useState(false);
  const [batchDate, setBatchDate] = useState(() => new Date().toISOString().split('T')[0]);

  if (!currentLoan) {
    return (
      <div className="text-center py-12 px-4 rounded-3xl bg-slate-900 border border-slate-800">
        <p className="text-sm text-slate-300">
          {lang === 'fr' ? 'Aucun prêt disponible pour afficher l’échéancier.' : 'لا يوجد قرض لعرض جدول الأقساط.'}
        </p>
      </div>
    );
  }

  const bank = ALGERIAN_BANKS.find(b => b.id === currentLoan.bankId) || ALGERIAN_BANKS[0];
  const paidItems = currentLoan.schedule.filter(s => s.isPaid);
  const unpaidItems = currentLoan.schedule.filter(s => !s.isPaid);

  const totalPaidAmount = paidItems.reduce((acc, item) => acc + item.totalPayment, 0);
  const totalRemainingAmount = unpaidItems.reduce((acc, item) => acc + item.totalPayment, 0);

  const filteredSchedule = currentLoan.schedule.filter(item => {
    if (filter === 'unpaid' && item.isPaid) return false;
    if (filter === 'paid' && !item.isPaid) return false;
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['N° Échéance', 'Année', 'Date d’échéance', 'Montant Échéancier (DZD)', 'Capital Amorti', 'Intérêts/Marge', 'Montant Restant Dû', 'Statut', 'N° Reçu'];
    const rows = currentLoan.schedule.map(item => [
      item.installmentNumber,
      `Année ${Math.ceil(item.installmentNumber / 12)}`,
      item.dueDate,
      item.totalPayment.toFixed(2).replace('.', ','),
      item.principalPayment.toFixed(2).replace('.', ','),
      item.interestPayment.toFixed(2).replace('.', ','),
      item.remainingBalance.toFixed(2).replace('.', ','),
      item.isPaid ? 'PAYÉ' : 'À PAYER',
      item.receiptNumber || ''
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + 
      [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Echeancier_${currentLoan.title.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleApplyBatchDate = () => {
    onPayUntilDate(currentLoan.id, batchDate);
    setShowBatchDateModal(false);
  };

  return (
    <div className="space-y-4 pb-20 animate-in fade-in">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-emerald-400" />
            <span>{lang === 'fr' ? 'Échéancier & Traites' : 'جدول الأقساط الشهرية'}</span>
          </h2>
          <p className="text-xs text-slate-400">
            {lang === 'fr' ? 'Pointez vos mensualités et suivez le montant restant' : 'تسجيل الأقساط ومتابعة المتبقي'}
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700 transition"
          title="Exporter l'échéancier en CSV Excel"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span>Exporter CSV</span>
        </button>
      </div>

      {/* Reste à Payer vs Déjà Payé Cards */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-600/40 shadow">
          <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-wider block">
            {lang === 'fr' ? 'Montant Reste à Payer' : 'المبلغ المتبقي'}
          </span>
          <span className="text-lg font-black text-amber-300 font-mono block mt-0.5">
            {formatDZD(totalRemainingAmount)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {unpaidItems.length} traites restantes
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-600/40 shadow">
          <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider block">
            {lang === 'fr' ? 'Montant Déjà Payé' : 'المبلغ المسدد'}
          </span>
          <span className="text-lg font-black text-emerald-300 font-mono block mt-0.5">
            {formatDZD(totalPaidAmount)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {paidItems.length} traites payées
          </span>
        </div>
      </div>

      {/* BOUTON : PAYER À PARTIR D'UNE DATE */}
      <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-900 border border-emerald-600/40 flex items-center justify-between gap-2 shadow">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">
              {lang === 'fr' ? 'Payer à partir d’une date' : 'تحديد السداد حسب التاريخ'}
            </h4>
            <p className="text-[10px] text-slate-400">
              Pointer toutes les échéances jusqu'à une date en 1 clic
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowBatchDateModal(true)}
          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow active:scale-95 transition shrink-0"
        >
          {lang === 'fr' ? 'Choisir date' : 'اختيار تاريخ'}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800 text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 py-1.5 rounded-xl font-bold transition ${
            filter === 'all' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Toutes' : 'الكل'} ({currentLoan.schedule.length})
        </button>

        <button
          onClick={() => setFilter('unpaid')}
          className={`flex-1 py-1.5 rounded-xl font-bold transition ${
            filter === 'unpaid' ? 'bg-amber-950 text-amber-300 border border-amber-800/40 shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Reste à Payer' : 'المتبقية'} ({unpaidItems.length})
        </button>

        <button
          onClick={() => setFilter('paid')}
          className={`flex-1 py-1.5 rounded-xl font-bold transition ${
            filter === 'paid' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40 shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Déjà Payées' : 'المسددة'} ({paidItems.length})
        </button>
      </div>

      {/* Month-by-month Schedule List */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden divide-y divide-slate-800/60 shadow-xl">
        {filteredSchedule.slice(0, 100).map((item) => {
          const yearNumber = Math.ceil(item.installmentNumber / 12);
          const monthInYear = ((item.installmentNumber - 1) % 12) + 1;

          return (
            <div
              key={item.installmentNumber}
              className={`p-3.5 flex items-center justify-between gap-3 transition ${
                item.isPaid ? 'bg-slate-950/40' : 'hover:bg-slate-800/30'
              }`}
            >
              {/* Checkbox button to mark paid/unpaid */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onTogglePaid(currentLoan.id, item.installmentNumber)}
                  className={`w-7 h-7 rounded-xl flex items-center justify-center transition active:scale-95 ${
                    item.isPaid 
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950' 
                      : 'border-2 border-slate-600 hover:border-emerald-400 text-transparent'
                  }`}
                  title={item.isPaid ? 'Marquer comme non payée' : 'Marquer comme payée'}
                >
                  <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">
                      Échéance n°{item.installmentNumber}
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-800/80 px-1.5 py-0.2 rounded font-mono">
                      Année {yearNumber} • Mois {monthInYear}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                      item.isPaid ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950/80 text-amber-300'
                    }`}>
                      {item.isPaid ? 'Payée' : 'À payer'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                    <span className="text-slate-300 font-medium">Date : {item.dueDate}</span>
                    {item.receiptNumber && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-400 font-mono">Réf: {item.receiptNumber}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Installment Amount & Balance Remaining (with comma decimals) */}
              <div className="text-right shrink-0">
                <span className={`text-sm font-black font-mono block ${
                  item.isPaid ? 'text-slate-400 line-through' : 'text-emerald-400'
                }`}>
                  {formatDZD(item.totalPayment)}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  Reste : {formatDZD(item.remainingBalance)}
                </span>
              </div>
            </div>
          );
        })}

        {filteredSchedule.length > 100 && (
          <div className="p-3 text-center text-xs text-slate-400 bg-slate-950">
            Affichage des 100 premières échéances. Exportez en CSV pour visualiser l'ensemble des {filteredSchedule.length} traites.
          </div>
        )}
      </div>

      {/* MODAL : PAYER À PARTIR D'UNE DATE */}
      {showBatchDateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-emerald-400">
                <Calendar className="w-5 h-5" />
                <h3 className="text-sm font-bold">
                  {lang === 'fr' ? 'Payer à partir d’une date' : 'تحديد السداد حسب التاريخ'}
                </h3>
              </div>
              <button onClick={() => setShowBatchDateModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Sélectionnez une date : toutes les mensualités de votre prêt antérieures ou égales à cette date seront automatiquement marquées comme <strong>PAYÉES</strong>.
            </p>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1 font-semibold">
                Payé jusqu'au (Date limite) :
              </label>
              <input
                type="date"
                required
                value={batchDate}
                onChange={(e) => setBatchDate(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBatchDateModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleApplyBatchDate}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg"
              >
                Appliquer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
