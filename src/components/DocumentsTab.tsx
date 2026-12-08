import React, { useState, useEffect } from 'react';
import { 
  FolderCheck, 
  CheckSquare, 
  Square, 
  Building2, 
  Phone, 
  ExternalLink, 
  FileText, 
  ShieldAlert, 
  Info,
  BookOpen,
  Award
} from 'lucide-react';
import { ALGERIAN_BANKS } from '../data/banks';

interface DocumentsTabProps {
  lang: 'fr' | 'ar';
}

interface DocItem {
  id: string;
  titleFr: string;
  titleAr: string;
  category: 'identite' | 'revenus' | 'bien';
  descriptionFr: string;
  descriptionAr: string;
  requiredFor: string;
}

const DEFAULT_DOCUMENTS: DocItem[] = [
  {
    id: 'doc-paie',
    titleFr: 'Fiches de paie des 3 derniers mois',
    titleAr: 'كشف الراتب لآخر 3 أشهر',
    category: 'revenus',
    descriptionFr: 'Pour les salariés du secteur public ou privé. Pour les commerçants/libéraux : Bilans fiscaux C20 des 2 dernières années.',
    descriptionAr: 'للأجراء في القطاع العام أو الخاص، أو كشف الضرائب C20 للتجار والمهن الحرة.',
    requiredFor: 'Tous types de prêts',
  },
  {
    id: 'doc-attestation',
    titleFr: 'Attestation de travail récente',
    titleAr: 'شهادة عمل حديثة',
    category: 'revenus',
    descriptionFr: 'Indiquant la fonction, la date de recrutement et la mention de titularisation (CDI obligatoire dans la plupart des banques).',
    descriptionAr: 'توضح المنصب وتاريخ التوظيف مع التثبيت في العمل.',
    requiredFor: 'Tous types de prêts',
  },
  {
    id: 'doc-releve',
    titleFr: 'Relevé de compte CCP ou Bancaire (3 à 6 mois)',
    titleAr: 'كشف الحساب البريدي أو البنكي',
    category: 'revenus',
    descriptionFr: 'Relevé officiel Algérie Poste (CCP / Baridimob) ou compte bancaire où le salaire est habituellement domicilié.',
    descriptionAr: 'كشف رسمي من بريد الجزائر أو البنك الموطن فيه الراتب.',
    requiredFor: 'Tous types de prêts',
  },
  {
    id: 'doc-cnas',
    titleFr: 'Attestation d’affiliation CNAS ou CASNOS',
    titleAr: 'شهادة الانتساب للضمان الاجتماعي',
    category: 'revenus',
    descriptionFr: 'Justificatif de couverture sociale et de cotisation active à la sécurité sociale algérienne.',
    descriptionAr: 'إثبات الانتساب للضمان الاجتماعي للعمال الأجراء أو غير الأجراء.',
    requiredFor: 'Tous types de prêts',
  },
  {
    id: 'doc-12s',
    titleFr: 'Acte de naissance n° 12S',
    titleAr: 'عقد الميلاد رقم 12S',
    category: 'identite',
    descriptionFr: 'Extrait d’acte de naissance spécial 12S délivré par la commune ou le consulat.',
    descriptionAr: 'شهادة الميلاد الخاصة 12S المستخرجة من البلدية.',
    requiredFor: 'Dossier d’ouverture et crédit',
  },
  {
    id: 'doc-cni',
    titleFr: 'Copie Carte Nationale d’Identité Biométrique',
    titleAr: 'نسخة من بطاقة التعريف البيومترية',
    category: 'identite',
    descriptionFr: 'CNIBE en cours de validité recto-verso ou passeport biométrique algérien.',
    descriptionAr: 'بطاقة التعريف الوطنية البيومترية سارية المفعول.',
    requiredFor: 'Obligatoire',
  },
  {
    id: 'doc-residence',
    titleFr: 'Certificat de résidence (< 3 mois)',
    titleAr: 'شهادة الإقامة أقل من 3 أشهر',
    category: 'identite',
    descriptionFr: 'Délivré par la mairie (APC) de votre lieu d’habitation actuel.',
    descriptionAr: 'مستخرجة من بلدية الإقامة.',
    requiredFor: 'Obligatoire',
  },
  {
    id: 'doc-role',
    titleFr: 'Extrait de rôle fiscal apuré (Situation fiscale)',
    titleAr: 'مستخرج جدول الضرائب مصفى',
    category: 'revenus',
    descriptionFr: 'Délivré par la recette des impôts attestant l’absence de dettes fiscales envers le Trésor public.',
    descriptionAr: 'يثبت تسوية الوضعية الجبائية تجاه مصلحة الضرائب.',
    requiredFor: 'Crédit immobilier et professionnel',
  },
  {
    id: 'doc-promesse',
    titleFr: 'Promesse de vente notariée ou Facture proforma',
    titleAr: 'عقد بيع ابتدائي موثق أو فاتورة شكلية',
    category: 'bien',
    descriptionFr: 'Acte notarié de promesse de vente pour logement promotionnel/ancien, ou facture proforma du concessionnaire (auto assemblée en Algérie).',
    descriptionAr: 'عقد وعد بالبيع من الموثق للعقار أو فاتورة شكلية للسيارة أو التجهيز.',
    requiredFor: 'Selon objet du prêt',
  },
];

