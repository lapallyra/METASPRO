export type Priority = 'low' | 'medium' | 'high';
export type GoalMethod = 'traditional' | 'flexible';
export type FlexibleStrategy = 'low' | 'balanced' | 'high';

export interface DepositItem {
  id: string;
  value: number;
  deposited: boolean;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount?: number; // Optional
  originalTargetAmount?: number; // Optional, to store the original before automatic adjustment
  targetDate?: string; // YYYY-MM-DD
  priority: Priority;
  createdAt: string;
  contributions?: { memberName: string; amount: number }[];
  method?: GoalMethod;
  strategy?: FlexibleStrategy;
  deposits?: DepositItem[];
  imageUrl?: string;
}

export type GoalMilestone = 50 | 75 | 100;

export interface GoalNotification {
  id: string;
  goalId: string;
  goalName: string;
  milestone: GoalMilestone;
  progressPercent: number;
  currentAmount: number;
  targetAmount: number;
  createdAt: number;
}

export type TransactionType = 'income' | 'expense';

export const INCOME_CATEGORIES = ['Salário', 'Freelance', 'Comissões', 'Vendas', 'Renda extra', 'Outros'] as const;
export const EXPENSE_CATEGORIES = ['Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Educação', 'Assinaturas', 'Lazer', 'Compras', 'Outros'] as const;

export type IncomeCategory = typeof INCOME_CATEGORIES[number];
export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  category: string;
  amount: number;
  date: string; // YYYY-MM-DD
  isRecurring: boolean;
  createdAt: string;
  frequency?: 'weekly' | 'biweekly' | 'monthly' | 'yearly';
  status?: 'pending' | 'paid' | 'received' | 'cancelled';
  notes?: string;
  tags?: string[];
  paymentMethod?: string;
  createdBy?: string;
}

export interface Commitment {
  id: string;
  name: string;
  totalAmount: number;
  monthlyAmount: number;
  installments: number;
  installmentsPaid: number;
  dueDate: string; // YYYY-MM-DD or Day of month
  createdAt: string;
  status?: 'pending' | 'paid' | 'received' | 'cancelled';
  notes?: string;
  tags?: string[];
  paymentMethod?: string;
}

// Re-defining financial profile dynamically based on transactions/commitments
export interface FinancialProfile {
  income: number;
  fixedExpenses: number;
  variableExpenses: number;
}

export type PlanType = 'free' | 'premium';
export type SubscriptionStatus = 'active' | 'trialing' | 'canceled' | 'expired' | 'lifetime';
export type BillingCycle = 'monthly' | 'yearly' | 'lifetime';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  active_plan: PlanType;
  role: 'admin' | 'user';
  plan_expires_at: string | null;
  subscription_status: SubscriptionStatus;
  billing_cycle?: BillingCycle | null;
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: string;
  level: 'Bronze' | 'Prata' | 'Ouro' | 'Diamante';
  icon: string;
  criteriaType: string;
  criteriaValue: number;
  xpReward: number;
  isSecret: boolean;
  createdAt?: string;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  progress: number;
  unlockedAt: string | null;
  createdAt?: string;
}

