import { Achievement } from '../types';

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  // Primeiros Passos
  {
    id: 'first_login',
    name: 'Recomeço',
    description: 'Você decidiu assumir o controle da sua vida financeira.',
    category: 'Primeiros Passos',
    level: 'Bronze',
    icon: 'Compass',
    criteriaType: 'first_login',
    criteriaValue: 1,
    xpReward: 100,
    isSecret: true
  },
  {
    id: 'first_income',
    name: 'Primeiro Faturamento',
    description: 'Cadastre seu primeiro ganho no sistema.',
    category: 'Primeiros Passos',
    level: 'Bronze',
    icon: 'TrendingUp',
    criteriaType: 'min_income_count',
    criteriaValue: 1,
    xpReward: 100,
    isSecret: false
  },
  {
    id: 'first_expense',
    name: 'Ponto de Partida',
    description: 'Cadastre seu primeiro gasto no sistema.',
    category: 'Primeiros Passos',
    level: 'Bronze',
    icon: 'TrendingDown',
    criteriaType: 'min_expense_count',
    criteriaValue: 1,
    xpReward: 100,
    isSecret: false
  },
  {
    id: 'first_commitment',
    name: 'Sob Medida',
    description: 'Cadastre seu primeiro compromisso recorrente ou parcelado.',
    category: 'Primeiros Passos',
    level: 'Bronze',
    icon: 'Calendar',
    criteriaType: 'min_commitment_count',
    criteriaValue: 1,
    xpReward: 100,
    isSecret: false
  },
  {
    id: 'first_goal',
    name: 'Sonho Engajado',
    description: 'Cadastre sua primeira meta financeira.',
    category: 'Primeiros Passos',
    level: 'Bronze',
    icon: 'PiggyBank',
    criteriaType: 'min_goal_count',
    criteriaValue: 1,
    xpReward: 100,
    isSecret: false
  },

  // Constância
  {
    id: 'active_7_days',
    name: 'Semana Disciplinada',
    description: 'Mantenha o controle financeiro por uma semana.',
    category: 'Constância',
    level: 'Bronze',
    icon: 'CalendarClock',
    criteriaType: 'active_days',
    criteriaValue: 7,
    xpReward: 200,
    isSecret: false
  },
  {
    id: 'active_30_days',
    name: 'Mês da Consistência',
    description: '30 dias sob controle.',
    category: 'Constância',
    level: 'Prata',
    icon: 'Award',
    criteriaType: 'active_days',
    criteriaValue: 30,
    xpReward: 400,
    isSecret: false
  },
  {
    id: 'active_90_days',
    name: 'Hábitos de Ferro',
    description: '90 dias de resiliência e acompanhamento financeiro.',
    category: 'Constância',
    level: 'Prata',
    icon: 'Shield',
    criteriaType: 'active_days',
    criteriaValue: 90,
    xpReward: 800,
    isSecret: false
  },
  {
    id: 'active_180_days',
    name: 'Foco Inabalável',
    description: 'Meio ano monitorando suas finanças com precisão.',
    category: 'Constância',
    level: 'Ouro',
    icon: 'Zap',
    criteriaType: 'active_days',
    criteriaValue: 180,
    xpReward: 1200,
    isSecret: false
  },
  {
    id: 'active_365_days',
    name: 'Mestre da Constância',
    description: 'Um ano inteiro vivendo sob planejamento financeiro ativo.',
    category: 'Constância',
    level: 'Diamante',
    icon: 'Crown',
    criteriaType: 'active_days',
    criteriaValue: 365,
    xpReward: 2000,
    isSecret: false
  },

  // Controle Financeiro
  {
    id: 'pos_months_1',
    name: 'Saldo Azul',
    description: 'Finalize seu primeiro mês com saldo positivo (Ganhos > Gastos).',
    category: 'Controle Financeiro',
    level: 'Bronze',
    icon: 'TrendingUp',
    criteriaType: 'positive_months',
    criteriaValue: 1,
    xpReward: 250,
    isSecret: false
  },
  {
    id: 'pos_months_3',
    name: 'Trimestre Blindado',
    description: 'Três meses consecutivos com as contas no azul.',
    category: 'Controle Financeiro',
    level: 'Prata',
    icon: 'ShieldAlert',
    criteriaType: 'positive_months',
    criteriaValue: 3,
    xpReward: 600,
    isSecret: false
  },
  {
    id: 'pos_months_6',
    name: 'Semestre do Crescimento',
    description: 'Seis meses com saldo positivo constante.',
    category: 'Controle Financeiro',
    level: 'Ouro',
    icon: 'Sparkles',
    criteriaType: 'positive_months',
    criteriaValue: 6,
    xpReward: 1200,
    isSecret: false
  },
  {
    id: 'pos_months_12',
    name: 'Anuidade Próspera',
    description: 'Um ano inteiro de saldo financeiro líquido positivo.',
    category: 'Controle Financeiro',
    level: 'Diamante',
    icon: 'Trophy',
    criteriaType: 'positive_months',
    criteriaValue: 12,
    xpReward: 2500,
    isSecret: false
  },

  // Metas
  {
    id: 'first_contribution',
    name: 'Pé de Meia',
    description: 'Realize seu primeiro aporte/contribuição em uma meta financeira.',
    category: 'Metas',
    level: 'Bronze',
    icon: 'ArrowUpRight',
    criteriaType: 'first_contribution',
    criteriaValue: 1,
    xpReward: 150,
    isSecret: false
  },
  {
    id: 'goal_50_percent',
    name: 'Metade do Caminho',
    description: 'Alcance 50% ou mais de conclusão em alguma das suas metas.',
    category: 'Metas',
    level: 'Prata',
    icon: 'Percent',
    criteriaType: 'goal_percentage',
    criteriaValue: 50,
    xpReward: 300,
    isSecret: false
  },
  {
    id: 'goal_completed_1',
    name: 'Vitória Financeira',
    description: 'Financie 100% de uma meta financeira.',
    category: 'Metas',
    level: 'Ouro',
    icon: 'CheckCircle2',
    criteriaType: 'goal_completed',
    criteriaValue: 1,
    xpReward: 600,
    isSecret: false
  },
  {
    id: 'goal_completed_5',
    name: 'Investidor Serial',
    description: 'Conclua 5 metas financeiras com sucesso.',
    category: 'Metas',
    level: 'Diamante',
    icon: 'Gem',
    criteriaType: 'goal_completed_count',
    criteriaValue: 5,
    xpReward: 1500,
    isSecret: false
  },

  // Reorganização Financeira
  {
    id: 'commitment_paid_1',
    name: 'Primeiro Alívio',
    description: 'Pague uma parcela ou regularize seu primeiro compromisso.',
    category: 'Reorganização Financeira',
    level: 'Bronze',
    icon: 'Check',
    criteriaType: 'commitment_paid',
    criteriaValue: 1,
    xpReward: 150,
    isSecret: false
  },
  {
    id: 'commitment_completed_1',
    name: 'Acordo Firmado',
    description: 'Conclua e liquide um compromisso financeiro inteiro.',
    category: 'Reorganização Financeira',
    level: 'Prata',
    icon: 'ThumbsUp',
    criteriaType: 'commitment_completed',
    criteriaValue: 1,
    xpReward: 300,
    isSecret: false
  },
  {
    id: 'commitment_reduction_25',
    name: 'Rompendo Correntes',
    description: 'Reduza o volume mensal total de seus compromissos ativos em 25%.',
    category: 'Reorganização Financeira',
    level: 'Prata',
    icon: 'Scissors',
    criteriaType: 'commitment_reduction',
    criteriaValue: 25,
    xpReward: 500,
    isSecret: false
  },
  {
    id: 'commitment_reduction_50',
    name: 'Rumo à Liberdade',
    description: 'Reduza seus compromissos mensais pela metade (50%).',
    category: 'Reorganização Financeira',
    level: 'Ouro',
    icon: 'Unlock',
    criteriaType: 'commitment_reduction',
    criteriaValue: 50,
    xpReward: 1000,
    isSecret: false
  },
  {
    id: 'commitment_no_delays',
    name: 'Agenda Impecável',
    description: 'Mantenha todos os seus compromissos mensais em dia, sem atrasos.',
    category: 'Reorganização Financeira',
    level: 'Ouro',
    icon: 'CheckSquare',
    criteriaType: 'no_delays',
    criteriaValue: 1,
    xpReward: 600,
    isSecret: false
  },
  {
    id: 'commitment_zero_active',
    name: 'Zerar Compromissos',
    description: 'Você liquidou TODOS os compromissos ativos.',
    category: 'Reorganização Financeira',
    level: 'Diamante',
    icon: 'Smile',
    criteriaType: 'zero_commitments',
    criteriaValue: 1,
    xpReward: 1500,
    isSecret: true
  },

  // Família
  {
    id: 'family_member_added',
    name: 'Clã Financeiro',
    description: 'Convide ou adicione pelo menos 1 membro da família.',
    category: 'Família',
    level: 'Bronze',
    icon: 'Users',
    criteriaType: 'family_count',
    criteriaValue: 2,
    xpReward: 200,
    isSecret: false
  },
  {
    id: 'family_goal_shared',
    name: 'A união faz a força',
    description: 'Crie uma meta compartilhada com escopo familiar.',
    category: 'Família',
    level: 'Prata',
    icon: 'Heart',
    criteriaType: 'family_goal',
    criteriaValue: 1,
    xpReward: 350,
    isSecret: false
  },
  {
    id: 'family_goal_completed_1',
    name: 'Triunfo Coletivo',
    description: 'A família concluiu em conjunto o financiamento total de uma meta.',
    category: 'Família',
    level: 'Ouro',
    icon: 'Sparkles',
    criteriaType: 'family_goal_completed',
    criteriaValue: 1,
    xpReward: 800,
    isSecret: false
  }
];
