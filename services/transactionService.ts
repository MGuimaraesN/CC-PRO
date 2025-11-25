import { Transaction, TransactionType } from '../types';

// Mock initial data
let transactions: Transaction[] = [
  {
    id: '1',
    description: 'AWS Infrastructure',
    amount: 150.00,
    date: new Date().toISOString(),
    type: TransactionType.EXPENSE,
    category: 'Infrastructure',
    tags: ['cloud', 'devops'],
    isInstallment: false,
    isRecurring: true,
  },
  {
    id: '2',
    description: 'MacBook Pro M3 (1/10)',
    amount: 2800.00,
    date: new Date().toISOString(),
    type: TransactionType.EXPENSE,
    category: 'Equipment',
    tags: ['hardware', 'apple'],
    creditCardId: 'card-1',
    isInstallment: true,
    installmentNumber: 1,
    totalInstallments: 10,
    installmentGroupId: 'group-mbp-1',
    isRecurring: false,
  },
];

export const getTransactions = async (): Promise<Transaction[]> => {
  // Simulate API latency
  return new Promise((resolve) => setTimeout(() => resolve([...transactions]), 800));
};

export interface CreateTransactionDTO {
  description: string;
  amount: number;
  date: Date;
  category: string;
  installments: number; // 1 for single payment
  creditCardId?: string;
}

/**
 * CORE BUSINESS LOGIC: Installment Engine
 * This mimics the requested backend logic to generate N transactions based on installments.
 */
export const createTransaction = async (data: CreateTransactionDTO): Promise<Transaction[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newTransactions: Transaction[] = [];
      const groupId = crypto.randomUUID();
      
      // Installment Logic
      if (data.installments > 1) {
        const totalAmount = data.amount;
        // Calculate base amount per installment (floor to 2 decimals)
        const baseAmount = Math.floor((totalAmount / data.installments) * 100) / 100;
        // Calculate remainder to add to the first (or last) installment
        const remainder = Number((totalAmount - (baseAmount * data.installments)).toFixed(2));

        for (let i = 0; i < data.installments; i++) {
          const installmentDate = new Date(data.date);
          installmentDate.setMonth(installmentDate.getMonth() + i);

          // Add remainder to the first installment
          const installmentAmount = i === 0 ? baseAmount + remainder : baseAmount;

          newTransactions.push({
            id: crypto.randomUUID(),
            description: `${data.description} (${i + 1}/${data.installments})`,
            amount: installmentAmount,
            date: installmentDate.toISOString(),
            type: TransactionType.EXPENSE,
            category: data.category,
            tags: [],
            creditCardId: data.creditCardId,
            isInstallment: true,
            installmentNumber: i + 1,
            totalInstallments: data.installments,
            installmentGroupId: groupId,
            isRecurring: false,
          });
        }
      } else {
        // Single Transaction
        newTransactions.push({
          id: crypto.randomUUID(),
          description: data.description,
          amount: data.amount,
          date: data.date.toISOString(),
          type: TransactionType.EXPENSE,
          category: data.category,
          tags: [],
          creditCardId: data.creditCardId,
          isInstallment: false,
          isRecurring: false,
        });
      }

      transactions = [...newTransactions, ...transactions];
      resolve(newTransactions);
    }, 600);
  });
};