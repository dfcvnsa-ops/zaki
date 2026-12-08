import React, { useState } from 'react';
import { 
  X, 
  Smartphone, 
  Download, 
  Copy, 
  Check, 
  Share2, 
  QrCode, 
  ExternalLink, 
  CheckCircle2,
  Apple,
  Package,
  ShieldCheck,
  FileCode,
  AlertTriangle,
  Info
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'fr' | 'ar';
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const { isInstallable, isIOS, install } = usePWAInstall();
  const [activePlatform, setActivePlatform] = useState<'android' | 'apk' | 'ios'>(isIOS ? 'ios' : 'android');
  const [copied, setCopied] = useState(false);
  const [copiedPublic, setCopiedPublic] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!isOpen) return null;

  const rawUrl = typeof window !== 'undefined' ? window.location.href : 'https://ais-pre-pab52slk32d7fei366qsdy-92812122477.europe-west1.run.app';
  
  // Use public shared URL (ais-pre-) instead of private developer preview (ais-dev-)
  // so external bots (PWABuilder, Puppeteer, Lighthouse) and phones without developer login can access it
  const publicUrl = rawUrl.includes('ais-dev-')
    ? rawUrl.replace('ais-dev-', 'ais-pre-')
    : rawUrl.startsWith('http://localhost')
    ? 'https://ais-pre-pab52slk32d7fei366qsdy-92812122477.europe-west1.run.app'
    : rawUrl;

  const pwabuilderUrl = `https://www.pwabuilder.com/?site=${encodeURIComponent(publicUrl)}`;

  const handleCopyPublic = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(publicUrl);
      setCopiedPublic(true);
      setTimeout(() => setCopiedPublic(false), 2500);
    }
  };

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeInstall = async () => {
    if (isInstallable) {
      const res = await install();
      if (res) {
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-slate-900 border border-emerald-600/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border-b border-emerald-900/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                <span>{lang === 'fr' ? 'Installer sur Téléphone / APK' : 'تثبيت التطبيق / ملف APK'}</span>
                <span className="text-xs bg-emerald-900/80 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-700/50">
                  Android & iOS
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {lang === 'fr' 
                  ? 'Installation 1-clic WebAPK ou génération APK autonome' 
                  : 'تثبيت فوري بدون متصفح أو الحصول على ملف APK مستقل'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-5 overflow-y-auto space-y-4">
          
          {/* Direct Install Button if supported by browser */}
          {isInstallable && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                  <Download className="w-5 h-5 font-bold" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-300">
                    {lang === 'fr' ? 'Installation en 1 clic disponible !' : 'التثبيت المباشر متاح بنقرة واحدة!'}
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    {lang === 'fr' ? 'Votre navigateur permet d’ajouter directement l’application.' : 'متصفحك يدعم التثبيت الفوري الآن.'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleNativeInstall}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'fr' ? 'Installer maintenant' : 'تثبيت الآن'}</span>
              </button>
            </div>
          )}

          {/* Platform Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
            <button
              onClick={() => setActivePlatform('android')}
              className={`py-2 px-2 rounded-xl font-bold transition flex flex-col items-center justify-center gap-1 ${
                activePlatform === 'android'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android Chrome</span>
            </button>
            <button
              onClick={() => setActivePlatform('apk')}
              className={`py-2 px-2 rounded-xl font-bold transition flex flex-col items-center justify-center gap-1 ${
                activePlatform === 'apk'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Package className="w-3.5 h-3.5 text-amber-400" />
              <span>Fichier .APK</span>
            </button>
            <button
              onClick={() => setActivePlatform('ios')}
              className={`py-2 px-2 rounded-xl font-bold transition flex flex-col items-center justify-center gap-1 ${
                activePlatform === 'ios'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Apple className="w-3.5 h-3.5" />
              <span>iPhone (iOS)</span>
            </button>
          </div>

          {/* TAB 1: Android Chrome WebAPK */}
          {activePlatform === 'android' && (
            <div className="space-y-2.5">
              <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-600/40 text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Méthode officielle Google WebAPK (Recommandée)</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Android transforme automatiquement DzPrêt en <strong>application native</strong> sur votre smartphone sans avoir besoin de manipuler de fichier APK ni d'activer les « sources inconnues ».
                </p>
              </div>

              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>{lang === 'fr' ? 'Installation en 3 étapes :' : 'خطوات التثبيت :'}</span>
              </h4>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-900/60 text-emerald-400 border border-emerald-700/50 flex items-center justify-center font-bold text-xs shrink-0">
                    1
                  </div>
                  <div>
                    <strong className="text-white">Ouvrez le lien dans Google Chrome</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Sur votre smartphone Android.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-900/60 text-emerald-400 border border-emerald-700/50 flex items-center justify-center font-bold text-xs shrink-0">
                    2
                  </div>
                  <div>
                    <strong className="text-white">Appuyez sur les 3 points (⋮) en haut à droite</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Dans le menu du navigateur Chrome.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-emerald-800/40 bg-emerald-950/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0">
                    3
                  </div>
                  <div>
                    <strong className="text-emerald-300">Appuyez sur « Installer l'application »</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      (Ou « Ajouter à l'écran d'accueil »). L'icône DzPrêt se crée immédiatement comme n'importe quelle app du Play Store !
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Télécharger le fichier APK */}
          {activePlatform === 'apk' && (
            <div className="space-y-3">
              {/* Explication Erreur PWABuilder / 404 Not Found */}
              <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 text-xs space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Si vous voyez « 404 Page not found » ou « Missing Name » sur PWABuilder :</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  L'adresse publique <code className="text-amber-300 font-mono">ais-pre-...</code> renvoie <strong>404</strong> tant que le partage n'est pas activé dans l'interface AI Studio !
                </p>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-amber-500/30 text-[11px] text-amber-200 space-y-1">
                  <strong className="text-white block">👉 Comment activer le lien en 10 secondes :</strong>
                  <p>1. En haut à droite de votre écran AI Studio, cliquez sur le bouton <strong>« Partager »</strong> (Share).</p>
                  <p>2. Activez le partage public. L'adresse <code className="font-mono text-emerald-300">ais-pre-...</code> devient instantanément accessible.</p>
                  <p>3. Relancez ensuite PWABuilder : le manifest sera détecté à 100% sans aucune erreur 404 !</p>
                </div>
              </div>

              {/* Lien public à utiliser pour PWABuilder */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Adresse publique à coller dans PWABuilder :</span>
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={publicUrl}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono truncate select-all"
                  />
                  <button
                    onClick={handleCopyPublic}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                      copiedPublic
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    {copiedPublic ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-white" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Instructions PWABuilder / TWA */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-700/40 space-y-3">
                <h4 className="text-xs font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-slate-950 flex items-center justify-center font-bold text-xs">
                    1
                  </span>
                  <span>Générer le fichier .APK en 1 clic</span>
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  PWABuilder (outil officiel Microsoft & Google) transforme cette URL publique en un fichier APK installable sur n'importe quel Android.
                </p>

                <a
                  href={pwabuilderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg transition active:scale-95"
                >
                  <Package className="w-4 h-4" />
                  <span>Ouvrir PWABuilder avec le bon lien public</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <div className="text-[11px] text-slate-400 space-y-1.5 pt-1 border-t border-slate-800">
                  <p className="font-semibold text-slate-300">Sur la page PWABuilder :</p>
                  <p>1. Le score sera vert (Nom : <strong>DzPrêt</strong>, Description et Icônes détectés).</p>
                  <p>2. Cliquez sur <strong>« Package for Stores »</strong> en haut à droite.</p>
                  <p>3. Choisissez la carte <strong>« Android »</strong> et cliquez sur <strong>« Generate »</strong>.</p>
                  <p>4. Téléchargez votre fichier <strong>.apk</strong> et installez-le sur votre téléphone !</p>
                </div>
              </div>

              {/* Comparatif WebAPK vs APK */}
              <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Conseil d'utilisation :</span>
                </span>
                <p>
                  L'installation directe depuis Chrome (onglet <strong>Android Chrome</strong>) est plus simple : elle crée la même application sans devoir télécharger de fichier manuel et se met à jour automatiquement.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: iPhone iOS */}
          {activePlatform === 'ios' && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>{lang === 'fr' ? 'Étapes pour iPhone / iPad (Safari) :' : 'خطوات التثبيت على آيفون (Safari) :'}</span>
              </h4>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-900/60 text-emerald-400 border border-emerald-700/50 flex items-center justify-center font-bold text-xs shrink-0">
                    1
                  </div>
                  <div>
                    <strong className="text-white">Ouvrez le lien dans Safari</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Sur iOS, Apple réserve l'installation uniquement au navigateur Safari.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-900/60 text-emerald-400 border border-emerald-700/50 flex items-center justify-center font-bold text-xs shrink-0">
                    2
                  </div>
                  <div>
                    <strong className="text-white">Appuyez sur le bouton Partager</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      L'icône en forme de carré avec une flèche vers le haut (⎋) en bas de l'écran.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-emerald-800/40 bg-emerald-950/10 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0">
                    3
                  </div>
                  <div>
                    <strong className="text-emerald-300">Sélectionnez « Sur l'écran d'accueil »</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Faites défiler le menu vers le bas pour trouver cette option.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-900/60 text-emerald-400 border border-emerald-700/50 flex items-center justify-center font-bold text-xs shrink-0">
                    4
                  </div>
                  <div>
                    <strong className="text-white">Touchez « Ajouter »</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      L'application est maintenant sur votre écran d'accueil avec son icône DzPrêt !
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Share & Open on phone section */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{lang === 'fr' ? 'Ouvrir sur votre smartphone :' : 'فتح التطبيق على هاتفك :'}</span>
              </span>
              <button
                onClick={() => setShowQR(!showQR)}
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{showQR ? (lang === 'fr' ? 'Masquer QR' : 'إخفاء QR') : (lang === 'fr' ? 'Afficher QR Code' : 'رمز QR')}</span>
              </button>
            </div>

            {/* QR Code view */}
            {showQR && (
              <div className="p-4 rounded-xl bg-white flex flex-col items-center justify-center gap-2">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(publicUrl)}`} 
                  alt="QR Code pour installer sur téléphone" 
                  className="w-40 h-40"
                />
                <p className="text-[11px] text-slate-800 font-medium text-center">
                  Scannez avec l'appareil photo de votre smartphone pour l'ouvrir directement sans mot de passe.
                </p>
              </div>
            )}

            {/* Copy Link input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={publicUrl}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 font-mono truncate select-all"
              />
              <button
                onClick={handleCopy}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shrink-0 ${
                  copied 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>{lang === 'fr' ? 'Copié !' : 'تم النسخ'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{lang === 'fr' ? 'Copier le lien' : 'نسخ الرابط'}</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center">
              💡 Ce lien public s'ouvre directement sur n'importe quel smartphone sans exiger de compte Google.
            </p>
          </div>

          {/* Advantages */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-2">
              <span className="text-emerald-400 font-bold">⚡</span>
              <span>Lancement instantané</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-2">
              <span className="text-emerald-400 font-bold">🔒</span>
              <span>Données 100% hors-ligne</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg"
          >
            {lang === 'fr' ? 'Fermer' : 'إغلاق'}
          </button>
        </div>
      </div>
    </div>
  );
};
