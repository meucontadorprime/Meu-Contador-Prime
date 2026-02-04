
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export enum OwnerType {
  PARTNER_A = 'PARTNER_A',
  PARTNER_B = 'PARTNER_B',
  SHARED = 'SHARED'
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  owner: OwnerType;
}

export interface CoupleSettings {
  partnerAName: string;
  partnerBName: string;
  monthlyGoal: number;
  sheetsUrl: string; // URL da API do Google Sheets (App Script ou similar)
  syncEnabled: boolean;
}
