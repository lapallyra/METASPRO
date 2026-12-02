import React, { useState, useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { 
  ArrowRight, ShieldCheck, AlertTriangle, XCircle, 
  TrendingDown, TrendingUp, Calendar, Zap, DollarSign, Wallet, Target, CreditCard, PiggyBank
} from 'lucide-react';

export const SimulatorView: React.FC = () => {
  const { profile, transactions, commitments, goals } = useFinance();
  
  const [actionType, setActionType] = useState<'' | 'spend' | 'installment' | 'save' | 'debt' | 'goal'>('');
  const [simAmount, setSimAmount] = useState<string>('');
  const [simInstallments, setSimInstallments] = useState<string>('1');

  // Compute current situation
  const currentIncome = profile.income || 0;
  const currentFixed = profile.fixedExpenses || 0;
  const currentVar = profile.variableExpenses || 0;
  const currentAvailable = currentIncome - currentFixed - currentVar;
  
  // Calculate potential savings capacity per day based on historical (simplified to available / 30)
  const savingsPerDay = currentAvailable > 0 ? currentAvailable / 30 : 0;

  // After Simulation Stats
  const simAmountVal = parseFloat(simAmount) || 0;
  const simInstallmentsVal = parseInt(simInstallments) || 1;

  const getImpact = () => {
    let newAvailable = currentAvailable;
    let impactText = '';
    let riskLevel: 'safe' | 'warning' | 'danger' = 'safe';
    let impactDays = 0;
    
    if (actionType === 'spend') {
      newAvailable -= simAmountVal;
      impactDays = savingsPerDay > 0 ? Math.ceil(simAmountVal / savingsPerDay) : 0;
    } else if (actionType === 'installment') {
      const monthlyImpact = simAmountVal / simInstallmentsVal;
      newAvailable -= monthlyImpact;
      impactDays = savingsPerDay > 0 ? Math.ceil(simAmountVal / savingsPerDay) : 0;
    } else if (actionType === 'save') {
      newAvailable -= simAmountVal; // Less available to spend now, but more saved
    } else if (actionType === 'debt') {
      newAvailable -= simAmountVal;
    } else if (actionType === 'goal') {
      newAvailable -= simAmountVal;
    }

    if (newAvailable < 0) {
      riskLevel = 'danger';
    } else if (newAvailable < currentIncome * 0.1) {
      riskLevel = 'warning';
    } else {
      riskLevel = 'safe';
    }

    return { newAvailable, riskLevel, impactDays };
  };

  const { newAvailable, riskLevel, impactDays } = getImpact();

  const isSimulating = actionType !== '' && simAmountVal > 0;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      {/* Header - Decision */}
      <h2 className="text-3xl font-black text-gray-900 tracking-tight text-center mb-2">Simulador Financeiro</h2>
      <p className="text-center text-gray-500 font-medium mb-10">O que você está pensando em fazer com seu dinheiro agora?</p>

      <div className="flex flex-wrap justify-center gap-3 mb-12">
        <button 
          onClick={() => setActionType('spend')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${actionType === 'spend' ? 'bg-pink-500 text-white shadow-lg scale-105' : 'bg-white border border-gray-200 text-gray-600 hover:border-pink-300'}`}
        >
          <CreditCard className="w-4 h-4" /> Gastar Dinheiro
        </button>
        <button 
          onClick={() => setActionType('installment')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${actionType === 'installment' ? 'bg-indigo-500 text-white shadow-lg scale-105' : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300'}`}
        >
          <Calendar className="w-4 h-4" /> Parcelar Compra
        </button>
        <button 
          onClick={() => setActionType('save')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${actionType === 'save' ? 'bg-emerald-500 text-white shadow-lg scale-105' : 'bg-white border border-gray-200 text-gray-600 hover:border-emerald-300'}`}
        >
          <PiggyBank className="w-4 h-4" /> Economizar
        </button>
        <button 
          onClick={() => setActionType('debt')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${actionType === 'debt' ? 'bg-amber-500 text-white shadow-lg scale-105' : 'bg-white border border-gray-200 text-gray-600 hover:border-amber-300'}`}
        >
          <Zap className="w-4 h-4" /> Quitar Dívida
        </button>
        <button 
          onClick={() => setActionType('goal')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${actionType === 'goal' ? 'bg-blue-500 text-white shadow-lg scale-105' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}
        >
          <Target className="w-4 h-4" /> Meta Financeira
        </button>
      </div>

      {actionType && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-12 max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Qual o valor dessa decisão?</label>
          <div className="relative mb-6">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">R$</span>
            <input 
              type="number" 
              value={simAmount}
              onChange={e => setSimAmount(e.target.value)}
              placeholder="0.00"
              className="w-full text-2xl font-black text-gray-900 bg-gray-50 border border-gray-200 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:bg-white transition-all font-mono"
            />
          </div>
          
          {actionType === 'installment' && (
             <div className="mb-4">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Em quantas parcelas?</label>
                <input 
                  type="number" 
                  value={simInstallments}
                  onChange={e => setSimInstallments(e.target.value)}
                  min="2"
                  max="48"
                  className="w-full text-lg font-bold text-gray-900 bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                />
             </div>
          )}
        </div>
      )}

      {isSimulating && (
        <div className="space-y-12 animate-in fade-in duration-700">
          {/* ANTES E DEPOIS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 relative">
            {/* Visual Arrow Transition */}
            <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-xl border border-gray-100">
              <ArrowRight className="w-8 h-8 text-gray-300" />
            </div>

            {/* ANTES */}
            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-5">
                 <Wallet className="w-32 h-32" />
               </div>
               <span className="inline-block px-3 py-1 bg-gray-200 text-gray-600 text-[10px] font-black uppercase tracking-widest rounded-full mb-6">Situação Atual (Antes)</span>
               
               <div className="space-y-6 relative z-10">
                 <div>
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Dinheiro Livre (Mês)</p>
                   <p className="text-3xl font-black text-gray-900 font-mono mt-1">R$ {currentAvailable.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                 </div>
                 <div>
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Estabilidade</p>
                   <div className="flex items-center gap-2 mt-1.5">
                     <div className={`w-3 h-3 rounded-full ${currentAvailable > currentIncome * 0.1 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : currentAvailable > 0 ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                     <span className="font-bold text-gray-700">{currentAvailable > currentIncome * 0.1 ? 'Saudável' : currentAvailable > 0 ? 'Atenção' : 'Critico'}</span>
                   </div>
                 </div>
                 <div>
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Capacidade de Economia</p>
                   <p className="font-bold text-gray-700 mt-1">Aprox. R$ {savingsPerDay.toLocaleString('pt-BR', {maximumFractionDigits: 0})} por dia</p>
                 </div>
               </div>
            </div>

            {/* DEPOIS */}
            <div className={`rounded-3xl p-8 border relative overflow-hidden ${
              riskLevel === 'danger' ? 'bg-red-50 border-red-100' : 
              riskLevel === 'warning' ? 'bg-amber-50 border-amber-100' : 
              'bg-emerald-50 border-emerald-100'
            }`}>
               <div className="absolute top-0 right-0 p-4 opacity-5">
                 {riskLevel === 'danger' ? <AlertTriangle className="w-32 h-32 text-red-900" /> : 
                  riskLevel === 'warning' ? <AlertTriangle className="w-32 h-32 text-amber-900" /> : 
                  <ShieldCheck className="w-32 h-32 text-emerald-900" />}
               </div>
               <span className={`inline-block px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full mb-6 ${
                 riskLevel === 'danger' ? 'bg-red-200 text-red-800' : 
                 riskLevel === 'warning' ? 'bg-amber-200 text-amber-800' : 
                 'bg-emerald-200 text-emerald-800'
               }`}>Impacto da Decisão (Depois)</span>
               
               <div className="space-y-6 relative z-10">
                 <div>
                   <p className={`text-xs font-bold uppercase tracking-widest ${
                     riskLevel === 'danger' ? 'text-red-400' : 
                     riskLevel === 'warning' ? 'text-amber-500' : 
                     'text-emerald-500'
                   }`}>Novo Dinheiro Livre</p>
                   <p className={`text-4xl font-black font-mono mt-1 tracking-tight ${
                     riskLevel === 'danger' ? 'text-red-600' : 
                     riskLevel === 'warning' ? 'text-amber-600' : 
                     'text-emerald-600'
                   }`}>
                     R$ {newAvailable.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                   </p>
                   {actionType === 'installment' && (
                     <p className="text-xs font-bold text-gray-500 mt-1">Mês após mês, por {simInstallmentsVal} meses.</p>
                   )}
                 </div>
                 <div>
                   <p className={`text-xs font-bold uppercase tracking-widest ${
                     riskLevel === 'danger' ? 'text-red-400' : 
                     riskLevel === 'warning' ? 'text-amber-500' : 
                     'text-emerald-500'
                   }`}>Nova Estabilidade</p>
                   <div className="flex items-center gap-2 mt-1.5">
                     <div className={`w-3 h-3 rounded-full animate-pulse ${
                       riskLevel === 'danger' ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.6)]' : 
                       riskLevel === 'warning' ? 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.6)]' : 
                       'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]'
                     }`}></div>
                     <span className={`font-black uppercase tracking-wider ${
                       riskLevel === 'danger' ? 'text-red-700' : 
                       riskLevel === 'warning' ? 'text-amber-700' : 
                       'text-emerald-700'
                     }`}>
                       {riskLevel === 'danger' ? 'ALTO RISCO' : riskLevel === 'warning' ? 'ATENÇÃO' : 'SEGURO'}
                     </span>
                   </div>
                 </div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* CUSTO INVISÍVEL */}
            <div className="bg-zinc-900 rounded-3xl p-8 relative overflow-hidden">
               <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">A Troca Invisível</h3>
               {(actionType === 'spend' || actionType === 'installment') && (
                 <div className="space-y-4">
                   <p className="text-zinc-400 font-medium">Esse valor é o mesmo que jogar fora:</p>
                   <div className="flex items-baseline gap-3">
                     <span className="text-4xl font-black text-pink-500 font-mono">{impactDays}</span>
                     <span className="text-lg font-bold text-white leading-tight">Dias inteiros<br/>suando para economizar</span>
                   </div>
                   <p className="text-sm text-zinc-500 font-medium pt-4">Você está trocando seu tempo e esforço passado por essa decisão agora. Vale a pena?</p>
                 </div>
               )}
               {(actionType === 'save' || actionType === 'goal') && (
                 <div className="space-y-4">
                   <p className="text-zinc-400 font-medium">Essa decisão injeta na sua vida:</p>
                   <div className="flex items-baseline gap-3">
                     <span className="text-4xl font-black text-emerald-400 font-mono">+{impactDays}</span>
                     <span className="text-lg font-bold text-white leading-tight">Dias a menos<br/>de trabalho obrigatório</span>
                   </div>
                   <p className="text-sm text-zinc-500 font-medium pt-4">Sua liberdade financeira no futuro acaba de ficar mais próxima.</p>
                 </div>
               )}
               {actionType === 'debt' && (
                 <div className="space-y-4">
                   <p className="text-zinc-400 font-medium">Livre do peso:</p>
                   <div className="flex items-center gap-3">
                     <span className="text-4xl font-black text-amber-400 font-mono">100%</span>
                     <span className="text-lg font-bold text-white leading-tight">Juros cortados<br/>deste valor</span>
                   </div>
                   <p className="text-sm text-zinc-500 font-medium pt-4">Quitar dívidas é o investimento que te garante retorno imediato.</p>
                 </div>
               )}
            </div>

            {/* RESUMO E BOTÕES */}
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Resumo da Decisão</h3>
                <p className="text-xl font-medium text-gray-700 leading-snug">
                  {riskLevel === 'danger' && "Essa escolha compromete muito a sua margem financeira do mês. Você pode passar aperto."}
                  {riskLevel === 'warning' && "Essa escolha reduz bastante sua folga. Se houver imprevistos, as contas vão apertar."}
                  {riskLevel === 'safe' && actionType === 'spend' && "Sua margem ainda está saudável, mas lembre-se: todo gasto afasta você um pouco das suas metas."}
                  {riskLevel === 'safe' && actionType !== 'spend' && "Excelente escolha. Você está mantendo a estabilidade ou construindo patrimônio de forma segura."}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button 
                  onClick={() => {
                    alert(`Simulação de ${actionType} finalizada (Isto é apenas um teste, os valores não foram salvos).`);
                    setSimAmount('');
                    setActionType('');
                  }}
                  className={`flex-1 py-4 px-6 rounded-2xl text-white font-black uppercase tracking-widest shadow-lg transition-colors flex justify-center items-center gap-2 ${
                    riskLevel === 'danger' ? 'bg-red-500 hover:bg-red-600' : 
                    riskLevel === 'warning' ? 'bg-amber-500 hover:bg-amber-600' : 
                    'bg-emerald-500 hover:bg-emerald-600'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5 shrink-0" /> Confirmar e Ver Impacto
                </button>
                <button 
                  onClick={() => {
                    setSimAmount('');
                    setActionType('');
                  }}
                  className="flex-1 py-4 px-6 bg-white border-2 border-emerald-500 text-emerald-600 rounded-2xl font-black uppercase tracking-widest hover:bg-emerald-50 transition-colors flex justify-center items-center gap-2"
                >
                  <XCircle className="w-5 h-5 shrink-0" /> Cancelar e Repensar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
