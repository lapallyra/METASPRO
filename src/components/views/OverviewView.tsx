import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Goal } from '../../types';
import { Target } from 'lucide-react';
import { GoalDetail } from './GoalDetail';
import { OverviewSummary } from './OverviewSummary';

export const OverviewView: React.FC = () => {
  const { goals } = useFinance();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(goals[0]?.id || null);
  const selectedGoal = goals.find(g => g.id === selectedGoalId) || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-8 max-w-[1600px] mx-auto">
      {/* Main Detail Area */}
      <div className="lg:col-span-8 flex flex-col gap-6 order-2 lg:order-1">
        {!selectedGoal ? (
          <OverviewSummary />
        ) : (
          <GoalDetail goal={selectedGoal} onDeselect={() => setSelectedGoalId(null)} />
        )}
      </div>

      {/* Sidebar: Goal List */}
      <div className="lg:col-span-4 flex flex-col gap-4 order-1 lg:order-2">
        <div className="flex items-center justify-between shrink-0">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Metas em Destaque</h2>
        </div>
        
        <div className="flex flex-col gap-3 pb-4">
          {goals.length === 0 ? (
            <div className="glass-card p-8 rounded-xl shadow-sm border border-pink-100 flex flex-col items-center">
              <Target className="w-8 h-8 text-pink-300 mb-2" />
              <p className="text-sm text-pink-500 font-medium">Nenhuma meta ainda.</p>
              <p className="mt-2 text-xs font-medium text-pink-400 text-center">Use o botão flutuante para criar novos registros.</p>
            </div>
          ) : (
            goals.map(goal => (
              <button
                key={goal.id}
                onClick={() => setSelectedGoalId(goal.id)}
                className={`text-left glass-card p-4 rounded-xl border-l-4 transition-all ${selectedGoalId === goal.id ? 'border-l-pink-500 shadow-[0_4px_15px_rgba(236,72,153,0.15)] ring-1 ring-pink-200' : 'border-l-pink-200 shadow-sm hover:border-l-pink-400'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900 truncate pr-2">{goal.name}</h3>
                  <span className={`text-[10px] px-2 py-0.5 font-bold rounded-full shrink-0 ${goal.priority === 'high' ? 'bg-red-100 text-red-600' : goal.priority === 'medium' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'}`}>
                    {goal.priority.toUpperCase()}
                  </span>
                </div>
                {goal.targetAmount && (
                    <p className="text-xs text-pink-500 font-medium mb-1">
                      Alvo: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.targetAmount)}
                    </p>
                )}
                <div className="flex justify-between text-xs text-pink-400 font-medium mt-2">
                  <span>Prazo: {new Date(goal.targetDate).toLocaleDateString('pt-BR')}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
