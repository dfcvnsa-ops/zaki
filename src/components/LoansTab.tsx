import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  CheckCircle, 
  Calendar, 
  FileText, 
  ArrowRight, 
  Receipt, 
  AlertCircle,
  Building2,
  Sparkles,
  ChevronDown,
  AlertTriangle
} from 'lucide-react';
import { BankLoan, PaymentScheduleItem } from '../types/loan';
import { formatDZD } from '../utils/loanCalculations';
import { ALGERIAN_BANKS, LOAN_CATEGORIES } from '../data/banks';

interface LoansTabProps {
  loans: BankLoan[];
  lang: 'fr' | 'ar';
  onOpenAddLoan: () => void;
  onDeleteLoan: (loanId: string) => void;
  onMarkPaymentPaid: (loanId: string, installmentNumber: number, receiptData?: any) => void;
  onOpenSchedule: (loan: BankLoan) => void;
}

export const LoansTab: React.FC<LoansTabProps> = ({
  loans,
  lang,
  onOpenAddLoan,
  onDeleteLoan,
  onMarkPaymentPaid,
  onOpenSchedule,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [expandedLoanId, setExpandedLoanId] = useState<string | null>(loans[0]?.id || null);
  const [payingItem, setPayingItem] = useState<{ loan: BankLoan; item: PaymentScheduleItem } | null>(null);
  const [loanToDelete, setLoanToDelete] = useState<BankLoan | null>(null);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [payMethod, setPayMethod] = useState<'ccp_baridimob' | 'virement_bancaire' | 'prelevement_auto'>('ccp_baridimob');

  const filteredLoans = loans.filter(loan => {
    if (filter === 'active') return loan.status === 'active';
    if (filter === 'completed') return loan.status === 'completed';
    return true;
  });

  const handleConfirmPay = () => {
    if (!payingItem) return;
    onMarkPaymentPaid(payingItem.loan.id, payingItem.item.installmentNumber, {
      paymentMethod: payMethod,
      receiptNumber: receiptNumber || `REC-${Date.now().toString().slice(-6)}`,
      paidDate: new Date().toISOString().split('T')[0],
    });
    setPayingItem(null);
    setReceiptNumber('');
  };

  const handleConfirmDelete = () => {
    if (!loanToDelete) return;
    onDeleteLoan(loanToDelete.id);
    setLoanToDelete(null);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            {lang === 'fr' ? 'Gestion des Prêts' : 'إدارة القروض'}
          </h2>
          <p className="text-xs text-slate-400">
            {lang === 'fr' ? 'Suivez vos échéances et remboursements en Algérie' : 'متابعة الأقساط والسداد في البنوك الجزائرية'}
          </p>
        </div>

        <button
          onClick={onOpenAddLoan}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-950 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'fr' ? 'Nouveau Prêt' : 'قرض جديد'}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 py-1.5 rounded-lg font-medium transition ${
            filter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Tous' : 'الكل'} ({loans.length})
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`flex-1 py-1.5 rounded-lg font-medium transition ${
            filter === 'active' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'En cours' : 'جارية'} ({loans.filter(l => l.status === 'active').length})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`flex-1 py-1.5 rounded-lg font-medium transition ${
            filter === 'completed' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Soldés' : 'مسددة'} ({loans.filter(l => l.status === 'completed').length})
        </button>
      </div>

      {/* Loans List */}
      {filteredLoans.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <Building2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-300">
            {lang === 'fr' ? 'Aucun crédit dans cette catégorie' : 'لا يوجد قرض في هذه الفئة'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            {lang === 'fr' ? 'Cliquez sur Nouveau Prêt pour enregistrer votre crédit' : 'انقر على إضافة قرض لتسجيل تمويل جديد'}
          </p>
          <button
            onClick={onOpenAddLoan}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow hover:bg-emerald-500"
          >
            {lang === 'fr' ? 'Ajouter un prêt bancaire' : 'تسجيل قرض بنكي'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLoans.map(loan => {
            const bank = ALGERIAN_BANKS.find(b => b.id === loan.bankId) || ALGERIAN_BANKS[0];
            const category = LOAN_CATEGORIES[loan.category];
            const paidItems = loan.schedule.filter(s => s.isPaid);
            const unpaidItems = loan.schedule.filter(s => !s.isPaid);
            const nextUnpaid = unpaidItems[0];
            const paidCount = paidItems.length;
            const totalMonths = loan.durationMonths;
            const progressPercent = Math.round((paidCount / totalMonths) * 100);
            
            // Total remaining balance
            const remainingCapital = nextUnpaid ? nextUnpaid.remainingBalance + nextUnpaid.principalPayment : 0;
            const isExpanded = expandedLoanId === loan.id;

            return (
              <div 
                key={loan.id}
                className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg transition-all"
              >
                {/* Loan Header Card */}
                <div className="p-4 hover:bg-slate-800/40 transition">
                  <div className="flex items-start justify-between gap-3">
                    <div 
                      onClick={() => setExpandedLoanId(isExpanded ? null : loan.id)}
                      className="flex items-start gap-3 flex-1 cursor-pointer"
                    >
                      <div 
                        className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-white text-xs shadow-md shrink-0"
                        style={{ backgroundColor: bank.color }}
                      >
                        {bank.shortName}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-sm font-bold text-white leading-snug">
                            {loan.title}
                          </h3>
                          {category?.isIslamic && (
                            <span className="text-[9px] font-semibold text-teal-400 bg-teal-950 border border-teal-800 px-1.5 py-0.2 rounded">
                              Islamique
                            </span>
                          )}
                          {category?.isBonified && (
                            <span className="text-[9px] font-semibold text-amber-400 bg-amber-950 border border-amber-800 px-1.5 py-0.2 rounded">
                              Bonifié {loan.annualRate}%
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {bank.fullName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-slate-400 block">
                          {lang === 'fr' ? 'Traite / mois' : 'القسط الشهري'}
                        </span>
                        <span className="text-base font-extrabold text-emerald-400">
                          {formatDZD(loan.monthlyPayment)}
                        </span>
                      </div>

                      {/* Direct delete button right on the card */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLoanToDelete(loan);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 border border-transparent hover:border-rose-800/60 transition"
                        title={lang === 'fr' ? 'Supprimer ce prêt' : 'حذف هذا القرض'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress info */}
                  <div 
                    onClick={() => setExpandedLoanId(isExpanded ? null : loan.id)}
                    className="mt-3.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                      <span>
                        {paidCount} sur {totalMonths} mois
                      </span>
                      <span className="font-semibold text-emerald-400">
                        {progressPercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div 
                    onClick={() => setExpandedLoanId(isExpanded ? null : loan.id)}
                    className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 cursor-pointer"
                  >
                    <span>
                      {lang === 'fr' ? 'Restant dû :' : 'المتبقي :'} <strong className="text-slate-200">{formatDZD(remainingCapital)}</strong>
                    </span>
                    <span className="flex items-center gap-1 text-slate-400 hover:text-slate-200">
                      {isExpanded ? 'Moins de détails' : 'Détails & Actions'}
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </span>
                  </div>
                </div>

                {/* Expanded Details & Actions */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 bg-slate-950/60 border-t border-slate-800/80 space-y-3">
                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">{lang === 'fr' ? 'Montant Emprunté' : 'مبلغ القرض'}</span>
                        <span className="font-bold text-white">{formatDZD(loan.principalAmount)}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">{lang === 'fr' ? 'Taux / Marge' : 'نسبة الفائدة'}</span>
                        <span className="font-bold text-white">{loan.annualRate}% / an</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">{lang === 'fr' ? 'Compte de débit' : 'حساب الخصم'}</span>
                        <span className="font-bold text-white">{loan.accountType === 'ccp' ? 'CCP Algérie Poste' : 'Compte Bancaire'}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">{lang === 'fr' ? 'Jour prélèvement' : 'يوم الخصم'}</span>
                        <span className="font-bold text-emerald-400">Chaque {loan.paymentDayOfMonth} du mois</span>
                      </div>
                    </div>

                    {/* Next Due Installment Action Box */}
                    {nextUnpaid && (
                      <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/40 flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] uppercase font-bold text-emerald-400">
                              Traite n°{nextUnpaid.installmentNumber} à payer
                            </span>
                          </div>
                          <p className="text-xs text-slate-200 mt-0.5">
                            Échéance le <strong>{nextUnpaid.dueDate}</strong> • {formatDZD(nextUnpaid.totalPayment, true)}
                          </p>
                        </div>
                        <button
                          onClick={() => setPayingItem({ loan, item: nextUnpaid })}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow active:scale-95 shrink-0"
                        >
                          {lang === 'fr' ? 'Pointer payé' : 'تسجيل الدفع'}
                        </button>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        onClick={() => onOpenSchedule(loan)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition"
                      >
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{lang === 'fr' ? 'Voir Échéancier complet' : 'جدول الاهتلاك الكامل'}</span>
                      </button>

                      <button
                        onClick={() => setLoanToDelete(loan)}
                        className="flex items-center gap-1.5 py-2 px-3 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-xs font-semibold border border-rose-800/50 transition"
                        title={lang === 'fr' ? 'Supprimer ce prêt' : 'حذف القرض'}
                      >
                        <Trash2 className="w-4 h-4 text-rose-400" />
                        <span>{lang === 'fr' ? 'Supprimer' : 'حذف'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {loanToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-rose-800/60 p-5 shadow-2xl text-white space-y-4">
            <div className="flex items-center gap-2.5 text-rose-400">
              <div className="w-9 h-9 rounded-xl bg-rose-950/80 border border-rose-800 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  {lang === 'fr' ? 'Supprimer ce prêt bancaire ?' : 'حذف هذا القرض البنكي؟'}
                </h3>
                <span className="text-[11px] text-slate-400">Cette action est irréversible</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <p className="font-bold text-white">{loanToDelete.title}</p>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Montant initial :</span>
                <span className="text-slate-200 font-mono">{formatDZD(loanToDelete.principalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Traite mensuelle :</span>
                <span className="text-emerald-400 font-mono">{formatDZD(loanToDelete.monthlyPayment)}</span>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              {lang === 'fr' 
                ? 'Êtes-vous sûr de vouloir supprimer définitivement ce crédit et tout son historique de traites ?' 
                : 'هل أنت متأكد من رغبتك في حذف هذا القرض وجميع سجلات الأقساط الخاصة به نهائياً؟'}
            </p>

            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setLoanToDelete(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
              >
                {lang === 'fr' ? 'Annuler' : 'إلغاء'}
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>{lang === 'fr' ? 'Supprimer le prêt' : 'تأكيد الحذف'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Confirmation Modal */}
      {payingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-white space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold">
                  {lang === 'fr' ? 'Valider le paiement de la traite' : 'تأكيد دفع القسط'}
                </h3>
              </div>
              <button
                onClick={() => setPayingItem(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <p className="text-xs text-slate-400">{payingItem.loan.title}</p>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-white">Traite n°{payingItem.item.installmentNumber}</span>
                <span className="text-base font-extrabold text-emerald-400">
                  {formatDZD(payingItem.item.totalPayment, true)}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Date prévue : {payingItem.item.dueDate}</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">
                  {lang === 'fr' ? 'Mode de paiement' : 'طريقة الدفع'}
                </label>
                <select
                  value={payMethod}
                  onChange={(e: any) => setPayMethod(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="ccp_baridimob">Prélèvement CCP / Baridimob (Algérie Poste)</option>
                  <option value="virement_bancaire">Virement bancaire automatique</option>
                  <option value="prelevement_auto">Débit direct en agence</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">
                  {lang === 'fr' ? 'N° Reçu / Transaction (optionnel)' : 'رقم الوصل / المعاملة (اختياري)'}
                </label>
                <input
                  type="text"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  placeholder="Ex: CCP-2026-9812 ou Réf Baridimob"
                  className="w-full text-xs p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setPayingItem(null)}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                {lang === 'fr' ? 'Annuler' : 'إلغاء'}
              </button>
              <button
                onClick={handleConfirmPay}
                className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow"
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
