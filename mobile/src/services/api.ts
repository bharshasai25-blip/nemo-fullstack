import { Platform } from 'react-native';
import { supabase } from '../../lib/supabase';
import type { Budget, ChatHistoryResponse, ChatResponse, FinancialProfile, FinancialSummary, SavingsGoal, Transaction, TransactionKind } from '../types/finance';

export interface StatementItem { id: string; transaction_date: string; description: string; kind: TransactionKind; amount: number | string; category: string; status: 'pending' | 'duplicate' | 'imported' | 'ignored'; balance?: number | string | null; reference?: string | null }

const API_BASE = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_BASE) throw new Error('API URL is not configured. Add EXPO_PUBLIC_API_URL to mobile/.env.');
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('Your session has expired. Please sign in again.');
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...(isForm ? {} : { 'Content-Type': 'application/json' }), Authorization: `Bearer ${token}`, ...options.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = payload?.detail;
    throw new Error(typeof detail === 'string' ? detail : `Request failed (${response.status}).`);
  }
  return payload as T;
}

export const api = {
  dashboard: () => request<FinancialSummary>('/api/dashboard'),
  transactions: () => request<Transaction[]>('/api/transactions'),
  addTransaction: (payload: { kind: TransactionKind; amount: number; category: string; description?: string; transaction_date: string }) => request<Transaction>('/api/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  deleteTransaction: (id: string) => request<{ deleted: boolean }>(`/api/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  budgets: () => request<Budget[]>('/api/budgets'),
  addBudget: (payload: { category: string; monthly_limit: number; month: string }) => request<Budget>('/api/budgets', { method: 'POST', body: JSON.stringify(payload) }),
  goals: () => request<SavingsGoal[]>('/api/goals'),
  addGoal: (payload: { name: string; target_amount: number; saved_amount?: number; target_date?: string }) => request<SavingsGoal>('/api/goals', { method: 'POST', body: JSON.stringify(payload) }),
  profile: () => request<FinancialProfile | null>('/api/profile'),
  saveProfile: (payload: FinancialProfile) => request<FinancialProfile>('/api/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  chat: (message: string) => request<ChatResponse>('/api/chat', { method: 'POST', body: JSON.stringify({ message }) }),
  chatHistory: () => request<ChatHistoryResponse>('/api/chat/history'),
  uploadStatement: async (uri: string, name: string, mimeType = 'application/pdf') => {
    const form = new FormData();
    if (Platform.OS === 'web') {
      const fileResponse = await fetch(uri);
      if (!fileResponse.ok) throw new Error('Could not read the selected statement file.');
      form.append('file', await fileResponse.blob(), name);
    } else {
      form.append('file', { uri, name, type: mimeType } as unknown as Blob);
    }
    return request<{ statement: { id: string; status: string; original_filename: string }; items: StatementItem[]; summary: { extracted: number; ready_to_import: number; duplicates: number } }>('/api/statements/upload', { method: 'POST', body: form });
  },
  getStatement: (statementId: string) => request<{ statement: { id: string; status: string; original_filename: string; file_type: string }; items: StatementItem[] }>(`/api/statements/${encodeURIComponent(statementId)}`),
  confirmStatement: (statementId: string, selectedItemIds: string[]) => request<{ statement_id: string; imported_count: number; duplicate_count: number; remaining_to_review: number }>(`/api/statements/${encodeURIComponent(statementId)}/confirm`, { method: 'POST', body: JSON.stringify({ selected_item_ids: selectedItemIds }) }),
  ignoreStatement: (statementId: string) => request<{ statement_id: string; ignored_count: number }>(`/api/statements/${encodeURIComponent(statementId)}/ignore`, { method: 'POST' }),
};
