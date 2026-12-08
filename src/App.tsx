import React, { useState, useEffect } from 'react';
import { BankLoan } from './types/loan';
import { getInitialAlgerianLoans } from './utils/loanCalculations';
import { AndroidStatusBar } from './components/AndroidStatusBar';
import { AndroidNavBar, NavTab } from './components/AndroidNavBar';
import { LoanTrackerDashboard } from './components/LoanTrackerDashboard';
import { ScheduleTrackingTab } from './components/ScheduleTrackingTab';
import { ManageLoanTab } from './components/ManageLoanTab';
import { AddLoanModal } from './components/AddLoanModal';
import { InstallGuideModal } from './components/InstallGuideModal';

export default function App() {
  const [lang, setLang] = useState<'fr' | 'ar'>('fr');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [viewMode, setViewMode] = useState<'mobile' | 'responsive'>('mobile');
  
  // Modals
  const [isAddLoanOpen, setIsAddLoanOpen] = useState(false);
  const [isInstallGuideOpen, setIsInstallGuideOpen] = useState(false);

  // Loans state with localStorage persistence
  const [loans, setLoans] = useState<BankLoan[]>(() => {
    try {
      const saved = localStorage.getItem('dzpret_loans_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return getInitialAlgerianLoans();
  });

  const [selectedLoanId, setSelectedLoanId] = useState<string>(() => loans[0]?.id || '');

  // Keep selectedLoanId valid
  useEffect(() => {
    if (!loans.some(l => l.id === selectedLoanId) && loans.length > 0) {
      setSelectedLoanId(loans[0].id);
    }
  }, [loans, selectedLoanId]);

  // Sync loans to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('dzpret_loans_v1', JSON.stringify(loans));
    } catch (e) {
      console.error(e);
    }
  }, [loans]);

  const currentLoan = loans.find(l => l.id === selectedLoanId) || loans[0];

  // Handlers
  const handleAddLoan = (newLoan: BankLoan) => {
    setLoans(prev => [newLoan, ...prev]);
    setSelectedLoanId(newLoan.id);
  };

  const handleUpdateLoan = (updated: BankLoan) => {
    setLoans(prev => prev.map(l => l.id === updated.id ? updated : l));
  };

  const handleDeleteLoan = (loanId: string) => {
    setLoans(prev => prev.filter(l => l.id !== loanId));
  };

  const handleMarkPaymentPaid = (loanId: string, installmentNumber: number, receiptData?: any) => {
    setLoans(prev => prev.map(loan => {
      if (loan.id !== loanId) return loan;
      const updatedSchedule = loan.schedule.map(item => {
        if (item.installmentNumber === installmentNumber) {
          return {
            ...item,
            isPaid: true,
            paidDate: receiptData?.paidDate || new Date().toISOString().split('T')[0],
            paymentMethod: receiptData?.paymentMethod || 'ccp_baridimob',
            receiptNumber: receiptData?.receiptNumber,
          };
        }
        return item;
      });

      const allPaid = updatedSchedule.every(s => s.isPaid);
      return {
        ...loan,
        schedule: updatedSchedule,
        status: allPaid ? 'completed' : loan.status,
      };
    }));
  };

  const handleTogglePaymentFromSchedule = (loanId: string, installmentNumber: number) => {
    setLoans(prev => prev.map(loan => {
      if (loan.id !== loanId) return loan;
      const updatedSchedule = loan.schedule.map(item => {
        if (item.installmentNumber === installmentNumber) {
          const nextPaid = !item.isPaid;
          return {
            ...item,
            isPaid: nextPaid,
            paidDate: nextPaid ? new Date().toISOString().split('T')[0] : undefined,
          };
        }
        return item;
      });
      const allPaid = updatedSchedule.every(s => s.isPaid);
      return {
        ...loan,
        schedule: updatedSchedule,
        status: allPaid ? 'completed' : 'active',
      };
    }));
  };

  const handlePayUntilDate = (loanId: string, targetDate: string) => {
    setLoans(prev => prev.map(loan => {
      if (loan.id !== loanId) return loan;
      const targetTime = new Date(targetDate).getTime();
      const updatedSchedule = loan.schedule.map(item => {
        const itemTime = new Date(item.dueDate).getTime();
        const shouldBePaid = itemTime <= targetTime;
        return {
          ...item,
          isPaid: shouldBePaid,
          paidDate: shouldBePaid ? (item.paidDate || item.dueDate) : undefined,
        };
      });
      const allPaid = updatedSchedule.every(s => s.isPaid);
      return {
        ...loan,
        schedule: updatedSchedule,
        status: allPaid ? 'completed' : 'active',
      };
    }));
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex justify-center ${lang === 'ar' ? 'font-tajawal' : ''}`}>
      {/* Smartphone layout container */}
      <div 
        className={`w-full transition-all duration-300 relative flex flex-col ${
          viewMode === 'mobile' 
            ? 'max-w-md min-h-screen bg-slate-950 sm:my-3 sm:border sm:border-slate-800 sm:rounded-3xl sm:shadow-2xl overflow-hidden' 
            : 'max-w-3xl min-h-screen bg-slate-950'
        }`}
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        {/* Android Top Status Bar & App Header */}
        <AndroidStatusBar
          lang={lang}
          onToggleLang={() => setLang(l => l === 'fr' ? 'ar' : 'fr')}
          viewMode={viewMode}
          onToggleViewMode={() => setViewMode(v => v === 'mobile' ? 'responsive' : 'mobile')}
          onOpenInstallGuide={() => setIsInstallGuideOpen(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-3.5 sm:p-4 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <LoanTrackerDashboard
              loans={loans}
              currentLoan={currentLoan}
              onSelectLoanId={(id) => setSelectedLoanId(id)}
              onNavigateToSchedule={() => setActiveTab('schedule')}
              onNavigateToManage={() => setActiveTab('manage')}
              onMarkPaymentPaid={handleMarkPaymentPaid}
              onOpenInstallGuide={() => setIsInstallGuideOpen(true)}
              lang={lang}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleTrackingTab
              currentLoan={currentLoan}
              loans={loans}
              onSelectLoanId={(id) => setSelectedLoanId(id)}
              onTogglePaid={handleTogglePaymentFromSchedule}
              onPayUntilDate={handlePayUntilDate}
              lang={lang}
            />
          )}

          {activeTab === 'manage' && (
            <ManageLoanTab
              loans={loans}
              currentLoan={currentLoan}
              onSelectLoanId={(id) => setSelectedLoanId(id)}
              onUpdateLoan={handleUpdateLoan}
              onDeleteLoan={handleDeleteLoan}
              onOpenAddLoan={() => setIsAddLoanOpen(true)}
              lang={lang}
            />
          )}
        </main>

        {/* Android Material 3 Bottom Navigation Bar */}
        <AndroidNavBar
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          lang={lang}
        />

        {/* Add Loan Modal */}
        <AddLoanModal
          isOpen={isAddLoanOpen}
          onClose={() => setIsAddLoanOpen(false)}
          onAddLoan={handleAddLoan}
          lang={lang}
        />

        {/* Install Guide Modal (Android / iOS) */}
        <InstallGuideModal
          isOpen={isInstallGuideOpen}
          onClose={() => setIsInstallGuideOpen(false)}
          lang={lang}
        />
      </div>
    </div>
  );
}
