import React, { useState, useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { 
  TrendingUp, TrendingDown, AlertTriangle, 
  DollarSign, Activity, Zap, CheckCircle2, 
  ChevronRight, PiggyBank, Target, CreditCard, ShieldCheck
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell
} from 'recharts';
import { formatCurrency } from '../../utils';

export const ProjectionsView: React.FC = () => {
  const { profile, goals, commitments } = useFinance();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'saldo' | 'gastos' | 'economia' | 'dividas' | 'metas' | 'cenarios'>('dashboard');

  // Base Data Calculations
  const income = profile.income || 0;
  const fixedExpenses = profile.fixedExpenses || 0;
  const variableExpenses = profile.variableExpenses || 0;
  const totalExpenses = fixedExpenses + variableExpenses;
  const monthlyBalance = income - totalExpenses;
  const savingsCapacity = monthlyBalance > 0 ? monthlyBalance : 0;

  // Debts (using active commitments)
  const activeDebts = commitments.filter(c => c.status !== 'cancelled' && c.installmentsPaid < c.installments);
  const totalDebtBalance = activeDebts.reduce((acc, c) => acc + ((c.installments - c.installmentsPaid) * (c.amount / (c.installments || 1))), 0);
  const monthlyDebtPayment = activeDebts.reduce((acc, c) => acc + (c.amount / (c.installments || 1)), 0);

  // Growth Scenarios
  const scenarios = useMemo(() => {
    const calcFuture = (months: number, savingMultiplier: number, expenseMultiplier: number) => {
      let cumulativeBalance = 0;
      const history = [];
      for(let i=1; i<=months; i++) {
        const adjustedExpenses = totalExpenses * Math.pow(expenseMultiplier, i);
        const adjustedSavings = income - adjustedExpenses;
        cumulativeBalance += adjustedSavings * savingMultiplier;
        history.push({
          month: `Mês ${i}`,
          saldo: cumulativeBalance > 0 ? cumulativeBalance : 0,
          gastos: adjustedExpenses
        });
      }
      return { finalBalance: cumulativeBalance, history };
    };

    return {
      atual: calcFuture(6, 1, 1),
      economico: calcFuture(6, 1.2, 0.9), // 10% reduction in expenses
      desorganizado: calcFuture(6, 0.5, 1.1), // 10% increase in expenses
      ideal: calcFuture(6, 1.5, 0.8) // 20% reduction in expenses
    };
  }, [income, totalExpenses]);

  // Projected Balance (30, 60, 90 days) base on current behavior
  const projectedBalance = [
    { name: 'Hoje', saldo: savingsCapacity },
    { name: '30 Dias', saldo: savingsCapacity * 1 },
    { name: '60 Dias', saldo: savingsCapacity * 2 },
    { name: '90 Dias', saldo: savingsCapacity * 3 },
  ];

  // Alerts
  const alerts = useMemo(() => {
    const items = [];
    if (monthlyBalance < 0) {
      items.push({ type: 'danger', msg: 'Atenção Crítica: Suas despesas superam sua renda. Seu saldo futuro será negativo se não houver cortes.' });
    } else if (monthlyBalance < income * 0.1) {
      items.push({ type: 'warning', msg: 'Reserva Baixa: Você está economizando menos de 10% da sua renda. Imprevistos podem gerar dívidas.' });
    } else {
      items.push({ type: 'success', msg: 'Bom caminho: Sua capacidade de economia atual permite um crescimento saudável do patrimônio.' });
    }

    if (monthlyDebtPayment > income * 0.3) {
      items.push({ type: 'danger', msg: 'Aviso de Endividamento: Suas parcelas comprometem mais de 30% da sua renda.' });
    }
    
    const impossibleGoals = goals.filter(g => {
      const remainingAmount = g.targetAmount - g.currentAmount;
      const remainingMonths = Math.max(1, Math.ceil((new Date(g.targetDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24 * 30)));
      return (remainingAmount / remainingMonths) > savingsCapacity;
    });

    if (impossibleGoals.length > 0) {
      items.push({ type: 'warning', msg: `Metas em Risco: ${impossibleGoals.length} meta(s) não serão atingidas no prazo com a sua economia atual.` });
    }

    return items;
  }, [monthlyBalance, income, monthlyDebtPayment, goals, savingsCapacity]);

  const riskLevel = monthlyBalance < 0 ? 'danger' : (monthlyBalance < income * 0.1 || monthlyDebtPayment > income * 0.3) ? 'warning' : 'safe';

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Resumo Executivo Superior */}
      <div className={`glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between shadow-sm border border-gray-100 ${
        riskLevel === 'danger' ? 'bg-gradient-to-r from-red-50/50 to-white border-l-4 border-l-red-500' :
        riskLevel === 'warning' ? 'bg-gradient-to-r from-amber-50/50 to-white border-l-4 border-l-amber-500' :
        'bg-gradient-to-r from-emerald-50/50 to-white border-l-4 border-l-emerald-500'
      }`}>
        <div>
          <h3 className={`text-sm font-black uppercase tracking-widest flex items-center gap-2 ${
            riskLevel === 'danger' ? 'text-red-800' : riskLevel === 'warning' ? 'text-amber-800' : 'text-emerald-800'
          }`}>
            <Activity className="w-4 h-4" /> 
            Projeção de Vida Financeira
          </h3>
          <p className={`font-medium mt-1 ${
             riskLevel === 'danger' ? 'text-red-900' : riskLevel === 'warning' ? 'text-amber-900' : 'text-emerald-900'
          }`}>
            {riskLevel === 'danger' && '🔴 Seu futuro financeiro está em risco. Mudanças são necessárias imediatamente.'}
            {riskLevel === 'warning' && '🟡 Seu comportamento financeiro exige atenção e ajustes finos.'}
            {riskLevel === 'safe' && '🟢 Você está no caminho certo para um futuro financeiro tranquilo.'}
          </p>
        </div>
        <button onClick={() => setActiveTab('cenarios')} className={`mt-4 md:mt-0 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-colors ${
          riskLevel === 'danger' ? 'bg-red-100 text-red-800 hover:bg-red-200' :
          riskLevel === 'warning' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' :
          'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
        }`}>
          Ver Cenários
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl border border-gray-100">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2"><DollarSign className="w-3 h-3"/> Saldo Projetado (90d)</p>
          <p className={`text-3xl font-black font-mono tracking-tight ${scenarios.atual.finalBalance < 0 ? 'text-red-500' : 'text-gray-900'}`}>
            {formatCurrency(projectedBalance[3].saldo)}
          </p>
          <p className="text-xs font-bold text-gray-400 mt-2">mantendo comportamento atual</p>
        </div>
        <div className="glass-card p-6 rounded-2xl border border-gray-100">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2"><PiggyBank className="w-3 h-3"/> Capacidade de Economia</p>
          <p className="text-3xl font-black text-emerald-600 font-mono tracking-tight">{formatCurrency(savingsCapacity)}<span className="text-sm">/mês</span></p>
          <p className="text-xs font-bold text-gray-400 mt-2">Dinheiro livre projetado mensalmente</p>
        </div>
        <div className="glass-card p-6 rounded-2xl border border-gray-100">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2"><TrendingUp className="w-3 h-3"/> Progresso de Metas</p>
          <p className="text-3xl font-black text-blue-600 font-mono tracking-tight">{goals.filter(g => g.currentAmount >= g.targetAmount).length} / {goals.length}</p>
          <p className="text-xs font-bold text-gray-400 mt-2">Metas dentro do planejamento</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-gray-100">
          <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-6">Projeção da Reserva (Próximos 6 meses)</h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scenarios.atual.history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} tickFormatter={(val) => `R$ ${val/1000}k`} />
                <RechartsTooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" name="Patrimônio Acumulado" dataKey="saldo" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSaldo)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-gray-100 flex flex-col">
          <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-500" />
            Alertas Inteligentes
          </h3>
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {alerts.map((al, idx) => (
              <div key={idx} className={`p-4 rounded-xl border ${
                al.type === 'danger' ? 'bg-red-50 border-red-100' :
                al.type === 'warning' ? 'bg-amber-50 border-amber-100' :
                'bg-emerald-50 border-emerald-100'
              }`}>
                <p className={`text-xs font-bold leading-relaxed ${
                  al.type === 'danger' ? 'text-red-800' :
                  al.type === 'warning' ? 'text-amber-800' :
                  'text-emerald-800'
                }`}>{al.msg}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSaldo = () => (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Evolução de Saldo Futuro</h2>
      <div className="glass-card p-6 rounded-2xl border border-gray-100">
        <div className="mb-8">
           <p className="text-sm text-gray-500 font-medium">Com base no seu atual padrão de gastos e receitas, esta é a previsão do seu saldo de caixa livre nos próximos 90 dias.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {projectedBalance.map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-pink-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest relative z-10">{item.name}</p>
              <p className={`text-2xl font-mono font-black mt-2 relative z-10 ${item.saldo < 0 ? 'text-red-500' : 'text-gray-900'}`}>
                {formatCurrency(item.saldo)}
              </p>
            </div>
          ))}
        </div>
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projectedBalance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={savingsCapacity < 0 ? '#ef4444' : '#0ea5e9'} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={savingsCapacity < 0 ? '#ef4444' : '#0ea5e9'} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} tickFormatter={(val) => `R$ ${val/1000}k`} />
                <RechartsTooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" name="Saldo Projetado" dataKey="saldo" stroke={savingsCapacity < 0 ? '#ef4444' : '#0ea5e9'} strokeWidth={3} fillOpacity={1} fill="url(#colorProjected)" />
              </AreaChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderGastos = () => (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Projeção de Gastos</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="glass-card p-6 rounded-2xl border border-gray-100">
            <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4">Padrão de Consumo Mensal</h3>
            <div className="space-y-4">
               <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Despesas Fixas</p>
                  <p className="text-2xl font-mono text-gray-900 font-black">{formatCurrency(fixedExpenses)}</p>
                  <p className="text-xs text-gray-500 font-medium mt-1">Compromete {((fixedExpenses/income)*100).toFixed(0)}% da renda</p>
               </div>
               <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Despesas Variáveis (Média)</p>
                  <p className="text-2xl font-mono text-gray-900 font-black">{formatCurrency(variableExpenses)}</p>
                  <p className="text-xs text-gray-500 font-medium mt-1">Compromete {((variableExpenses/income)*100).toFixed(0)}% da renda</p>
               </div>
            </div>
            
            <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-100">
               <p className="text-sm font-bold text-gray-700">No longo prazo:</p>
               <p className="text-xs text-gray-500 font-medium mt-1">
                 Seu custo de vida atual drena {formatCurrency(totalExpenses)} todos os meses. 
                 Se houver inflação ou perda de renda, sua margem de segurança é de {formatCurrency(savingsCapacity)}.
               </p>
            </div>
         </div>
         <div className="glass-card p-6 rounded-2xl border border-gray-100">
            <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4">Distribuição do Custo de Vida</h3>
            <div className="h-[250px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Fixos', value: fixedExpenses, fill: '#3b82f6' },
                      { name: 'Variáveis', value: variableExpenses, fill: '#f43f5e' },
                      { name: 'Sobra/Economia', value: savingsCapacity, fill: '#10b981' }
                    ]}
                    cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill="#f43f5e" />
                    <Cell fill="#10b981" />
                  </Pie>
                  <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
         </div>
      </div>
    </div>
  );

  const renderEconomia = () => (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Evolução do Patrimônio</h2>
      <div className="glass-card p-6 rounded-2xl border border-gray-100">
        <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-2">Construção de Reserva</h3>
        <p className="text-sm text-gray-500 font-medium mb-8">No seu ritmo atual de guardar {formatCurrency(savingsCapacity)} por mês:</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
           <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50">
             <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-1">Em 6 Meses</p>
             <p className="text-2xl font-mono font-black text-emerald-600">{formatCurrency(savingsCapacity * 6)}</p>
           </div>
           <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50 opacity-80">
             <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-1">Em 1 Ano</p>
             <p className="text-2xl font-mono font-black text-emerald-600">{formatCurrency(savingsCapacity * 12)}</p>
           </div>
           <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50 opacity-60">
             <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-1">Em 5 Anos</p>
             <p className="text-2xl font-mono font-black text-emerald-600">{formatCurrency(savingsCapacity * 60)}</p>
           </div>
        </div>

        <div className="p-5 rounded-2xl bg-gray-50 border border-gray-100 flex items-start gap-4">
           <ShieldCheck className="w-6 h-6 text-gray-400 shrink-0" />
           <div>
              <p className="text-sm font-black text-gray-900">Reserva de Emergência Ideal</p>
              <p className="text-sm text-gray-600 mt-1">
                 O recomendado é ter 6 meses do seu custo de vida ({formatCurrency(totalExpenses * 6)}). 
                 Neste ritmo, você formará essa reserva em <span className="font-bold text-gray-900">{(totalExpenses * 6 / (savingsCapacity || 1)).toFixed(1)} meses</span>.
              </p>
           </div>
        </div>
      </div>
    </div>
  );

  const renderDividas = () => (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Projeção de Dívidas</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="glass-card p-6 rounded-2xl border border-gray-100 flex flex-col justify-between">
           <div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Total Comprometido</p>
              <p className="text-3xl font-mono font-black text-amber-600">{formatCurrency(totalDebtBalance)}</p>
           </div>
           <div className="mt-8 pt-4 border-t border-gray-100">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Peso Mensal</p>
              <p className="text-xl font-mono font-black text-gray-900">{formatCurrency(monthlyDebtPayment)} <span className="text-sm font-medium text-gray-500">/mês</span></p>
              <p className="text-xs text-gray-500 mt-2">Corresponde a {((monthlyDebtPayment / income)*100).toFixed(0)}% da sua renda atual.</p>
           </div>
         </div>

         <div className="glass-card p-6 rounded-2xl border border-gray-100 bg-amber-50/30">
            <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4">Cenário de Quitação</h3>
            {activeDebts.length > 0 ? (
              <div className="space-y-4">
                 {activeDebts.map(d => {
                   const remainingAmt = (d.installments - d.installmentsPaid) * (d.amount / (d.installments || 1));
                   const remainingMonths = d.installments - d.installmentsPaid;
                   return (
                     <div key={d.id} className="p-3 bg-white border border-gray-100 rounded-xl flex justify-between items-center shadow-sm">
                       <div>
                         <p className="font-bold text-gray-900 text-sm">{d.description}</p>
                         <p className="text-xs text-gray-500">{remainingMonths}x {formatCurrency(d.amount / (d.installments || 1))}</p>
                       </div>
                       <div className="text-right">
                         <p className="font-mono font-black text-amber-600 text-sm">{formatCurrency(remainingAmt)}</p>
                       </div>
                     </div>
                   );
                 })}
                 <div className="pt-4 mt-2 border-t border-amber-200">
                    <p className="text-sm font-bold text-gray-800">
                      Mantendo os pagamentos em dia, você estará livre destas dívidas em <span className="font-black text-amber-700">{Math.max(...activeDebts.map(d => d.installments - d.installmentsPaid))} meses</span>.
                    </p>
                 </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                 <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-3">
                   <ShieldCheck className="w-6 h-6 text-emerald-600" />
                 </div>
                 <p className="font-bold text-gray-900">100% Livre de Dívidas</p>
                 <p className="text-sm text-gray-500 mt-1">Você não possui parcelamentos ou compromissos ativos.</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );

  const renderMetas = () => (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Projeção de Metas</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {goals.map(g => {
          const remainingAmount = g.targetAmount - g.currentAmount;
          const monthsLeft = Math.max(1, Math.ceil((new Date(g.targetDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24 * 30)));
          const neededPerMonth = remainingAmount / monthsLeft;
          const isPossible = neededPerMonth <= savingsCapacity;
          
          return (
            <div key={g.id} className="glass-card p-6 rounded-2xl border border-gray-100 relative overflow-hidden flex flex-col justify-between">
               <div>
                  <h3 className="font-black text-gray-900 mb-1">{g.name}</h3>
                  <p className="text-2xl font-mono font-black text-blue-600">{formatCurrency(g.targetAmount)}</p>
                  
                  <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${Math.min(100, (g.currentAmount / g.targetAmount) * 100)}%` }}></div>
                  </div>
                  <div className="flex justify-between mt-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    <span>{formatCurrency(g.currentAmount)}</span>
                    <span>Falta {formatCurrency(remainingAmount)}</span>
                  </div>
               </div>

               <div className={`mt-8 p-4 rounded-xl border ${isPossible || g.currentAmount >= g.targetAmount ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                  {g.currentAmount >= g.targetAmount ? (
                    <div>
                      <p className="text-xs font-black text-emerald-800 uppercase tracking-widest">Meta Atingida! 🎉</p>
                    </div>
                  ) : (
                    <div>
                      <p className={`text-xs font-black uppercase tracking-widest mb-2 ${isPossible ? 'text-emerald-800' : 'text-red-800'}`}>
                         {isPossible ? 'No Prazo Estimado' : 'Atraso Previsto'}
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        Para atingir no prazo, você precisa economizar <span className="font-black text-gray-900">{formatCurrency(neededPerMonth)}</span> por mês.
                      </p>
                      {!isPossible && (
                         <p className="text-xs text-red-600 mt-2 font-bold">
                           Sua capacidade livre atual ({formatCurrency(savingsCapacity)}) não é suficiente.
                         </p>
                      )}
                    </div>
                  )}
               </div>
            </div>
          );
        })}

        {goals.length === 0 && (
          <div className="col-span-full glass-card p-12 text-center rounded-2xl border border-gray-100 border-dashed">
            <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Você ainda não tem metas cadastradas.</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderCenarios = () => (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Visão de Futuro: 6 Meses</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cenário Atual */}
        <div className="glass-card p-6 rounded-2xl border-2 border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest">Cenário Atual</h3>
            <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[9px] font-black uppercase rounded-md tracking-wider">Como Você Vive Hoje</span>
          </div>
          <p className="text-3xl font-mono font-black text-gray-900">{formatCurrency(scenarios.atual.finalBalance)}</p>
          <p className="text-xs text-gray-500 font-medium mt-2 mb-6">Manteve exatamente os mesmos hábitos financeiros.</p>
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-gray-400">Risco a longo prazo:</span>
              <span className="font-black text-gray-700">{monthlyBalance > 0 ? 'Moderado' : 'Alto'}</span>
            </div>
          </div>
        </div>

        {/* Cenário Ideal */}
        <div className="glass-card p-6 rounded-2xl border-2 border-emerald-400 shadow-lg shadow-emerald-500/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-bl-full -mr-16 -mt-16"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <h3 className="text-sm font-black text-emerald-800 uppercase tracking-widest">Cenário Ideal</h3>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase rounded-md tracking-wider">Disciplina Master</span>
          </div>
          <p className="text-3xl font-mono font-black text-emerald-600 relative z-10">{formatCurrency(scenarios.ideal.finalBalance)}</p>
          <p className="text-xs text-emerald-700/70 font-medium mt-2 mb-6 relative z-10">Reduziu 20% das despesas e guardou 50% mais todo mês.</p>
          <div className="pt-4 border-t border-emerald-100 space-y-2 relative z-10">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-emerald-600/70">Risco a longo prazo:</span>
              <span className="font-black text-emerald-700">Seguro</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="font-bold text-emerald-600/70">Diferença Proativa:</span>
              <span className="font-black text-emerald-600">+{formatCurrency(scenarios.ideal.finalBalance - scenarios.atual.finalBalance)}</span>
            </div>
          </div>
        </div>

        {/* Cenário Econômico */}
        <div className="glass-card p-6 rounded-2xl border border-blue-200">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-black text-blue-800 uppercase tracking-widest">Cenário Econômico</h3>
          </div>
          <p className="text-2xl font-mono font-black text-blue-600">{formatCurrency(scenarios.economico.finalBalance)}</p>
          <p className="text-xs text-blue-600/70 font-medium mt-2">Cortou apenas gastos supéfluos (10% das despesas).</p>
        </div>

        {/* Cenário Desorganizado */}
        <div className="glass-card p-6 rounded-2xl border border-red-200">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-black text-red-800 uppercase tracking-widest">Cenário Desorganizado</h3>
          </div>
          <p className="text-2xl font-mono font-black text-red-600">{formatCurrency(scenarios.desorganizado.finalBalance)}</p>
          <p className="text-xs text-red-600/70 font-medium mt-2">Permitiu que o estilo de vida encarecesse (+10% despesas).</p>
        </div>

      </div>
    </div>
  );

  return (
    <div className="flex h-full bg-gray-50/50">
      {/* Sidebar do Módulo */}
      <div className="w-64 border-r border-gray-100 bg-white shadow-[2px_0_10px_rgba(0,0,0,0.02)] shrink-0 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-widest leading-tight">Oráculo Financeiro</h2>
          <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Previsão do seu Futuro</p>
        </div>
        <div className="p-4 space-y-2 flex-1">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between ${activeTab === 'dashboard' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}>
             <span className="flex items-center gap-2"><Activity className="w-4 h-4"/> Dashboard</span>
             {activeTab === 'dashboard' && <ChevronRight className="w-3 h-3" />}
          </button>
          <button onClick={() => setActiveTab('saldo')} className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between ${activeTab === 'saldo' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}>
             <span className="flex items-center gap-2"><DollarSign className="w-4 h-4"/> Saldo Futuro</span>
             {activeTab === 'saldo' && <ChevronRight className="w-3 h-3" />}
          </button>
          <button onClick={() => setActiveTab('gastos')} className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between ${activeTab === 'gastos' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}>
             <span className="flex items-center gap-2"><CreditCard className="w-4 h-4"/> Trajetória de Gastos</span>
             {activeTab === 'gastos' && <ChevronRight className="w-3 h-3" />}
          </button>
          <button onClick={() => setActiveTab('economia')} className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between ${activeTab === 'economia' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}>
             <span className="flex items-center gap-2"><PiggyBank className="w-4 h-4"/> Evolução da Reserva</span>
             {activeTab === 'economia' && <ChevronRight className="w-3 h-3" />}
          </button>
          <button onClick={() => setActiveTab('dividas')} className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between ${activeTab === 'dividas' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}>
             <span className="flex items-center gap-2"><CreditCard className="w-4 h-4"/> Cenário de Dívidas</span>
             {activeTab === 'dividas' && <ChevronRight className="w-3 h-3" />}
          </button>
          <button onClick={() => setActiveTab('metas')} className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between ${activeTab === 'metas' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}>
             <span className="flex items-center gap-2"><Target className="w-4 h-4"/> Projeção de Metas</span>
             {activeTab === 'metas' && <ChevronRight className="w-3 h-3" />}
          </button>
          <button onClick={() => setActiveTab('cenarios')} className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-between ${activeTab === 'cenarios' ? 'bg-pink-50 text-pink-600' : 'text-gray-500 hover:bg-gray-50'}`}>
             <span className="flex items-center gap-2"><TrendingUp className="w-4 h-4"/> Simulação de Destinos</span>
             {activeTab === 'cenarios' && <ChevronRight className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Mobile nav indicator */}
      <div className="md:hidden flex overflow-auto px-4 py-3 border-b border-gray-100 bg-white w-full sticky top-0 shrink-0 gap-2">
        {['dashboard', 'saldo', 'gastos', 'economia', 'dividas', 'metas', 'cenarios'].map(t => (
          <button key={t} onClick={() => setActiveTab(t as any)} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${activeTab === t ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Conteúdo da View */}
      <div className="flex-1 overflow-auto p-4 sm:p-8">
        <div className="max-w-5xl mx-auto pb-12">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'saldo' && renderSaldo()}
          {activeTab === 'gastos' && renderGastos()}
          {activeTab === 'economia' && renderEconomia()}
          {activeTab === 'dividas' && renderDividas()}
          {activeTab === 'metas' && renderMetas()}
          {activeTab === 'cenarios' && renderCenarios()}
        </div>
      </div>
    </div>
  );
};
