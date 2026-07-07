/**
 * Reflete o Enum TransactionType do C# (0 = Income/Receita, 1 = Expense/Despesa).
 */
export type TransactionType = 0 | 1;

/**
 * Representa uma pessoa cadastrada no sistema financeiro.
 */
export interface Person {
  id: number;
  name: string;
  age: number;
}

/**
 * Representa um lançamento financeiro individual.
 */
export interface Transaction {
  id: number;
  description: string;
  amount: number;
  type: TransactionType;
  personId: number;
  /** Data de lançamento devolvida pela API como string (ISO YYYY-MM-DD) */
  date: string;
}

/**
 * Representa a estrutura de totais financeiros de um usuário vinda da API.
 */
export interface PersonTotalsResponse {
  name: string;
  totalIncome: number;
  totalExpense: number;
  /** Saldo líquido (Receitas - Despesas) */
  balance: number;
}

/**
 * Resumo financeiro geral da aplicação e saldos individuais.
 */
export interface SummaryResponse {
  people: PersonTotalsResponse[];
  generalTotalIncome: number;
  generalTotalExpense: number;
  generalBalance: number;
}