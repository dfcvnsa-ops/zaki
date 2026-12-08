import React, { useState } from 'react';
import { X, UserCheck, Wallet, Landmark } from 'lucide-react';
import { UserFinancialProfile } from '../types/loan';
import { formatDZD } from '../utils/loanCalculations';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserFinancialProfile;
  onSaveProfile: (profile: UserFinancialProfile) => void;
  lang: 'fr' | 'ar';
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
  lang,
}) => {
  const [salary, setSalary] = useState(profile.monthlySalaryDZD);
  const [coSalary, setCoSalary] = useState(profile.coBorrowerSalaryDZD);
  const [employerType, setEmployerType] = useState(profile.employerType);
  const [accountProvider, setAccountProvider] = useState(profile.accountProvider);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      monthlySalaryDZD: salary,
      coBorrowerSalaryDZD: coSalary,
      otherExpensesDZD: profile.otherExpensesDZD,
      employerType,
      accountProvider,
    });
    onClose();
  };

  const totalIncome = salary + coSalary;
  const maxDebt30 = totalIncome * 0.30;
  const maxDebt40 = totalIncome * 0.40;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-2xl text-white space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold">
              {lang === 'fr' ? 'Profil Financier & Revenus DZD' : 'الملف المالي والدخل بالدينار'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              {lang === 'fr' ? 'Votre salaire net mensuel (DZD)' : 'راتبك الشهري الصافي (د.ج)'}
            </label>
            <input
              type="number"
              step="5000"
              min="20000"
              required
              value={salary}
              onChange={(e) => setSalary(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
            />
            <span className="text-[10px] text-slate-400">
              Base SNMG en Algérie : 20 000 DZD
            </span>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              {lang === 'fr' ? 'Revenu conjoint / Co-emprunteur (DZD)' : 'دخل الزوج(ة) أو الشريك (د.ج)'}
            </label>
            <input
              type="number"
              step="5000"
              min="0"
              value={coSalary}
              onChange={(e) => setCoSalary(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono focus:outline-none focus:border-emerald-500"
            />
            <span className="text-[10px] text-slate-400">
              Facultatif (augmente la capacité d’endettement jusqu'à 40%)
            </span>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              {lang === 'fr' ? 'Type d’employeur' : 'جهة العمل'}
            </label>
            <select
              value={employerType}
              onChange={(e: any) => setEmployerType(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="fonction_publique">Fonction Publique / État (Éducation, Santé, Administration)</option>
              <option value="entreprise_publique">Secteur Public Économique (Sonatrach, Sonelgaz, etc.)</option>
              <option value="secteur_prive">Secteur Privé (CDI)</option>
              <option value="profession_liberale">Profession Libérale / Commerçant (Registr. commerce)</option>
              <option value="retraite">Retraité (CNR)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              {lang === 'fr' ? 'Domiciliation de paie principale' : 'توطين الراتب'}
            </label>
            <select
              value={accountProvider}
              onChange={(e: any) => setAccountProvider(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="algerie_poste_ccp">Algérie Poste (Compte Courant Postal CCP / Baridimob)</option>
              <option value="banque">Compte Bancaire (BNA, BEA, CPA, CNEP, BDL, BADR...)</option>
            </select>
          </div>

          {/* Computed Capacity Alert */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
            <span className="text-[11px] font-bold text-emerald-400 block">
              Capacité maximale d'emprunt mensuelle :
            </span>
            <div className="flex justify-between">
              <span className="text-slate-400">Plafond standard (30%) :</span>
              <strong className="text-white font-mono">{formatDZD(maxDebt30)} / mois</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Plafond maximal (40%) :</span>
              <strong className="text-emerald-400 font-mono">{formatDZD(maxDebt40)} / mois</strong>
            </div>
          </div>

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
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow"
            >
              {lang === 'fr' ? 'Sauvegarder' : 'حفظ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
