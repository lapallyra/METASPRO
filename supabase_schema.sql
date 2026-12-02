-- ==========================================
-- METAS PRO - SUPABASE DATABASES BLUEPRINT
-- ==========================================
-- SQL script to configure all required tables, triggers,
-- relationships, indexes, and Row Level Security (RLS) policies.
-- Copy and run this script in the Supabase SQL Editor.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (Definição do Perfil dos Usuários)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  name text,
  phone text,
  photo text,
  currency text default 'BRL',
  payday integer default 5,
  primary_goal text,
  active_plan text default 'free',
  role text default 'admin',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Habilitar RLS em profiles
alter table public.profiles enable row level security;

-- Políticas de RLS para profiles
create policy "Users can view own profile" 
  on public.profiles for select 
  using (auth.uid() = id);

create policy "Users can update own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

create policy "Users can insert own profile" 
  on public.profiles for insert 
  with check (auth.uid() = id);


-- 2. TRANSACTIONS TABLE (Ganhos e Gastos)
-- Representa ganhos (type = 'income'), gastos (type = 'expense') e compromissos (type = 'commitment')
create table if not exists public.transactions (
  id text primary key,
  type text not null check (type in ('income', 'expense', 'commitment')),
  date date not null, -- Data do lançamento (Tipo DATE do PostgreSQL)
  description text not null,
  category text not null,
  amount numeric(12, 2) not null default 0,
  account text default 'Carteira', -- ex: 'Carteira', 'Conta Corrente', 'Poupança', 'PIX', 'Cartão de Crédito', 'Dinheiro'
  is_recurring boolean default false,
  frequency text check (frequency in ('weekly', 'biweekly', 'monthly', 'yearly')),
  status text default 'paid' check (status in ('pending', 'paid', 'received', 'cancelled')),
  notes text,
  payment_method text,
  family_scope text default 'personal' check (family_scope in ('personal', 'family')),
  privacy text default 'shared' check (privacy in ('private', 'shared')),
  created_by uuid references auth.users on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Habilitar RLS em transactions
alter table public.transactions enable row level security;

-- Políticas de RLS para transactions
create policy "Users can view own transactions" 
  on public.transactions for select 
  using (auth.uid() = created_by);

create policy "Users can insert own transactions" 
  on public.transactions for insert 
  with check (auth.uid() = created_by);

create policy "Users can update own transactions" 
  on public.transactions for update 
  using (auth.uid() = created_by);

create policy "Users can delete own transactions" 
  on public.transactions for delete 
  using (auth.uid() = created_by);


-- 3. COMMITMENTS TABLE (Compromissos Financeiros)
create table if not exists public.commitments (
  id text primary key,
  name text not null,
  total_amount numeric(12, 2) not null default 0,
  monthly_amount numeric(12, 2) not null default 0,
  installments integer default 1,
  installments_paid integer default 0,
  due_date date not null, -- Data de vencimento (Tipo DATE do PostgreSQL)
  status text default 'pending' check (status in ('pending', 'paid', 'received', 'cancelled')),
  notes text,
  payment_method text,
  created_by uuid references auth.users on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Habilitar RLS em commitments
alter table public.commitments enable row level security;

-- Políticas de RLS para commitments
create policy "Users can view own commitments" 
  on public.commitments for select 
  using (auth.uid() = created_by);

create policy "Users can insert own commitments" 
  on public.commitments for insert 
  with check (auth.uid() = created_by);

create policy "Users can update own commitments" 
  on public.commitments for update 
  using (auth.uid() = created_by);

create policy "Users can delete own commitments" 
  on public.commitments for delete 
  using (auth.uid() = created_by);


-- 4. GOALS TABLE (Metas Financeiras)
create table if not exists public.goals (
  id text primary key,
  name text not null,
  target_amount numeric(12, 2) not null default 0,
  target_date date not null, -- Data limite da meta (Tipo DATE do PostgreSQL)
  priority text default 'medium' check (priority in ('low', 'medium', 'high')),
  family_scope text default 'personal' check (family_scope in ('personal', 'family')),
  contributions jsonb default '[]'::jsonb, -- Armazena contribuições [{memberName, amount}]
  created_by uuid references auth.users on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Habilitar RLS em goals
alter table public.goals enable row level security;

-- Políticas de RLS para goals
create policy "Users can view own goals" 
  on public.goals for select 
  using (auth.uid() = created_by);

create policy "Users can insert own goals" 
  on public.goals for insert 
  with check (auth.uid() = created_by);

create policy "Users can update own goals" 
  on public.goals for update 
  using (auth.uid() = created_by);

create policy "Users can delete own goals" 
  on public.goals for delete 
  using (auth.uid() = created_by);


-- 5. FAMILY MEMBERS TABLE (Modo Família)
create table if not exists public.family_members (
  id text primary key,
  name text not null,
  email text not null,
  role text default 'member' check (role in ('admin', 'member')),
  created_by uuid references auth.users on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Habilitar RLS em family_members
alter table public.family_members enable row level security;

-- Políticas de RLS para family_members
create policy "Users can view own family members" 
  on public.family_members for select 
  using (auth.uid() = created_by);

create policy "Users can insert own family members" 
  on public.family_members for insert 
  with check (auth.uid() = created_by);

create policy "Users can update own family members" 
  on public.family_members for update 
  using (auth.uid() = created_by);

create policy "Users can delete own family members" 
  on public.family_members for delete 
  using (auth.uid() = created_by);


-- 6. ALERTS TABLE (Logs e Alertas do Sistema)
create table if not exists public.alerts (
  id text primary key,
  type text not null check (type in ('prazo', 'comportamento', 'oportunidade', 'planejamento')),
  priority text default 'info' check (priority in ('info', 'atencao', 'importante', 'urgente')),
  title text not null,
  description text,
  date date, -- Data do alerta (Tipo DATE do PostgreSQL)
  created_by uuid references auth.users on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Habilitar RLS em alerts
alter table public.alerts enable row level security;

-- Políticas de RLS para alerts
create policy "Users can view own alerts" 
  on public.alerts for select 
  using (auth.uid() = created_by);

create policy "Users can insert own alerts" 
  on public.alerts for insert 
  with check (auth.uid() = created_by);

create policy "Users can update own alerts" 
  on public.alerts for update 
  using (auth.uid() = created_by);

create policy "Users can delete own alerts" 
  on public.alerts for delete 
  using (auth.uid() = created_by);


-- ==========================================
-- TRIGGERS E AUTOMACÃO DE CADASTRO
-- ==========================================
-- Criação automática do profile no banco public toda vez que
-- um usuário se registrar com sucesso via Supabase Auth.

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'admin'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger executada "after insert on auth.users"
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ==========================================
-- ÍNDICES DE DESEMPENHO (PERFORMANCE INDEXES)
-- ==========================================
-- Índices para otimizar buscas frequentes e filtragens por id de usuário

create index if not exists idx_transactions_created_by on public.transactions(created_by);
create index if not exists idx_commitments_created_by on public.commitments(created_by);
create index if not exists idx_goals_created_by on public.goals(created_by);
create index if not exists idx_family_members_created_by on public.family_members(created_by);
create index if not exists idx_alerts_created_by on public.alerts(created_by);
create index if not exists idx_transactions_date on public.transactions(date);
create index if not exists idx_transactions_type on public.transactions(type);

-- ==========================================
-- 7. ACHIEVEMENTS TABLE (Central de Conquistas)
-- ==========================================
create table if not exists public.achievements (
  id text primary key,
  name text not null,
  description text not null,
  category text not null,
  level text not null check (level in ('Bronze', 'Prata', 'Ouro', 'Diamante')),
  icon text not null,
  criteria_type text not null,
  criteria_value numeric not null,
  xp_reward integer not null default 100,
  is_secret boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Habilitar RLS em achievements
alter table public.achievements enable row level security;

-- Políticas de RLS para achievements (Qualquer usuário logado pode ler, apenas admins inserem/atualizam)
drop policy if exists "Anyone can read achievements" on public.achievements;
create policy "Anyone can read achievements"
  on public.achievements for select
  using (true);

drop policy if exists "Admins can manage achievements" on public.achievements;
create policy "Admins can manage achievements"
  on public.achievements for all
  using (auth.uid() in (select id from public.profiles where role = 'admin'));


-- ==========================================
-- 8. USER_ACHIEVEMENTS TABLE (Progresso e Desbloqueio)
-- ==========================================
create table if not exists public.user_achievements (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  achievement_id text references public.achievements on delete cascade not null,
  progress numeric not null default 0,
  unlocked_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(user_id, achievement_id)
);

-- Habilitar RLS em user_achievements
alter table public.user_achievements enable row level security;

-- Políticas de RLS para user_achievements (Apenas o próprio usuário pode gerenciar)
drop policy if exists "Users can view own achievements progress" on public.user_achievements;
create policy "Users can view own achievements progress"
  on public.user_achievements for select
  using (auth.uid() = user_id);

drop policy if exists "Users can manage own achievements progress" on public.user_achievements;
create policy "Users can manage own achievements progress"
  on public.user_achievements for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);


-- Índices adicionais para conquistas
create index if not exists idx_user_achievements_user_id on public.user_achievements(user_id);
create index if not exists idx_user_achievements_unlocked on public.user_achievements(unlocked_at);


-- Seed default achievements
insert into public.achievements (id, name, description, category, level, icon, criteria_type, criteria_value, xp_reward, is_secret)
values
  -- Primeiros Passos
  ('first_login', 'Recomeço', 'Você decidiu assumir o controle da sua vida financeira.', 'Primeiros Passos', 'Bronze', 'Compass', 'first_login', 1, 100, true),
  ('first_income', 'Primeiro Faturamento', 'Cadastre seu primeiro ganho no sistema.', 'Primeiros Passos', 'Bronze', 'TrendingUp', 'min_income_count', 1, 100, false),
  ('first_expense', 'Ponto de Partida', 'Cadastre seu primeiro gasto no sistema.', 'Primeiros Passos', 'Bronze', 'TrendingDown', 'min_expense_count', 1, 100, false),
  ('first_commitment', 'Sob Medida', 'Cadastre seu primeiro compromisso recorrente ou parcelado.', 'Primeiros Passos', 'Bronze', 'Calendar', 'min_commitment_count', 1, 100, false),
  ('first_goal', 'Sonho Engajado', 'Cadastre sua primeira meta financeira.', 'Primeiros Passos', 'Bronze', 'PiggyBank', 'min_goal_count', 1, 100, false),
  
  -- Constância
  ('active_7_days', 'Semana Disciplinada', 'Mantenha o controle financeiro por uma semana.', 'Constância', 'Bronze', 'CalendarClock', 'active_days', 7, 200, false),
  ('active_30_days', 'Mês da Consistência', '30 dias sob controle.', 'Constância', 'Prata', 'Award', 'active_days', 30, 400, false),
  ('active_90_days', 'Hábitos de Ferro', '90 dias de resiliência e acompanhamento financeiro.', 'Constância', 'Prata', 'Shield', 'active_days', 90, 800, false),
  ('active_180_days', 'Foco Inabalável', 'Meio ano monitorando suas finanças com precisão.', 'Constância', 'Ouro', 'Zap', 'active_days', 180, 1200, false),
  ('active_365_days', 'Mestre da Constância', 'Um ano inteiro vivendo sob planejamento financeiro ativo.', 'Constância', 'Diamante', 'Crown', 'active_days', 365, 2000, false),
  
  -- Controle Financeiro
  ('pos_months_1', 'Saldo Azul', 'Finalize seu primeiro mês com saldo positivo (Ganhos > Gastos).', 'Controle Financeiro', 'Bronze', 'TrendingUp', 'positive_months', 1, 250, false),
  ('pos_months_3', 'Trimestre Blindado', 'Três meses consecutivos com as contas no azul.', 'Controle Financeiro', 'Prata', 'ShieldAlert', 'positive_months', 3, 600, false),
  ('pos_months_6', 'Semestre do Crescimento', 'Seis meses com saldo positivo constante.', 'Controle Financeiro', 'Ouro', 'Sparkles', 'positive_months', 6, 1200, false),
  ('pos_months_12', 'Anuidade Próspera', 'Um ano inteiro de saldo financeiro líquido positivo.', 'Controle Financeiro', 'Diamante', 'Trophy', 'positive_months', 12, 2500, false),
  
  -- Metas
  ('first_contribution', 'Pé de Meia', 'Realize seu primeiro aporte/contribuição em uma meta financeira.', 'Metas', 'Bronze', 'ArrowUpRight', 'first_contribution', 1, 150, false),
  ('goal_50_percent', 'Metade do Caminho', 'Alcance 50% ou mais de conclusão em alguma das suas metas.', 'Metas', 'Prata', 'Percent', 'goal_percentage', 50, 300, false),
  ('goal_completed_1', 'Vitória Financeira', 'Financie 100% de uma meta financeira.', 'Metas', 'Ouro', 'CheckCircle2', 'goal_completed', 1, 600, false),
  ('goal_completed_5', 'Investidor Serial', 'Conclua 5 metas financeiras com sucesso.', 'Metas', 'Diamante', 'Gem', 'goal_completed_count', 5, 1500, false),
  
  -- Reorganização Financeira
  ('commitment_paid_1', 'Primeiro Alívio', 'Pague uma parcela ou regularize seu primeiro compromisso.', 'Reorganização Financeira', 'Bronze', 'Check', 'commitment_paid', 1, 150, false),
  ('commitment_completed_1', 'Acordo Firmado', 'Conclua e liquide um compromisso financeiro inteiro.', 'Reorganização Financeira', 'Prata', 'ThumbsUp', 'commitment_completed', 1, 300, false),
  ('commitment_reduction_25', 'Rompendo Correntes', 'Reduza o volume mensal total de seus compromissos ativos em 25%.', 'Reorganização Financeira', 'Prata', 'Scissors', 'commitment_reduction', 25, 500, false),
  ('commitment_reduction_50', 'Rumo à Liberdade', 'Reduza seus compromissos mensais pela metade (50%).', 'Reorganização Financeira', 'Ouro', 'Unlock', 'commitment_reduction', 50, 1000, false),
  ('commitment_no_delays', 'Agenda Impecável', 'Mantenha todos os seus compromissos mensais em dia, sem atrasos.', 'Reorganização Financeira', 'Ouro', 'CheckSquare', 'no_delays', 1, 600, false),
  ('commitment_zero_active', 'Zerar Compromissos', 'Você liquidou TODOS os compromissos ativos.', 'Reorganização Financeira', 'Diamante', 'Smile', 'zero_commitments', 1, 1500, true),
  
  -- Família
  ('family_member_added', 'Clã Financeiro', 'Convide ou adicione pelo menos 1 membro da família.', 'Família', 'Bronze', 'Users', 'family_count', 2, 200, false),
  ('family_goal_shared', 'A união faz a força', 'Crie uma meta compartilhada com escopo familiar.', 'Família', 'Prata', 'Heart', 'family_goal', 1, 350, false),
  ('family_goal_completed_1', 'Triunfo Coletivo', 'A família concluiu em conjunto o financiamento total de uma meta.', 'Família', 'Ouro', 'Sparkles', 'family_goal_completed', 1, 800, false)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  level = excluded.level,
  icon = excluded.icon,
  criteria_type = excluded.criteria_type,
  criteria_value = excluded.criteria_value,
  xp_reward = excluded.xp_reward,
  is_secret = excluded.is_secret;

