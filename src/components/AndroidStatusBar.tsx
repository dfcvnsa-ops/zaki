import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, Smartphone, Globe, Download, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AndroidStatusBarProps {
  lang: 'fr' | 'ar';
  onToggleLang: () => void;
  viewMode: 'mobile' | 'responsive';
  onToggleViewMode: () => void;
  onOpenInstallGuide: () => void;
}

export const AndroidStatusBar: React.FC<AndroidStatusBarProps> = ({
  lang,
  onToggleLang,
  viewMode,
  onToggleViewMode,
  onOpenInstallGuide,
}) => {
  const [time, setTime] = useState('');
  const { isInstallable, isInstalled, install } = usePWAInstall();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (!success) {
        onOpenInstallGuide();
      }
    } else {
      onOpenInstallGuide();
    }
  };

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-slate-300 select-none">
      {/* Android System Status Bar (Clock, Carrier, Battery) */}
      <div className="flex items-center justify-between px-4 py-1.5 text-xs font-mono tracking-tight bg-slate-950/80">
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-white">{time || '10:45'}</span>
          <span className="text-[10px] text-emerald-400 font-sans font-medium px-1 rounded bg-emerald-950/60 border border-emerald-800/50">
            Mobilis 4G+
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Signal className="w-3 h-3 text-slate-300" />
          <Wifi className="w-3 h-3 text-slate-300" />
          <div className="flex items-center gap-0.5">
            <span className="text-[10px] text-slate-300">92%</span>
            <Battery className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
          </div>
        </div>
      </div>

      {/* App Bar (Brand, Flag, Quick Action Switchers) */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border-b border-emerald-900/30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center shadow-md shadow-emerald-950 border border-emerald-500/30">
            <span className="text-white font-extrabold text-sm tracking-tighter">DZ</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold text-white tracking-tight">DzPrêt</h1>
              <span className="text-xs" title="Algérie">🇩🇿</span>
              <span className="text-[10px] uppercase font-bold text-emerald-300 bg-emerald-900/60 px-1.5 py-0.2 rounded border border-emerald-700/40">
                Banque DZ
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              {lang === 'fr' ? 'Gestionnaire de prêts en Algérie (DZD)' : 'إدارة ومحاكاة القروض البنكية في الجزائر'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Always accessible Install / Sur téléphone button */}
          <button
            onClick={handleInstallClick}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg shadow-sm transition active:scale-95 ${
              isInstalled
                ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/80 hover:bg-emerald-900/80'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
            title="Installer sur téléphone (Android / iOS)"
          >
            {isInstalled ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px]">Installé</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold">Installer</span>
              </>
            )}
          </button>

          {/* Language Switch */}
          <button
            onClick={onToggleLang}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700/60 transition"
            title="Changer la langue / تغيير اللغة"
          >
            <Globe className="w-3 h-3 text-emerald-400" />
            <span>{lang === 'fr' ? 'عربي' : 'FR'}</span>
          </button>

          {/* Toggle Device Frame on wide screens */}
          <button
            onClick={onToggleViewMode}
            className="hidden md:flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-lg border border-slate-700/50 transition"
            title={viewMode === 'mobile' ? 'Mode Plein Écran' : 'Cadre Smartphone Android'}
          >
            <Smartphone className="w-3 h-3 text-slate-300" />
            <span className="text-[10px]">{viewMode === 'mobile' ? 'Plein' : 'Cadre'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
