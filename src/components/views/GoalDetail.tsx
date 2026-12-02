import React, { useState } from 'react';
import { Goal } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import { analyzeGoal, formatCurrency } from '../../utils';
import { Settings2, ArrowLeft, RefreshCcw, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { GoalForm } from '../GoalForm';

interface GoalDetailProps {
  goal: Goal;
  onDeselect: () => void;
}

export const GoalDetail: React.FC<GoalDetailProps> = ({ goal, onDeselect }) => {
  const { profile, removeGoal, updateGoal, triggerPositiveFeedback } = useFinance();
  const [simulationOffset, setSimulationOffset] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  
  const simProfile = {
    ...profile,
    variableExpenses: profile.variableExpenses - simulationOffset
  };

  const analysis = analyzeGoal(goal, simProfile);

  const handleDelete = () => {
    if (confirm("Deseja realmente excluir esta meta? Todas as simulações vinculadas serão perdidas.")) {
      removeGoal(goal.id);
      onDeselect();
    }
  };

  const handleDepositClick = (depositId: string) => {
    if (!goal.deposits) return;
    
    const depositIndex = goal.deposits.findIndex(d => d.id === depositId);
    if (depositIndex === -1) return;
    
    const targetDeposit = goal.deposits[depositIndex];
    const isNowDeposited = !targetDeposit.deposited;

    const newDeposits = [...goal.deposits];
    newDeposits[depositIndex] = { ...targetDeposit, deposited: isNowDeposited };

    if (isNowDeposited) {
      triggerPositiveFeedback('investment', { amount: targetDeposit.value, name: goal.name });
    }

    updateGoal({ ...goal, deposits: newDeposits });
  };

  const getGradient = (percent: number) => {
    if (percent >= 100) return 'from-emerald-400 to-emerald-500';
    if (percent >= 80) return 'from-emerald-300 to-emerald-400';
    if (percent >= 60) return 'from-orange-200 to-emerald-300';
    if (percent >= 40) return 'from-pink-300 to-orange-200';
    if (percent >= 20) return 'from-pink-200 to-pink-300';
    return 'from-pink-50 to-pink-200';
  };

  const isFlexible = goal.method === 'flexible';
  const totalDeposited = goal.deposits?.filter(d => d.deposited).reduce((sum, d) => sum + d.value, 0) || 0;
  const targetVal = goal.targetAmount || 0;
  const remaining = Math.max(0, targetVal - totalDeposited);
  const progressPercent = targetVal > 0 ? (totalDeposited / targetVal) * 100 : 0;
  const gradientClass = getGradient(progressPercent);
  
  const totalDepositsCount = goal.deposits?.length || 0;
  const completedDepositsCount = goal.deposits?.filter(d => d.deposited).length || 0;

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-pink-100 flex flex-col">
      <div className="flex justify-between items-start mb-8">
        <div>
          <button 
            onClick={onDeselect}
            className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 hover:text-pink-500 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" /> Voltar ao Painel
          </button>
          <p className="text-xs font-bold text-pink-500 uppercase tracking-[0.2em] mb-1">
            {isFlexible ? 'Meta Flexível' : 'Detalhes da Meta'}
          </p>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">{goal.name}</h2>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsEditing(true)}
            className="p-2 rounded-xl border border-gray-100 text-gray-400 hover:text-pink-600 hover:bg-pink-50 hover:border-pink-200 transition-all shadow-sm"
            title="Editar Meta"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button 
            onClick={handleDelete}
            className="p-2 rounded-xl border border-gray-100 text-gray-400 hover:text-red-500 hover:bg-red-50 hover:border-red-200 transition-all shadow-sm"
            title="Excluir Meta"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isEditing && (
        <GoalForm initialGoal={goal} onClose={() => setIsEditing(false)} />
      )}

      {isFlexible ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 shrink-0">
            <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.02)]">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Meta Desejada</p>
              <p className="text-xl font-black text-gray-900 uppercase">
                {goal.originalTargetAmount ? formatCurrency(goal.originalTargetAmount) : formatCurrency(targetVal)}
              </p>
            </div>
            {goal.originalTargetAmount && goal.originalTargetAmount !== targetVal ? (
              <div className="p-5 bg-gradient-to-br from-pink-50 to-white rounded-2xl border border-pink-100 shadow-[0_4px_15px_rgb(236,72,153,0.04)]">
                <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1">Ajuste da Grade</p>
                <p className="text-xl font-black text-pink-500 uppercase">
                  +{formatCurrency(targetVal - goal.originalTargetAmount)}
                </p>
              </div>
            ) : (
               <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-[0_4px_15px_rgb(0,0,0,0.02)]">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Meta Final</p>
                <p className="text-xl font-black text-gray-900 uppercase">
                  {formatCurrency(targetVal)}
                </p>
              </div>
            )}
            <div className="p-5 bg-gradient-to-br from-emerald-50 to-white rounded-2xl border border-emerald-100 shadow-[0_4px_15px_rgb(16,185,129,0.04)]">
              <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mb-1">Já Depositado</p>
              <p className="text-xl font-black text-emerald-600 uppercase">
                {formatCurrency(totalDeposited)}
              </p>
            </div>
            <div className="p-5 bg-gradient-to-br from-pink-50 to-white rounded-2xl border border-pink-100 shadow-[0_4px_15px_rgb(236,72,153,0.04)]">
              <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest mb-1">Saldo Restante</p>
              <p className="text-xl font-black text-pink-600 uppercase">
                {formatCurrency(remaining)}
              </p>
            </div>
          </div>

          <div className="mb-8">
             <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Progresso Visual</span>
                <span className="text-xs font-bold text-gray-400">{completedDepositsCount} de {totalDepositsCount} depósitos</span>
             </div>
             <div className="w-full bg-gray-50 rounded-full h-3 overflow-hidden relative ring-1 ring-inset ring-gray-100/50">
                <div 
                  className={`h-full rounded-full bg-gradient-to-r ${gradientClass} relative overflow-hidden transition-all duration-1000 ease-out`} 
                  style={{ width: `${progressPercent}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-full -translate-x-full animate-[shimmer_2s_infinite]" />
                </div>
             </div>
          </div>

          <div className="mt-4 flex-1">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Tabela de Depósitos</h4>
            <div className="grid grid-cols-10 gap-x-1 gap-y-2 sm:gap-x-2 sm:gap-y-3">
              {goal.deposits?.map((deposit, idx) => (
                <button
                  key={deposit.id || idx}
                  onClick={() => handleDepositClick(deposit.id)}
                  title={deposit.deposited ? 'Desmarcar' : 'Depositar'}
                  className={`relative py-1.5 sm:py-2.5 px-0.5 rounded-lg flex items-center justify-center font-bold text-[10px] sm:text-xs text-center transition-all duration-300 ${
                    deposit.deposited 
                      ? 'bg-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/30 scale-[1.02] shadow-[0_4px_10px_rgb(16,185,129,0.2)]' 
                      : 'bg-white text-pink-500 border border-pink-100 hover:border-pink-200 shadow-sm hover:shadow-md hover:-translate-y-0.5'
                  }`}
                >
                  {deposit.deposited ? (
                    <div className="flex items-center gap-0.5 absolute inset-0 justify-center">
                      <span className="opacity-0 w-0 overflow-hidden">{formatCurrency(deposit.value).replace('R$', '').trim()}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={3} />
                    </div>
                  ) : (
                    formatCurrency(deposit.value).replace('R$', '').trim()
                  )}
                  {/* Invisible placeholder for grid height */ }
                  <span className={`invisible ${deposit.deposited ? 'inline-block' : 'hidden'}`}>
                    {formatCurrency(deposit.value).replace('R$', '').trim()}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 shrink-0">
            <div className="p-4 bg-white/50 rounded-xl border border-white">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Valor Necessário</p>
              <p className="text-xl font-black text-gray-900 uppercase">
                {goal.targetAmount ? formatCurrency(goal.targetAmount) : 'N/A'}
              </p>
            </div>
            <div className="p-4 bg-white/50 rounded-xl border border-white">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Prazo Final</p>
              <p className="text-xl font-black text-gray-900 uppercase">
                {goal.targetDate ? new Date(goal.targetDate).toLocaleDateString('pt-BR') : 'N/A'}
              </p>
            </div>
            <div className="p-4 bg-pink-50 rounded-xl border border-pink-100 shadow-sm">
              <p className="text-xs text-pink-500 font-bold uppercase tracking-widest mb-1">Depósito Mensal</p>
              <p className="text-xl font-black text-pink-600 uppercase">
                {goal.targetAmount ? formatCurrency(analysis.requiredMonthly) : 'R$ 0,00'}
              </p>
            </div>
          </div>

          <div className="space-y-6 flex-1">
            <div>
              <div className="flex justify-between mb-4 items-center">
                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-widest">Análise de Viabilidade</h4>
                <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest ${analysis.isViable ? 'text-pink-600 bg-pink-100' : 'text-red-600 bg-red-100'}`}>
                  {analysis.isViable ? 'Meta Viável' : 'Requer Atenção'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.messages.slice(0, 2).map((msg, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 bg-white/50 border border-white rounded-xl shadow-sm">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${i === 0 && analysis.isViable ? 'bg-pink-400' : i === 0 ? 'bg-orange-400' : 'bg-purple-400'}`}></div>
                    <p className="text-sm text-gray-600 font-medium">{msg}</p>
                  </div>
                ))}
              </div>
            </div>

            {analysis.messages.slice(2).map((msg, i) => {
              const isTip = msg.toLowerCase().includes('reduzindo');
              if (isTip) {
                const parts = msg.split(/(R\$ \d+(?:[.,]\d+)?|\d+ meses?)/i);
                return (
                  <div key={i} className="p-6 bg-gradient-to-br from-pink-400 to-purple-500 rounded-2xl text-white relative overflow-hidden shadow-[0_8px_20px_rgba(236,72,153,0.3)]">
                    <div className="relative z-10">
                      <h4 className="text-[10px] font-bold text-pink-100 uppercase tracking-widest mb-2">Dica Inteligente</h4>
                      <p className="text-lg leading-relaxed font-medium">
                        {parts.map((part, index) => 
                          part.match(/R\$ \d+|\d+ mese/) 
                            ? <span key={index} className="text-white font-black drop-shadow-sm">{part}</span> 
                            : part
                        )}
                      </p>
                    </div>
                    <div className="absolute right-[-20px] top-[-20px] opacity-20">
                      <svg className="w-40 h-40" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"/></svg>
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>

          <div className="mt-8 p-6 glass-card border border-pink-100 rounded-2xl shrink-0">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <RefreshCcw className="w-3 h-3 text-pink-400" /> Simular Cenário Otimizado
            </h4>
            <div className="flex gap-4 items-center">
              <input 
                type="range" 
                min="0" 
                max={profile.variableExpenses || 1000} 
                step="50"
                value={simulationOffset}
                onChange={(e) => setSimulationOffset(Number(e.target.value))}
                className="flex-1 accent-pink-500 h-2 bg-pink-100 rounded-lg appearance-none cursor-pointer" 
              />
              <div className="w-32 bg-white/80 px-3 py-2 border border-pink-100 rounded-lg text-center shadow-sm">
                <p className="text-[10px] text-pink-400 font-bold uppercase">Reduzir Gastos</p>
                <p className="font-black text-gray-900">{formatCurrency(simulationOffset)}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
