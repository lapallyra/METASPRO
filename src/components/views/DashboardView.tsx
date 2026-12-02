import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils';
import { TrendingUp, TrendingDown, PiggyBank, Calendar, Activity, Zap, Clock, Trophy, Star, Shield, Target } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { isCEO } from '../../config';
import { GoalMiniCard } from './GoalMiniCard';

export const DashboardView: React.FC = () => {
  const { user, profile, transactions, commitments, goals, achievements, userAchievements, xp, level, levelTitle } = useFinance();

  const currentUserEmail = (user?.email || profile?.email || '').toLowerCase();
  const isAllowedAdmin = isCEO(currentUserEmail);

  // Map progress and lock state onto default/DB achievements list
  const decoratedAchievements = achievements.map(ach => {
    const progressRecord = userAchievements.find(ua => ua.achievementId === ach.id);
    const progress = progressRecord?.progress || 0;
    const isUnlocked = progressRecord?.unlockedAt ? true : false;
    const unlockedAt = progressRecord?.unlockedAt || null;

    return {
      ...ach,
      progress,
      isUnlocked,
      unlockedAt,
    };
  });

  // Filter recently opened medals
  const recentUnlocksList = decoratedAchievements
    .filter(a => a.isUnlocked)
    .sort((a, b) => {
      const dateA = a.unlockedAt ? new Date(a.unlockedAt).getTime() : 0;
      const dateB = b.unlockedAt ? new Date(b.unlockedAt).getTime() : 0;
      return dateB - dateA;
    });

  const handleNavToAchievements = () => {
    window.dispatchEvent(new CustomEvent('changeTab', { detail: 'conquistas' }));
  };

  const balance = profile.income - (profile.fixedExpenses + profile.variableExpenses);
  const healthScore = profile.income > 0 ? Math.min(100, Math.max(0, (balance / profile.income) * 100)) : 0;
  
  let healthMessage = "Sem dados";
  let healthColor = "text-gray-500 bg-gray-100";
  let healthLevel = "N/A";

  if (healthScore >= 90) {
    healthMessage = "Excelente";
    healthColor = "text-pink-600 bg-pink-100";
    healthLevel = "Excelente constância.";
  } else if (healthScore >= 75) {
    healthMessage = "Muito Boa";
    healthColor = "text-pink-600 bg-pink-100";
    healthLevel = "Você mantém uma margem confortável.";
  } else if (healthScore >= 60) {
    healthMessage = "Boa";
    healthColor = "text-purple-600 bg-purple-100";
    healthLevel = "Seu planejamento está equilibrado.";
  } else if (healthScore >= 40) {
    healthMessage = "Atenção";
    healthColor = "text-orange-600 bg-orange-100";
    healthLevel = "Sua margem está apertada neste mês.";
  } else if (profile.income > 0) {
    healthMessage = "Reorganização Recomendada";
    healthColor = "text-red-600 bg-red-100";
    healthLevel = "Revise seus gastos e compromissos.";
  }

  // Next events
  const upcomingEvents = [
    ...transactions.filter(t => t.isRecurring).map(t => ({ id: t.id, name: t.description, amount: t.amount, type: t.type, date: t.date })),
    ...commitments.map(c => ({ id: c.id, name: c.name, amount: c.monthlyAmount, type: 'expense' as const, date: c.dueDate }))
  ].sort((a, b) => parseInt(a.date.slice(-2)) - parseInt(b.date.slice(-2))).slice(0, 5);

  // Mock data for chart
  const data = [
    { name: 'Jan', saldo: 4000 },
    { name: 'Fev', saldo: 4500 },
    { name: 'Mar', saldo: 4200 },
    { name: 'Abr', saldo: 5000 },
    { name: 'Mai', saldo: 5800 },
    { name: 'Jun', saldo: balance > 0 ? 5800 + balance : 5800 },
  ];

  const [expandedGoalId, setExpandedGoalId] = React.useState<string | null>(null);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto flex flex-col gap-8 pb-12">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Visão Geral</h2>
            {isAllowedAdmin && (
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('changeTab', { detail: 'admin' }))}
                title="Ir para o Painel Administrativo"
                className="p-1.5 rounded-lg bg-zinc-100/90 hover:bg-zinc-200 text-zinc-400 hover:text-indigo-600 border border-zinc-200/40 hover:border-indigo-100 hover:shadow-sm transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0 mt-1 select-none"
              >
                <Shield className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <p className="text-sm text-pink-500 font-medium mt-1">Acompanhe sua saúde e evolução financeira.</p>
        </div>
        <div className="bg-gradient-to-r from-pink-500 to-purple-500 px-5 py-3 rounded-2xl flex items-center gap-4 text-white shadow-[0_8px_20px_rgba(236,72,153,0.3)] border border-pink-400">
          <div className="flex-1">
             <p className="text-[10px] font-bold text-pink-200 uppercase tracking-widest mb-0.5">Diagnóstico</p>
             <p className="text-sm font-medium text-white">{healthLevel}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
             <Zap className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 shrink-0">
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Ganhos do Mês</span>
            <TrendingUp className="w-4 h-4 text-pink-500" />
          </div>
          <p className="text-3xl font-black text-gray-900 uppercase tracking-tight">{formatCurrency(profile.income)}</p>
        </div>
        
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Gastos e Compromissos</span>
            <TrendingDown className="w-4 h-4 text-orange-500" />
          </div>
          <p className="text-3xl font-black text-gray-900 uppercase tracking-tight">{formatCurrency(profile.fixedExpenses + profile.variableExpenses)}</p>
        </div>

        <div className={`p-6 rounded-2xl border flex flex-col justify-between ${balance > 0 ? 'bg-pink-50/70 backdrop-blur-xl border-pink-200 shadow-sm' : 'bg-red-50/70 backdrop-blur-xl border-red-200 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <span className={`text-[10px] font-bold uppercase tracking-widest ${balance > 0 ? 'text-pink-700' : 'text-red-700'}`}>Recursos Disponíveis</span>
            <PiggyBank className={`w-4 h-4 ${balance > 0 ? 'text-pink-600' : 'text-red-600'}`} />
          </div>
          <p className={`text-3xl font-black uppercase tracking-tight ${balance > 0 ? 'text-pink-700' : 'text-red-700'}`}>
            {formatCurrency(balance)}
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Saúde Financeira</span>
            <Activity className="w-4 h-4 text-purple-500" />
          </div>
          <div className="relative z-10">
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-widest inline-block mb-1 ${healthColor}`}>
              {healthMessage}
            </span>
            <p className="text-3xl font-black uppercase tracking-tight text-gray-900">{healthScore.toFixed(0)} / 100</p>
          </div>
          {/* Progress bar background indicator */}
          <div className="absolute bottom-0 left-0 w-full h-1 bg-pink-100/50">
            <div className={`h-full ${healthScore >= 60 ? 'bg-gradient-to-r from-pink-400 to-purple-400' : 'bg-orange-400'}`} style={{ width: `${healthScore}%` }}></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-2xl flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Evolução Financeira</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fdf2f8" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#f472b6', fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#f472b6', fontWeight: 600 }} tickFormatter={(value) => `R$${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #fbcfe8', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)', boxShadow: '0 10px 15px -3px rgba(236,72,153,0.1)' }}
                  formatter={(value: number) => [formatCurrency(value), 'Saldo']}
                />
                <Area type="monotone" dataKey="saldo" stroke="#ec4899" strokeWidth={3} fillOpacity={1} fill="url(#colorSaldo)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 sm:p-8 rounded-2xl flex flex-col">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6">Próximos Eventos</h3>
          {upcomingEvents.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-pink-300">
              <Calendar className="w-8 h-8 mb-3 opacity-50" />
              <p className="text-sm font-medium text-center">Nenhum evento financeiro próximo.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingEvents.map((evt, i) => (
                <div key={`${evt.id}-${i}`} className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border ${evt.type === 'income' ? 'bg-pink-50 border-pink-100 text-pink-500' : 'bg-white border-gray-100 text-gray-400'}`}>
                      {evt.type === 'income' ? <TrendingUp className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-sm">{evt.name}</h4>
                      <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest mt-0.5">Dia {evt.date.substring(8, 10) || evt.date}</p>
                    </div>
                  </div>
                  <p className={`font-black uppercase text-sm ${evt.type === 'income' ? 'text-pink-500' : 'text-gray-700'}`}>
                    {evt.type === 'income' ? '+' : '-'}{formatCurrency(evt.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {goals && goals.length > 0 && (
        <div className="flex flex-col gap-5 shrink-0">
          <div className="flex items-center gap-3">
             <Target className="w-6 h-6 text-emerald-500" />
             <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Metas Ativas</h3>
          </div>
          <div className={`grid grid-cols-1 ${expandedGoalId ? 'xl:grid-cols-1 md:grid-cols-1' : 'md:grid-cols-2 xl:grid-cols-3'} gap-6 transition-all duration-500`}>
            {goals.map(goal => (
              <GoalMiniCard 
                key={goal.id} 
                goal={goal} 
                expanded={expandedGoalId === goal.id}
                onToggle={() => setExpandedGoalId(prev => prev === goal.id ? null : goal.id)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="evolution-diagnostic-row">
        <div 
          onClick={handleNavToAchievements}
          className="md:col-span-2 glass-card p-6 sm:p-8 rounded-2xl flex flex-col md:flex-row border border-amber-200/50 hover:border-amber-400/80 cursor-pointer relative overflow-hidden transition-all duration-300 hover:shadow-lg bg-gradient-to-br from-white/70 to-amber-50/20 group"
        >
          <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Trophy className="w-48 h-48 text-amber-500" />
          </div>
          
          {/* Level details & Radial Badge */}
          <div className="flex-1 pr-0 md:pr-8 border-b md:border-b-0 md:border-r border-amber-100/60 pb-6 md:pb-0">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-amber-500 group-hover:scale-110 duration-200 transition-transform" />
              <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest font-sans">Minha Evolução (Conquistas PRO)</h3>
            </div>
            
            <span className="text-[9px] uppercase font-black tracking-widest text-pink-700 bg-pink-100/80 px-2 py-0.5 rounded-full font-sans">
              {levelTitle.split(' (')[0]}
            </span>
            <h4 className="text-3xl font-black text-gray-900 tracking-tight mt-1 mb-2">Nível {level}</h4>
            <p className="text-xs text-gray-500 leading-normal">
              Você acumulou <span className="font-bold text-amber-600 font-mono">{xp} XP</span> ao total com conquistas e hábitos saudáveis no sistema. Continue assim!
            </p>
            
            {/* Level XP percentage bar */}
            <div className="mt-5">
              <div className="flex justify-between items-baseline text-[10px] text-gray-400 font-bold mb-1.5 font-sans">
                <span>PROGRESSO DO NÍVEL</span>
                <span className="font-mono text-gray-700">{xp % 500} / 500 XP ({Math.round(((xp % 500) / 500) * 100)}%)</span>
              </div>
              <div className="w-full bg-amber-100/65 h-2.5 rounded-full overflow-hidden p-[1px] border border-amber-100">
                <div 
                  className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(4, ((xp % 500) / 500) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Recently unlocked badges mini stack */}
          <div className="flex-1 pl-0 md:pl-8 pt-6 md:pt-0 flex flex-col justify-between">
            <h5 className="text-[10px] uppercase font-black tracking-widest text-gray-450 mb-3">Conquistas Recentes</h5>
            <div className="space-y-3 flex-1 justify-center flex flex-col">
              {recentUnlocksList.length === 0 ? (
                <div className="py-5 text-center text-gray-400 border border-dashed border-slate-100 bg-slate-50/50 rounded-xl text-xs flex flex-col items-center justify-center gap-1.5">
                  <Star className="w-6 h-6 text-slate-350 opacity-40" />
                  <span>Nenhuma conquista liberada ainda.</span>
                  <span className="text-[10px] text-gray-400">Suas movimentações e metas desbloqueiam XP!</span>
                </div>
              ) : (
                recentUnlocksList.slice(0, 2).map((ach) => (
                  <div key={ach.id} className="flex items-center gap-3 bg-white/75 p-3 rounded-xl border border-amber-100 shadow-sm hover:scale-[1.01] transition-transform">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 shadow-inner">
                      <Star className="w-4 h-4 fill-amber-500 stroke-amber-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-xs truncate">{ach.name}</h4>
                      <p className="text-[9.5px] text-gray-400 truncate">{ach.description}</p>
                    </div>
                    <span className="text-[9px] font-black text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded font-mono shrink-0">
                      +{ach.xpReward} XP
                    </span>
                  </div>
                ))
              )}
            </div>
            <p className="text-[9px] text-pink-500 font-bold uppercase tracking-widest text-right mt-3 group-hover:translate-x-1 duration-200 transition-transform">
              Ver Central de Conquistas →
            </p>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-white/70 to-pink-50/10 border border-pink-100/50">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-pink-500" />
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest font-sans">Dica Saudável</h3>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <p className="text-sm font-black text-gray-900 tracking-tight leading-snug">
              Evite compras por impulso parceladas.
            </p>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Cada compromisso fixado limita seu saldo disponível mensal. Use o simulador na aba Planejamento antes de assumir novos parcelamentos.
            </p>
          </div>
          <div className="pt-4 border-t border-pink-50 text-right">
            <span className="text-[9px] font-bold text-pink-600 tracking-wider bg-pink-50 px-2.5 py-1 rounded-full uppercase">Estilo de Vida</span>
          </div>
        </div>
      </div>
    </div>
  );
};