export const DocumentsTab: React.FC<DocumentsTabProps> = ({ lang }) => {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('dzpret_checked_docs');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeSubTab, setActiveSubTab] = useState<'checklist' | 'banks' | 'rules'>('checklist');

  const toggleDoc = (id: string) => {
    setCheckedDocs(prev => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('dzpret_checked_docs', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const totalDocs = DEFAULT_DOCUMENTS.length;
  const readyDocs = Object.values(checkedDocs).filter(Boolean).length;
  const progressPercent = Math.round((readyDocs / totalDocs) * 100);

  return (
    <div className="space-y-4 pb-20">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <FolderCheck className="w-5 h-5 text-emerald-400" />
          <span>{lang === 'fr' ? 'Dossier de Prêt & Banques DZ' : 'ملف القرض ودليل البنوك'}</span>
        </h2>
        <p className="text-xs text-slate-400">
          {lang === 'fr' ? 'Constitution du dossier officiel et annuaire des banques en Algérie' : 'الوثائق الرسمية المطلوبة ودليل البنوك الجزائرية'}
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
        <button
          onClick={() => setActiveSubTab('checklist')}
          className={`flex-1 py-1.5 rounded-lg font-semibold transition ${
            activeSubTab === 'checklist' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Checklist Documents' : 'قائمة الوثائق'} ({readyDocs}/{totalDocs})
        </button>
        <button
          onClick={() => setActiveSubTab('banks')}
          className={`flex-1 py-1.5 rounded-lg font-semibold transition ${
            activeSubTab === 'banks' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Annuaire Banques' : 'دليل البنوك'}
        </button>
        <button
          onClick={() => setActiveSubTab('rules')}
          className={`flex-1 py-1.5 rounded-lg font-semibold transition ${
            activeSubTab === 'rules' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          {lang === 'fr' ? 'Règles & Taux' : 'القوانين والنسب'}
        </button>
      </div>

      {/* TAB 1: CHECKLIST */}
      {activeSubTab === 'checklist' && (
        <div className="space-y-3">
          {/* Progress Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/40 shadow space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-200 font-semibold">
                {lang === 'fr' ? 'Avancement de votre dossier :' : 'جاهزية الملف :'} {readyDocs} sur {totalDocs} pièces prêtes
              </span>
              <span className="text-emerald-400 font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              {progressPercent === 100 
                ? '🎉 Votre dossier administratif est complet ! Vous pouvez vous présenter en agence bancaire.' 
                : 'Cochez chaque document au fur et à mesure de sa collecte auprès de votre employeur, APC et administration.'}
            </p>
          </div>

          {/* List of documents */}
          <div className="space-y-2">
            {DEFAULT_DOCUMENTS.map(doc => {
              const isChecked = !!checkedDocs[doc.id];

              return (
                <div
                  key={doc.id}
                  onClick={() => toggleDoc(doc.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                    isChecked 
                      ? 'bg-slate-950/60 border-emerald-900/60' 
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition ${
                    isChecked ? 'bg-emerald-500 text-slate-950 font-bold' : 'border border-slate-600'
                  }`}>
                    {isChecked ? '✓' : ''}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-xs font-bold leading-tight ${isChecked ? 'text-emerald-300 line-through' : 'text-white'}`}>
                        {lang === 'fr' ? doc.titleFr : doc.titleAr}
                      </h4>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                        {doc.requiredFor}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {lang === 'fr' ? doc.descriptionFr : doc.descriptionAr}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: ALGERIAN BANKS DIRECTORY */}
      {activeSubTab === 'banks' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-300 px-1">
            {lang === 'fr' 
              ? 'Réseau bancaire algérien : coordonnées, types de crédits et numéros d’assistance' 
              : 'دليل البنوك الناشطة في الجزائر وأرقام خدمة الزبائن'}
          </p>

          <div className="space-y-2.5">
            {ALGERIAN_BANKS.map(bank => (
              <div 
                key={bank.id}
                className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2"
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
                      <h4 className="text-sm font-bold text-white">{bank.name}</h4>
                      <p className="text-[11px] text-slate-400">{bank.fullName}</p>
                    </div>
                  </div>

                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    bank.type === 'islamic' 
                      ? 'bg-teal-950 text-teal-300 border border-teal-800' 
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}>
                    {bank.type === 'islamic' ? 'Banque Islamique' : bank.type === 'public' ? 'Banque Publique' : 'Banque Privée'}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {bank.description}
                </p>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold font-mono">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{bank.hotline}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    {bank.offersBonifiedLoan && (
                      <span className="text-amber-400">★ Taux bonifié Trésor</span>
                    )}
                    {bank.hasIslamicWindow && (
                      <span className="text-teal-400">✓ Fenêtre Islamique</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ALGERIAN BANKING RULES GUIDE */}
      {activeSubTab === 'rules' && (
        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">
                Réglementation des Taux Bonifiés en Algérie
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              En vertu des Décrets exécutifs et des Lois de Finances algériennes, le Trésor Public prend en charge une partie importante des taux d’intérêt pour l’acquisition de logements neufs (promotionnels collectifs ou individuels) :
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-slate-300 pl-1">
              <li>
                <strong className="text-amber-400">Taux de 1% :</strong> Revenus mensuels du ménage inférieurs ou égaux à 6 fois le SNMG (soit ≤ 120 000 DZD).
              </li>
              <li>
                <strong className="text-amber-400">Taux de 3% :</strong> Revenus mensuels du ménage compris entre 6 et 12 fois le SNMG (entre 120 000 DZD et 240 000 DZD).
              </li>
              <li>
                <strong className="text-slate-300">Taux standard :</strong> Pour les revenus supérieurs à 240 000 DZD ou pour l’achat de logements anciens entre particuliers.
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">
                Règle du Taux d’Endettement Maximal (30% - 40%)
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              L'Instruction de la <strong>Banque d’Algérie</strong> impose aux établissements bancaires de veiller à ce que la mensualité totale de remboursement ne dépasse pas <strong>30%</strong> du revenu régulier net de l’emprunteur. Ce plafond peut être étendu à <strong>40%</strong> en cas de co-emprunteur (conjoint) ou de niveau de revenu élevé garantissant un reste à vivre suffisant.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-400" />
              <h3 className="text-sm font-bold text-white">
                Finance Islamique en Algérie (Mourabaha & Ijara)
              </h3>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Régie par le Règlement de la Banque d’Algérie n° 20-02 et supervisée par le Haut Conseil Islamique (HCI). Elle exclut les intérêts usuraires (Riba). Le coût est matérialisé par une <strong>marge bénéficiaire fixe</strong> connue dès la signature du contrat, et la banque achète le bien avant de le céder au client.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
