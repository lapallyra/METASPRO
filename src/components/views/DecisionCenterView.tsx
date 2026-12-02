import React, { useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { 
  BrainCircuit, AlertOctagon, CheckCircle2, AlertTriangle, 
  TrendingUp, TrendingDown, Target, Zap, ShieldAlert,
  Wallet, Info, Flame, Activity
} from 'lucide-react';
import { formatCurrency } from '../../utils';

export const DecisionCenterView: React.FC = () => {
  const { profile, goals, commitments, transactions } = useFinance();

  // Basic Calculation
  const income = profile.income || 0;
  const fixedExpenses = profile.fixedExpenses || 0;
  const variableExpenses = profile.variableExpenses || 0;
  const totalExpenses = fixedExpenses + variableExpenses;
  const monthlyBalance = income - totalExpenses;
  const savingsRate = income > 0 ? (monthlyBalance / income) : 0;

  // Debts
  const activeDebts = commitments.filter(c => c.status !== 'cancelled' && c.installmentsPaid < c.installments);
  const monthlyDebtPayment = activeDebts.reduce((acc, c) => acc + (c.amount / (c.installments || 1)), 0);
  const debtRatio = income > 0 ? (monthlyDebtPayment / income) : 0;

  // Analysis Logic
  const analysis = useMemo(() => {
    let riskLevel: 'safe' | 'warning' | 'danger' = 'safe';
    
    if (monthlyBalance < 0 || debtRatio > 0.4) {
      riskLevel = 'danger';
    } else if (savingsRate < 0.1 || debtRatio > 0.2) {
      riskLevel = 'warning';
    }

    // Daily Recommendation
    let dailyRec = '';
    let explanation = '';
    if (riskLevel === 'danger') {
      dailyRec = 'FECHE A CARTEIRA: Evite qualquer gasto não essencial hoje. Seu orçamento está no vermelho.';
      explanation = 'Seu saldo projetado mensal está negativo ou suas dívidas ultrapassam 40% da sua renda. Continuar gastando vai gerar juros e uma bola de neve financeira.';
    } else if (riskLevel === 'warning') {
      dailyRec = 'ATENÇÃO AO LIMITE: Hoje é dia de gastar o mínimo possível para proteger sua margem.';
      explanation = 'Sua capacidade de economia está baixa (abaixo de 10%). Deslizes com gastos variáveis vão comprometer sua segurança no fim do mês.';
    } else {
      dailyRec = 'SAUDÁVEL: Mantenha a disciplina. Você tem margem para investimentos ou compras planejadas.';
      explanation = 'Sua relação receita vs. despesa está muito saudável. Manter o ritmo atual garantirá o alcance e aceleração das suas metas.';
    }

    // Actions
    const doActions = [];
    const dontActions = [];

    if (riskLevel === 'danger') {
      dontActions.push('Fazer novas compras parceladas ou usar crédito');
      dontActions.push('Fazer gastos impulsivos (ifood, compras pequenas)');
      doActions.push('Cortar imediatamente despesas variáveis não vitais');
      doActions.push('Focar o dinheiro livre no pagamento das dívidas mais caras');
    } else if (riskLevel === 'warning') {
      dontActions.push('Comprometer mais renda com novas parcelas grandes');
      dontActions.push('Ultrapassar seu teto de gastos variáveis');
      doActions.push('Guardar qualquer dinheiro extra que entrar');
      doActions.push('Avaliar se cortes superficiais podem melhorar sua economia');
    } else {
      dontActions.push('Elevar excessivamente o custo de vida fixo');
      doActions.push('Aportar capital excedente nas suas metas financeiras');
      doActions.push('Construir ou reforçar Reserva de Emergência');
    }

    // Priorities
    const urgent = [];
    const important = [];
    const healthy = [];

    if (activeDebts.length > 0) {
      urgent.push('Travar novas dívidas');
      urgent.push('Priorizar quitação do crédito rotativo/cheque especial se houver');
    } else if (monthlyBalance < 0) {
      urgent.push('Reduzir despesas urgentes para equilibrar caixa');
    }

    if (savingsRate < 0.2 && savingsRate >= 0) {
      important.push('Melhorar taxa da reserva para no mínimo 20%');
      important.push('Monitorar gastos variáveis semanalmente');
    }

    if (goals.length > 0) {
      healthy.push('Acelerar depósitos nas Metas ativas');
    }
    healthy.push('Manter ritmo de disciplina e monitoramento');

    if (urgent.length === 0 && riskLevel !== 'danger') {
      urgent.push('Nenhuma ação emergencial detectada hoje');
    }

    // Behavior Pattern
    let behaviorAlert = '';
    const hasManyInstallments = activeDebts.length > 3;
    const hasHighVariable = variableExpenses > (fixedExpenses * 0.8);

    if (hasManyInstallments) {
      behaviorAlert = '⚠️ Padrão Detectado: Você parcela suas compras com muita frequência (Excesso de Dívidas). Isso compromete seu futuro.';
    } else if (hasHighVariable) {
      behaviorAlert = '⚠️ Padrão Detectado: O volume de gastos variáveis é quase igual ou maior aos seus gastos fixos. Muito risco de impulso.';
    } else if (riskLevel === 'danger') {
      behaviorAlert = '⚠️ Padrão Detectado: Déficit Constante. Você vive consistentemente um degrau acima do que sua renda permite.';
    } else {
      behaviorAlert = '✅ Padrão Detectado: Você mantém coerência entre o que ganha e o seu padrão de vida atual.';
    }

    // User Evolution
    let userLevel = 'Iniciante';
    if (riskLevel === 'safe' && goals.length > 1 && savingsRate >= 0.2) {
      userLevel = 'Avançado';
    } else if (riskLevel === 'safe') {
      userLevel = 'Disciplinado';
    } else if (riskLevel === 'warning') {
      userLevel = 'Em Controle';
    } else {
      userLevel = 'Sobrevivência';
    }

    let trendText = riskLevel === 'danger' ? 'Risco Elevado' : riskLevel === 'warning' ? 'Tensa' : 'Saudável';

    return {
      riskLevel, dailyRec, explanation, doActions, dontActions, urgent, important, healthy, behaviorAlert, userLevel, trendText
    };

  }, [income, monthlyBalance, savingsRate, activeDebts, debtRatio, variableExpenses, fixedExpenses, goals.length]);


  return (
    <div className="max-w-5xl mx-auto pb-12 opacity-0 animate-fade-in" style={{ animationFillMode: 'forwards' }}>
      
      {/* Header Central de Decisão */}
      <h2 className="text-3xl font-black text-gray-900 tracking-tight text-center mb-2 flex items-center justify-center gap-3">
        <BrainCircuit className="w-8 h-8 text-pink-500" />
        Central de Decisão
      </h2>
      <p className="text-center text-gray-500 font-medium mb-12 max-w-xl mx-auto">
        Inteligência Artificial que cruza seus dados reais para lhe dizer o que fazer hoje na sua vida financeira.
      </p>

      {/* 1. DECISÃO DO DIA */}
      <div className={`rounded-3xl p-8 mb-8 border-2 shadow-xl  ${
        analysis.riskLevel === 'danger' ? 'bg-red-50 border-red-500 shadow-red-500/10' :
        analysis.riskLevel === 'warning' ? 'bg-amber-50 border-amber-500 shadow-amber-500/10' :
        'bg-emerald-50 border-emerald-500 shadow-emerald-500/10'
      }`}>
         <div className="flex items-center gap-2 mb-4">
            <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ${
              analysis.riskLevel === 'danger' ? 'bg-red-600 text-white' :
              analysis.riskLevel === 'warning' ? 'bg-amber-500 text-white' :
              'bg-emerald-500 text-white'
            }`}>
              Decisão Recomendada
            </span>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest bg-white/60 px-2 rounded-full py-1 backdrop-blur-sm">Ação do Dia</span>
         </div>
         
         <div className="flex items-start gap-4 mb-6">
            <div className="mt-1">
              {analysis.riskLevel === 'danger' ? <AlertOctagon className="w-8 h-8 text-red-600" /> :
               analysis.riskLevel === 'warning' ? <AlertTriangle className="w-8 h-8 text-amber-600" /> :
               <CheckCircle2 className="w-8 h-8 text-emerald-600" />}
            </div>
            <div>
               <p className={`text-2xl sm:text-3xl font-black tracking-tight leading-tight ${
                 analysis.riskLevel === 'danger' ? 'text-red-900' :
                 analysis.riskLevel === 'warning' ? 'text-amber-900' :
                 'text-emerald-900'
               }`}>
                 {analysis.dailyRec}
               </p>
            </div>
         </div>

         {/* 2. EXPLICAÇÃO */}
         <div className={`p-5 rounded-2xl ${
            analysis.riskLevel === 'danger' ? 'bg-white text-red-800' :
            analysis.riskLevel === 'warning' ? 'bg-white text-amber-800' :
            'bg-white text-emerald-800'
         }`}>
           <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2 flex items-center gap-1">
             <Info className="w-3 h-3" /> Porque o algoritmo sugere isso:
           </h4>
           <p className="font-medium text-sm leading-relaxed">{analysis.explanation}</p>
         </div>
      </div>

      {/* COMPORTAMENTO & IMPACTO */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
         {/* 3. O QUE FAZER HOJE */}
         <div className="glass-card p-6 md:p-8 rounded-3xl border border-gray-100 flex flex-col justify-between">
           <div>
             <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
               <Target className="w-4 h-4 text-pink-500" /> Seu Plano Prático (Hoje)
             </h3>

             <div className="space-y-4">
               <div>
                  <h4 className="text-[10px] font-black uppercase text-gray-400 mb-3 tracking-widest border-b border-gray-100 pb-2">O Que Evitar ❌</h4>
                  <ul className="space-y-3">
                    {analysis.dontActions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600 font-medium">
                        <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5"></span> {action}
                      </li>
                    ))}
                  </ul>
               </div>
               
               <div className="pt-4">
                  <h4 className="text-[10px] font-black uppercase text-gray-400 mb-3 tracking-widest border-b border-gray-100 pb-2">O Que Priorizar ✅</h4>
                  <ul className="space-y-3">
                    {analysis.doActions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600 font-medium">
                        <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5"></span> {action}
                      </li>
                    ))}
                  </ul>
               </div>
             </div>
           </div>
         </div>

         <div className="space-y-8 flex flex-col">
           {/* 5. ALERTA DE COMPORTAMENTO */}
           <div className={`p-6 rounded-3xl border relative overflow-hidden flex-1 ${
             analysis.behaviorAlert.includes('✅') ? 'bg-emerald-50/50 border-emerald-100' : 'bg-gray-900 border-gray-800 text-white'
           }`}>
              <h3 className={`text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2 ${
                analysis.behaviorAlert.includes('✅') ? 'text-emerald-800' : 'text-gray-400'
              }`}>
                <Activity className="w-4 h-4" /> Diagnóstico Comportamental
              </h3>
              <p className={`text-lg font-medium leading-relaxed ${
                analysis.behaviorAlert.includes('✅') ? 'text-emerald-900' : 'text-gray-100'
              }`}>
                {analysis.behaviorAlert}
              </p>
           </div>

           {/* 4. IMPACTO DA DECISÃO */}
           <div className="glass-card p-6 rounded-3xl border border-gray-100">
             <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4">Caminhos da sua Decisão</h3>
             <div className="flex gap-4">
                <div className="flex-1 bg-gray-50 rounded-2xl p-4 border border-gray-100 relative overflow-hidden group hover:border-emerald-200 transition-colors">
                  <div className="absolute inset-0 bg-emerald-400/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                  <TrendingUp className="w-5 h-5 text-emerald-500 mb-2 relative z-10" />
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 relative z-10">Seguindo a IA</p>
                  <p className="text-sm font-bold text-gray-700 relative z-10 leading-tight">
                    {analysis.riskLevel === 'danger' ? 'Caixa resgatado, fôlego recuperado no fim do mês.' : 
                     analysis.riskLevel === 'warning' ? 'Riscos mitigados e patrimônio assegurado.' :
                     'Você atinge suas metas financeiras muito mais rápido.'}
                  </p>
                </div>
                <div className="flex-1 bg-gray-50 rounded-2xl p-4 border border-gray-100 relative overflow-hidden group hover:border-red-200 transition-colors">
                  <div className="absolute inset-0 bg-red-400/5 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                  <TrendingDown className="w-5 h-5 text-red-500 mb-2 relative z-10" />
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 relative z-10">Ignorando a IA</p>
                  <p className="text-sm font-bold text-gray-700 relative z-10 leading-tight">
                    {analysis.riskLevel === 'danger' ? 'Aumento rápido de dívidas e juros insustentáveis.' : 
                     analysis.riskLevel === 'warning' ? 'Você pode cruzar a linha do vermelho esta semana.' :
                     'Você gasta o limite e regride seu perfil de estabilidade.'}
                  </p>
                </div>
             </div>
           </div>
         </div>
      </div>

      {/* 6. PRIORIDADES / 8. EVOLUÇÃO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         {/* PRIORIDADES */}
         <div className="md:col-span-2 glass-card p-6 md:p-8 rounded-3xl border border-gray-100">
           <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6">Matriz de Prioridade</h3>
           
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
             <div className="p-4 rounded-xl bg-red-50/50 border border-red-100 flex flex-col justify-start">
               <h4 className="text-[10px] font-black text-red-800 uppercase tracking-widest mb-3 pb-2 border-b border-red-100/50">Urgencial 🔴</h4>
               <ul className="text-xs text-red-900 font-medium space-y-2">
                 {analysis.urgent.map((item, i) => <li key={i}>- {item}</li>)}
               </ul>
             </div>
             <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 flex flex-col justify-start">
               <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-3 pb-2 border-b border-amber-100/50">Importante 🟡</h4>
               <ul className="text-xs text-amber-900 font-medium space-y-2">
                 {analysis.important.length ? analysis.important.map((item, i) => <li key={i}>- {item}</li>) : <li>- Não há alertas importantes.</li>}
               </ul>
             </div>
             <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 flex flex-col justify-start">
               <h4 className="text-[10px] font-black text-emerald-800 uppercase tracking-widest mb-3 pb-2 border-b border-emerald-100/50">Saudável 🟢</h4>
               <ul className="text-xs text-emerald-900 font-medium space-y-2">
                 {analysis.healthy.map((item, i) => <li key={i}>- {item}</li>)}
               </ul>
             </div>
           </div>
         </div>

         {/* EVOLUÇÃO */}
         <div className="glass-card p-6 md:p-8 rounded-3xl border border-gray-100 bg-white">
           <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 border-b border-gray-100 pb-2">Status Financeiro</h3>
           
           <div className="space-y-6">
             <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Nível do Usuário</p>
               <p className="text-2xl font-black text-pink-600 flex items-center gap-2">
                 {analysis.userLevel}
               </p>
             </div>
             
             <div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Tendência Real</p>
               <div className="flex items-center gap-2">
                 <div className={`px-3 py-1 rounded-md text-xs font-black uppercase tracking-wider ${
                   analysis.trendText === 'Saudável' ? 'bg-emerald-100 text-emerald-800' :
                   analysis.trendText === 'Risco Elevado' ? 'bg-red-100 text-red-800' :
                   'bg-amber-100 text-amber-800'
                 }`}>
                   {analysis.trendText}
                 </div>
               </div>
             </div>

             <div className="pt-4 border-t border-gray-100">
               <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-relaxed">
                 A IA atualizará seu status conforme o fechamento de cada mês de comportamento.
               </p>
             </div>
           </div>
         </div>
      </div>

    </div>
  );
};
