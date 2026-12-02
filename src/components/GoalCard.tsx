import React from 'react';
import { Calendar, Target, AlertCircle, TrendingUp, CheckCircle2, Clock } from 'lucide-react';
import { FinancialProfile, Goal } from '../types';
import { analyzeGoal, formatCurrency } from '../utils';

interface GoalCardProps {
  goal: Goal;
  profile: FinancialProfile;
  onEdit: () => void;
  onDelete: () => void;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, profile, onEdit, onDelete }) => {
  const analysis = analyzeGoal(goal, profile);
  const isAvailable = (profile.income - profile.fixedExpenses - profile.variableExpenses) > 0;

  const priorityBorderColors = {
    low: 'border-orange-400',
    medium: 'border-blue-400',
    high: 'border-emerald-500'
  };

  const priorityColors = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-gray-100 text-gray-600',
    high: 'bg-red-100 text-red-600'
  };

  const priorityLabels = {
    low: 'BAIXA',
    medium: 'MÉDIA',
    high: 'ALTA'
  };

  return (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 flex flex-col h-full ${priorityBorderColors[goal.priority]}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-black text-gray-900 mb-1 tracking-tight">{goal.name}</h3>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold ${priorityColors[goal.priority]}`}>
            PRIORIDADE {priorityLabels[goal.priority]}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="text-xs font-bold text-gray-400 hover:text-emerald-600 transition-colors uppercase tracking-widest">Editar</button>
          <span className="text-gray-200">|</span>
          <button onClick={onDelete} className="text-xs font-bold text-gray-400 hover:text-red-600 transition-colors uppercase tracking-widest">Excluir</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {goal.targetAmount ? (
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs font-bold uppercase tracking-widest mb-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>Valor Alvo</span>
            </div>
            <p className="font-black text-gray-900 uppercase">{formatCurrency(goal.targetAmount)}</p>
          </div>
        ) : (
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <div className="flex items-center gap-1.5 text-gray-400 text-xs font-bold uppercase tracking-widest mb-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>Valor Alvo</span>
            </div>
            <p className="font-black text-gray-900 uppercase">HÁBITO</p>
          </div>
        )}

        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div className="flex items-center gap-1.5 text-gray-400 text-xs font-bold uppercase tracking-widest mb-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Prazo</span>
          </div>
          <p className="font-black text-gray-900 uppercase">
            {goal.targetDate ? new Date(goal.targetDate).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }) : 'FLEXÍVEL'}
          </p>
        </div>
      </div>

      <div className="flex-1 mt-auto">
        <div className="flex items-center gap-2 mb-4">
          <h4 className="font-bold text-gray-900 uppercase tracking-tight text-sm">Viabilidade</h4>
          {analysis.isViable ? (
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-widest">Viável</span>
          ) : (
             goal.targetAmount && !isAvailable ? (
                <span className="text-[10px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full uppercase tracking-widest">Alerta</span>
             ) : (
                <span className="text-[10px] font-bold text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full uppercase tracking-widest">Atenção</span>
             )
          )}
        </div>
        
        {goal.targetAmount && (
           <div className="mb-4 bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center justify-between">
              <span className="text-xs text-emerald-600 font-bold uppercase tracking-widest">Mensal</span>
              <span className="text-sm font-black text-emerald-700 uppercase">{formatCurrency(analysis.requiredMonthly)}</span>
           </div>
        )}

        <ul className="space-y-3">
          {analysis.messages.map((msg, idx) => {
            const isTip = msg.toLowerCase().includes('reduzindo');
            if (isTip) {
              return (
                <li key={idx} className="bg-slate-900 p-4 rounded-xl text-white relative overflow-hidden">
                  <div className="relative z-10">
                    <h4 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1.5">Dica para Antecipação</h4>
                    <p className="text-sm font-medium leading-relaxed">{msg}</p>
                  </div>
                </li>
              );
            }
            return (
              <li key={idx} className="text-xs text-gray-600 flex items-start gap-3 p-3 border border-gray-100 rounded-xl font-medium">
                <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1" />
                <span className="leading-relaxed">{msg}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
