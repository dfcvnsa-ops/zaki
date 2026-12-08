import { BankLoan, LoanCategory, PaymentScheduleItem, PrepaymentSimulation } from '../types/loan';
import { LOAN_CATEGORIES } from '../data/banks';

/**
 * Format a number into Algerian Dinars (DZD) format
 * Example: 1500000 -> "1 500 000,00 DZD"
 */
export function formatDZD(amount: number, forceDecimals: boolean = false): string {
  if (isNaN(amount) || amount === null || amount === undefined) return '0,00 DZD';
  
  const hasDecimals = forceDecimals || (amount % 1 !== 0);
  const fixedStr = hasDecimals ? amount.toFixed(2) : Math.round(amount).toString();
  const parts = fixedStr.split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  
  if (parts[1] !== undefined) {
    return `${intPart},${parts[1]} DZD`;
  }
  return `${intPart} DZD`;
}

/**
 * Safely parse user input that may contain commas or periods (e.g., "35000,50" -> 35000.5)
 */
export function parseDZDInput(input: string | number): number {
  if (typeof input === 'number') return isNaN(input) ? 0 : input;
  if (!input) return 0;
  // Replace comma with period and strip extra non-numeric characters except decimal dot
  const clean = input.replace(/\s/g, '').replace(',', '.');
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

/**
 * Generate monthly schedule items for a loan
 */
export function calculateAmortizationSchedule(
  principal: number,
  durationMonths: number,
  annualRatePercent: number,
  annualInsuranceRatePercent: number,
  startDateStr: string,
  paymentDayOfMonth: number = 26,
  isIslamic: boolean = false
): {
  monthlyPayment: number;
  totalInterest: number;
  totalInsurance: number;
  totalCost: number;
  schedule: PaymentScheduleItem[];
} {
  const schedule: PaymentScheduleItem[] = [];
  const start = new Date(startDateStr);
  const monthlyInsuranceRate = (annualInsuranceRatePercent / 100) / 12;
  const monthlyInsurance = principal * monthlyInsuranceRate;

  let monthlyPrincipalAndInterest = 0;
  let totalInterest = 0;

  if (isIslamic) {
    // Islamic Murabaha: Fixed profit margin
    // Total profit = Principal * (rate / 100) * (duration in years)
    const durationYears = durationMonths / 12;
    totalInterest = principal * (annualRatePercent / 100) * durationYears;
    const monthlyPrincipal = principal / durationMonths;
    const monthlyProfit = totalInterest / durationMonths;
    monthlyPrincipalAndInterest = monthlyPrincipal + monthlyProfit;

    let balance = principal;

    for (let i = 1; i <= durationMonths; i++) {
      const dueDate = new Date(start.getFullYear(), start.getMonth() + i - 1, paymentDayOfMonth);
      balance -= monthlyPrincipal;
      const rem = balance < 1 ? 0 : balance;

      schedule.push({
        installmentNumber: i,
        dueDate: dueDate.toISOString().split('T')[0],
        principalPayment: monthlyPrincipal,
        interestPayment: monthlyProfit,
        insurancePayment: monthlyInsurance,
        totalPayment: monthlyPrincipalAndInterest + monthlyInsurance,
        remainingBalance: rem,
        isPaid: false,
        paymentMethod: 'prelevement_auto',
      });
    }
  } else {
    // Standard compound interest amortization formula
    const r = (annualRatePercent / 100) / 12;
    if (r === 0) {
      monthlyPrincipalAndInterest = principal / durationMonths;
    } else {
      monthlyPrincipalAndInterest = (principal * r * Math.pow(1 + r, durationMonths)) / (Math.pow(1 + r, durationMonths) - 1);
    }

    let balance = principal;

    for (let i = 1; i <= durationMonths; i++) {
      const dueDate = new Date(start.getFullYear(), start.getMonth() + i - 1, paymentDayOfMonth);
      const interestForMonth = balance * r;
      const principalForMonth = monthlyPrincipalAndInterest - interestForMonth;
      balance -= principalForMonth;
      totalInterest += interestForMonth;
      const rem = balance < 1 ? 0 : balance;

      schedule.push({
        installmentNumber: i,
        dueDate: dueDate.toISOString().split('T')[0],
        principalPayment: principalForMonth,
        interestPayment: interestForMonth,
        insurancePayment: monthlyInsurance,
        totalPayment: monthlyPrincipalAndInterest + monthlyInsurance,
        remainingBalance: rem,
        isPaid: false,
        paymentMethod: 'prelevement_auto',
      });
    }
  }

  const totalInsurance = monthlyInsurance * durationMonths;
  const totalCost = principal + totalInterest + totalInsurance;
  const monthlyPayment = monthlyPrincipalAndInterest + monthlyInsurance;

  return {
    monthlyPayment,
    totalInterest,
    totalInsurance,
    totalCost,
    schedule,
  };
}

/**
 * Calculate principal loan amount from a fixed monthly installment / budget (Reverse calculation)
 * Ex: For a fixed monthly payment of 35 000 DZD over 20 years at 1% bonified rate,
 * how much capital can the user borrow?
 */
export function calculatePrincipalFromMonthlyPayment(
  monthlyPayment: number,
  durationMonths: number,
  annualRatePercent: number,
  annualInsuranceRatePercent: number = 0.35,
  isIslamic: boolean = false
): {
  principalAmount: number;
  totalInterest: number;
  totalInsurance: number;
  totalCost: number;
} {
  if (monthlyPayment <= 0 || durationMonths <= 0) {
    return { principalAmount: 0, totalInterest: 0, totalInsurance: 0, totalCost: 0 };
  }

  const monthlyInsuranceRate = (annualInsuranceRatePercent / 100) / 12;
  let principal = 0;

  if (isIslamic) {
    // factor = 1/n + rate/1200 + insuranceRate
    const factor = (1 / durationMonths) + ((annualRatePercent / 100) / 12) + monthlyInsuranceRate;
    principal = monthlyPayment / factor;
  } else {
    const r = (annualRatePercent / 100) / 12;
    if (r === 0) {
      const factor = (1 / durationMonths) + monthlyInsuranceRate;
      principal = monthlyPayment / factor;
    } else {
      const amortizationFactor = (r * Math.pow(1 + r, durationMonths)) / (Math.pow(1 + r, durationMonths) - 1);
      const totalFactor = amortizationFactor + monthlyInsuranceRate;
      principal = monthlyPayment / totalFactor;
    }
  }

  // Round principal to nearest 1000 DZD for realistic bank offers
  principal = Math.max(0, Math.round(principal / 1000) * 1000);

  // Recalculate exact total costs with this principal
  const durationYears = durationMonths / 12;
  let totalInterest = 0;

  if (isIslamic) {
    totalInterest = principal * (annualRatePercent / 100) * durationYears;
  } else {
    const r = (annualRatePercent / 100) / 12;
    const monthlyPI = r === 0 
      ? principal / durationMonths 
      : (principal * r * Math.pow(1 + r, durationMonths)) / (Math.pow(1 + r, durationMonths) - 1);
    totalInterest = (monthlyPI * durationMonths) - principal;
  }

  const totalInsurance = principal * monthlyInsuranceRate * durationMonths;
  const totalCost = principal + totalInterest + totalInsurance;

  return {
    principalAmount: principal,
    totalInterest: Math.max(0, totalInterest),
    totalInsurance: Math.max(0, totalInsurance),
    totalCost: Math.max(0, totalCost),
  };
}


/**
 * Simulate early partial or total repayment
 */
export function simulateEarlyRepayment(
  loan: BankLoan,
  prepaymentAmount: number,
  reductionType: 'duration' | 'monthly_payment',
  penaltyRatePercent: number = 1.0 // 1% conventionnel en Algérie
): PrepaymentSimulation {
  // Find current remaining balance from unpaid installments
  const unpaidItems = loan.schedule.filter(s => !s.isPaid);
  const currentRemaining = unpaidItems.length > 0 ? unpaidItems[0].remainingBalance + unpaidItems[0].principalPayment : 0;
  
  const isIslamic = LOAN_CATEGORIES[loan.category]?.isIslamic || false;
  const actualPenaltyRate = isIslamic ? 0 : penaltyRatePercent;
  const penaltyAmount = prepaymentAmount * (actualPenaltyRate / 100);

  const effectivePrincipalReduction = prepaymentAmount;
  const newBalance = Math.max(0, currentRemaining - effectivePrincipalReduction);
  const remainingMonths = unpaidItems.length;

  const r = (loan.annualRate / 100) / 12;
  const monthlyInsurance = loan.principalAmount * ((loan.annualInsuranceRate / 100) / 12);

  let newMonthlyPayment = loan.monthlyPayment;
  let newRemainingMonths = remainingMonths;
  let savedInterest = 0;

  if (newBalance <= 0) {
    // Total early repayment
    newMonthlyPayment = 0;
    newRemainingMonths = 0;
    const oldFutureInterest = unpaidItems.reduce((acc, item) => acc + item.interestPayment, 0);
    savedInterest = oldFutureInterest - penaltyAmount;
  } else if (reductionType === 'monthly_payment') {
    // Keep same remaining duration, reduce monthly payment
    if (r === 0) {
      newMonthlyPayment = (newBalance / remainingMonths) + monthlyInsurance;
    } else {
      const pAndI = (newBalance * r * Math.pow(1 + r, remainingMonths)) / (Math.pow(1 + r, remainingMonths) - 1);
      newMonthlyPayment = pAndI + monthlyInsurance;
    }
    const oldFutureInterest = unpaidItems.reduce((acc, item) => acc + item.interestPayment, 0);
    const newTotalFutureInterest = (newMonthlyPayment - monthlyInsurance) * remainingMonths - newBalance;
    savedInterest = Math.max(0, oldFutureInterest - newTotalFutureInterest - penaltyAmount);
  } else {
    // Keep same monthly payment, shorten duration
    const currentPI = loan.monthlyPayment - monthlyInsurance;
    if (r > 0) {
      // n = -ln(1 - (newBalance * r / PI)) / ln(1 + r)
      const numerator = 1 - (newBalance * r) / currentPI;
      if (numerator > 0) {
        newRemainingMonths = Math.ceil(-Math.log(numerator) / Math.log(1 + r));
      } else {
        newRemainingMonths = 1;
      }
    } else {
      newRemainingMonths = Math.ceil(newBalance / currentPI);
    }
    const oldFutureInterest = unpaidItems.reduce((acc, item) => acc + item.interestPayment, 0);
    const newTotalFutureInterest = currentPI * newRemainingMonths - newBalance;
    savedInterest = Math.max(0, oldFutureInterest - newTotalFutureInterest - penaltyAmount);
  }

  return {
    prepaymentAmount,
    reductionType,
    penaltyRatePercent: actualPenaltyRate,
    penaltyAmount,
    newMonthlyPayment,
    newRemainingMonths,
    savedInterest,
  };
}

/**
 * Initial sample loans in Algeria
 */
export function getInitialAlgerianLoans(): BankLoan[] {
  // 1. Crédit Immobilier CNEP de 4 500 000 DZD sur 20 ans (240 mois)
  const cnepCalc = calculateAmortizationSchedule(
    4500000,
    240,
    5.75,
    0.35,
    '2024-01-01',
    26,
    false
  );
  
  // Mark first 14 months as paid
  const cnepSchedule = cnepCalc.schedule.map((item, idx) => {
    if (idx < 14) {
      return {
        ...item,
        isPaid: true,
        paidDate: item.dueDate,
        paymentMethod: 'ccp_baridimob' as const,
        receiptNumber: `CCP-2024-${1000 + idx}`,
        notes: 'Prélèvement automatique CCP Algérie Poste',
      };
    }
    return item;
  });

  const cnepLoan: BankLoan = {
    id: 'loan-cnep-immo',
    title: 'Crédit Logement CNEP (Appartement F3)',
    bankId: 'cnep',
    category: 'immobilier_standard',
    principalAmount: 4500000,
    durationMonths: 240,
    annualRate: 5.75,
    annualInsuranceRate: 0.35,
    startDate: '2024-01-01',
    paymentDayOfMonth: 26,
    monthlyPayment: cnepCalc.monthlyPayment,
    totalInterest: cnepCalc.totalInterest,
    totalInsurance: cnepCalc.totalInsurance,
    totalCost: cnepCalc.totalCost,
    status: 'active',
    accountType: 'ccp',
    accountNumber: '0012345678 Clé 45',
    schedule: cnepSchedule,
    notes: 'Dossier CNEP Agence Bab Ezzouar. Assurance décès-invalidité SAA incluse.',
  };

  // 2. Crédit Véhicule Algérie BNA (Fiat 500 Hybrid usine Oran) de 1 600 000 DZD sur 48 mois
  const bnaCalc = calculateAmortizationSchedule(
    1600000,
    48,
    7.5,
    0.4,
    '2024-08-01',
    28,
    false
  );

  const bnaSchedule = bnaCalc.schedule.map((item, idx) => {
    if (idx < 7) {
      return {
        ...item,
        isPaid: true,
        paidDate: item.dueDate,
        paymentMethod: 'virement_bancaire' as const,
        receiptNumber: `BNA-VIR-${5400 + idx}`,
        notes: 'Virement depuis compte chèque BNA',
      };
    }
    return item;
  });

  const bnaLoan: BankLoan = {
    id: 'loan-bna-auto',
    title: 'Crédit Auto BNA (Fiat Assemblée en Algérie)',
    bankId: 'bna',
    category: 'consommation_vehicule',
    principalAmount: 1600000,
    durationMonths: 48,
    annualRate: 7.5,
    annualInsuranceRate: 0.4,
    startDate: '2024-08-01',
    paymentDayOfMonth: 28,
    monthlyPayment: bnaCalc.monthlyPayment,
    totalInterest: bnaCalc.totalInterest,
    totalInsurance: bnaCalc.totalInsurance,
    totalCost: bnaCalc.totalCost,
    status: 'active',
    accountType: 'bank_account',
    accountNumber: '00100 23456789012 34',
    schedule: bnaSchedule,
    notes: 'Véhicule neuf usine Fiat Tafraoui (Oran). Facture proforma et carte grise.',
  };

  return [cnepLoan, bnaLoan];
}
