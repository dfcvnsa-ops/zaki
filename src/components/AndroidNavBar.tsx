import React from 'react';
import { Home, CalendarCheck, Settings, CreditCard } from 'lucide-react';

export type NavTab = 'dashboard' | 'schedule' | 'manage';

interface AndroidNavBarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  lang: 'fr' | 'ar';
}

export const AndroidNavBar: React.FC<AndroidNavBarProps> = ({
  activeTab,
  onTabChange,
  lang,
}) => {
  const tabs = [
    {
      id: 'dashboard' as NavTab,
      labelFr: 'Suivi du Prêt',
      labelAr: 'متابعة القرض',
      icon: Home,
    },
    {
      id: 'schedule' as NavTab,
      labelFr: 'Échéancier',
      labelAr: 'الأقساط',
      icon: CalendarCheck,
    },
    {
      id: 'manage' as NavTab,
      labelFr: 'Mon Prêt',
      labelAr: 'إعدادات القرض',
      icon: Settings,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 safe-bottom">
      <div className="max-w-md mx-auto flex items-center justify-around px-2 py-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-4 rounded-2xl transition-all duration-200 flex-1 ${
                isActive
                  ? 'text-emerald-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div
                className={`flex items-center justify-center w-12 h-7 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-950/90 text-emerald-300 ring-1 ring-emerald-500/40 shadow-sm'
                    : 'text-slate-400'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              </div>

              <span className="text-[11px] mt-1 tracking-tight truncate">
                {lang === 'fr' ? tab.labelFr : tab.labelAr}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
