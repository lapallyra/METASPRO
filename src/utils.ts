import { FinancialProfile, Goal, FlexibleStrategy, DepositItem } from './types';
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function generateDeposits(targetAmount: number, strategy: FlexibleStrategy): { deposits: DepositItem[], adjustedTargetAmount: number } {
  const allowed = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 250];
  const counts: Record<number, number> = {};

  // Each value MUST have at least 10 blocks to form a symmetric line of 10
  allowed.forEach(v => {
    counts[v] = 10;
  });

  let currentSum = allowed.reduce((sum, v) => sum + (v * 10), 0);

  // If the user wants more than the minimum (12050), we add more blocks of 10
  if (currentSum < targetAmount) {
    let pools: number[];
    if (strategy === 'low') {
      pools = [5, 10, 20, 30, 40, 50];
    } else if (strategy === 'high') {
      pools = [100, 150, 200, 250];
    } else {
      pools = allowed;
    }

    while (currentSum < targetAmount) {
      // Pick a random pool value and add 10 blocks of it
      const pick = pools[Math.floor(Math.random() * pools.length)];
      counts[pick] += 10;
      currentSum += pick * 10;
    }
  }

  // Create the final list of deposits, grouped by value for symmetry
  const deposits: DepositItem[] = [];
  allowed.forEach(v => {
    for (let i = 0; i < counts[v]; i++) {
      deposits.push({
        id: crypto.randomUUID(),
        value: v,
        deposited: false
      });
    }
  });

  return {
    adjustedTargetAmount: currentSum,
    deposits
  };
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const calculateMonthsBetween = (d1: Date, d2: Date) => {
  let months = (d2.getFullYear() - d1.getFullYear()) * 12;
  months -= d1.getMonth();
  months += d2.getMonth();
  return months <= 0 ? 1 : months; // Minimum 1 month
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export interface GoalAnalysis {
  isViable: boolean;
  requiredMonthly: number;
  estimatedMonths: number;
  messages: string[];
}

export const analyzeGoal = (goal: Goal, profile: FinancialProfile): GoalAnalysis => {
  const availableMonthly = Math.max(0, profile.income - profile.fixedExpenses - profile.variableExpenses);
  
  if (!goal.targetAmount) {
    return {
      isViable: true,
      requiredMonthly: 0,
      estimatedMonths: 0,
      messages: ['Sua meta envolve mudanças de hábitos e não possui um valor financeiro alvo. Mantenha o foco!']
    };
  }

  if (goal.method === 'flexible' || !goal.targetDate) {
    const totalDeposited = goal.deposits?.filter(d => d.deposited).reduce((sum, d) => sum + d.value, 0) || 0;
    const remaining = Math.max(0, goal.targetAmount - totalDeposited);
    return {
      isViable: true,
      requiredMonthly: 0,
      estimatedMonths: availableMonthly > 0 ? Math.ceil(remaining / availableMonthly) : Infinity,
      messages: [
        'Esta é uma meta flexível por depósitos.',
        'Faça aportes no seu próprio ritmo sempre que tiver saldo disponível.',
        `Com seu saldo livre atual, você pode terminar de preencher em cerca de ${availableMonthly > 0 ? Math.ceil(remaining / availableMonthly) : '∞'} meses.`
      ]
    };
  }

  const targetDate = new Date(goal.targetDate);
  const now = new Date();
  const monthsRemaining = calculateMonthsBetween(now, targetDate);
  
  const requiredMonthly = goal.targetAmount / monthsRemaining;
  const isViable = availableMonthly >= requiredMonthly;

  let estimatedMonths = monthsRemaining;
  if (availableMonthly > 0) {
    estimatedMonths = Math.ceil(goal.targetAmount / availableMonthly);
  } else {
    estimatedMonths = Infinity;
  }

  const messages: string[] = [];

  if (isViable) {
    messages.push('Você está no caminho certo para atingir sua meta.');
    messages.push('Seu planejamento atual é perfeitamente compatível com a data escolhida.');
    
    // Impact
    if (availableMonthly > 0) {
      const impactRatio = (requiredMonthly / availableMonthly) * 100;
      // We can suggest an even quicker finish if they want
      const suggestedReduction = profile.variableExpenses * 0.2;
      if (suggestedReduction > 0) {
        const newAvailable = availableMonthly + suggestedReduction;
        const newEstimatedMonths = Math.ceil(goal.targetAmount / newAvailable);
        if (newEstimatedMonths < estimatedMonths) {
          const diff = estimatedMonths - newEstimatedMonths;
          messages.push(`Reduzindo ${formatCurrency(suggestedReduction)} em gastos variáveis, você poderá antecipar sua conquista em ${diff} ${diff === 1 ? 'mês' : 'meses'}.`);
        }
      }
    }
  } else {
    messages.push('A meta não é alcançável com o saldo e prazo atuais.');
    if (availableMonthly > 0) {
      messages.push(`Mantendo o ritmo atual, sua meta só será alcançada em ${estimatedMonths} meses.`);
      
      const shortfall = requiredMonthly - availableMonthly;
      if (profile.variableExpenses >= shortfall) {
         messages.push(`Reduzindo ${formatCurrency(shortfall)} por mês em gastos variáveis, sua meta poderá ser alcançada na data desejada.`);
      } else {
         const suggestedReduction = profile.variableExpenses * 0.2; // Suggest 20% cut
         const newAvailable = availableMonthly + suggestedReduction;
         const newEstimatedMonths = Math.ceil(goal.targetAmount / newAvailable);
         if (newEstimatedMonths < estimatedMonths) {
           const diff = estimatedMonths - newEstimatedMonths;
           messages.push(`Reduzindo ${formatCurrency(suggestedReduction)} em gastos variáveis, você poderá antecipar sua conquista em ${diff} ${diff === 1 ? 'mês' : 'meses'}.`);
         }
      }
    } else {
      messages.push('Você não possui saldo livre. Registre suas receitas ou reduza despesas.');
    }
  }

  return {
    isViable,
    requiredMonthly,
    estimatedMonths,
    messages
  };
};
