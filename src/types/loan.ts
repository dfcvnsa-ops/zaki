export type LoanCategory = 
  | 'immobilier_bonifie_1' // 1% bonifié par le Trésor public (Revenu <= 6x SNMG)
  | 'immobilier_bonifie_3' // 3% bonifié par le Trésor public (Revenu 6 à 12x SNMG)
  | 'immobilier_standard'  // Crédit immobilier classique (CNEP, BNA, BEA, etc.)
  | 'consommation_vehicule'// Crédit véhicule fabriqué/assemblé en Algérie
  | 'consommation_equipement' // Électroménager et biens d'équipement algériens
  | 'mourabaha_immobiliere' // Finance Islamique (Banque Al Baraka, Al Salam, BNA Islamique...)
  | 'mourabaha_consommation' // Mourabaha biens de consommation
  | 'professionnel_investissement'; // Crédit investissement / PME / ANGEM / CNAC

export interface BankInfo {
  id: string;
  name: string;
  shortName: string;
  fullName: string;
  type: 'public' | 'private' | 'islamic';
  color: string;
  logoText: string;
  description: string;
  hotline: string;
  hasIslamicWindow: boolean;
  offersBonifiedLoan: boolean;
  averageRate: number; // in percent
}

export interface PaymentScheduleItem {
  installmentNumber: number;
  dueDate: string; // YYYY-MM-DD
  principalPayment: number; // Capital amorti
  interestPayment: number; // Intérêts ou marge
  insurancePayment: number; // Assurance emprunteur
  totalPayment: number; // Total mensualité
  remainingBalance: number; // Capital restant dû
  isPaid: boolean;
  paidDate?: string;
  paymentMethod?: 'ccp_baridimob' | 'virement_bancaire' | 'prelevement_auto' | 'especes';
  receiptNumber?: string;
  notes?: string;
}

export interface BankLoan {
  id: string;
  title: string;
  bankId: string;
  category: LoanCategory;
  principalAmount: number; // DZD
  durationMonths: number;
  annualRate: number; // %
  annualInsuranceRate: number; // % (ex: 0.35%)
  startDate: string; // YYYY-MM-DD
  paymentDayOfMonth: number; // ex: 26 (date virement paie/CCP)
  monthlyPayment: number; // DZD
  totalInterest: number; // DZD
  totalInsurance: number; // DZD
  totalCost: number; // DZD
  status: 'active' | 'completed' | 'pending';
  accountType: 'ccp' | 'bank_account';
  accountNumber?: string;
  schedule: PaymentScheduleItem[];
  notes?: string;
}

export interface UserFinancialProfile {
  monthlySalaryDZD: number; // Salaire net mensuel
  coBorrowerSalaryDZD: number; // Salaire conjoint (le cas échéant)
  otherExpensesDZD: number; // Autres engagements / crédits en cours
  employerType: 'fonction_publique' | 'entreprise_publique' | 'secteur_prive' | 'profession_liberale' | 'retraite';
  accountProvider: 'algerie_poste_ccp' | 'banque';
}

export interface PrepaymentSimulation {
  prepaymentAmount: number;
  reductionType: 'duration' | 'monthly_payment';
  penaltyRatePercent: number; // Pénalité de remboursement anticipé (généralement 1% à 2% max selon Banque d'Algérie, ou 0% Mourabaha)
  penaltyAmount: number;
  newMonthlyPayment: number;
  newRemainingMonths: number;
  savedInterest: number;
}
