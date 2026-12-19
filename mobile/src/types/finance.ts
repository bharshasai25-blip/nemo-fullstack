export type TransactionKind = 'income' | 'expense';
export interface Transaction {
  id: string; kind: TransactionKind; amount: number | string; category: string;
  description?: string | null; transaction_date: string;
}
export interface CategoryBreakdown { category: string; amount: number | string }
export interface FinancialSummary {
  income: number | string; expenses: number | string; remaining: number | string;
  currency: string; category_breakdown: CategoryBreakdown[]; recent_transactions: Transaction[];
}
export interface FinancialProfile {
  display_name?: string | null; currency?: string; monthly_income?: number | string;
  onboarding_completed?: boolean;
}
export interface Budget { id: string; category: string; monthly_limit: number | string; month?: string }
export interface SavingsGoal {
  id: string; name: string; target_amount: number | string; saved_amount: number | string;
  target_date?: string | null;
}
export interface ChatResponse { reply: string }


export interface ChatHistoryMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}
export interface ChatHistoryResponse { messages: ChatHistoryMessage[] }
