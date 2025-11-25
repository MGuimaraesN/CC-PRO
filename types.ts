export enum Currency {
  BRL = 'BRL',
  USD = 'USD',
}

export enum TransactionType {
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME',
}

export interface CreditCard {
  id: string;
  name: string;
  last4Digits: string;
  closingDay: number; // Day of month the invoice closes
  dueDay: number; // Day of month the invoice is due
  limit: number;
  color: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string; // ISO String
  type: TransactionType;
  category: string;
  tags: string[];
  creditCardId?: string; // Optional, if paid by card
  
  // Installment Logic
  isInstallment: boolean;
  installmentNumber?: number; // Current installment (e.g., 1)
  totalInstallments?: number; // Total (e.g., 10)
  installmentGroupId?: string; // UUID to link all installments of the same purchase
  
  // Recurring Logic
  isRecurring: boolean;
}

export interface Budget {
  id: string;
  category: string;
  amount: number;
  period: 'MONTHLY' | 'YEARLY';
}

export interface DashboardStats {
  openInvoiceEstimate: number;
  closedInvoiceEstimate: number;
  totalMonthlySpend: number;
  categoryBreakdown: { name: string; value: number }[];
}