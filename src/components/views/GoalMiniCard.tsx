import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Goal } from '../../types';
import { formatCurrency } from '../../utils';
import { Target, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GoalMiniCardProps {
  goal: Goal;
  expanded?: boolean;
  onToggle?: () => void;
}

export const GoalMiniCard: React.FC<GoalMiniCardProps> = ({ goal, expanded, onToggle }) => {
  const { updateGoal, triggerPositiveFeedback } = useFinance();

  const isFlexible = goal.method === 'flexible';
  
  const targetVal = goal.targetAmount || 0;
  
  const totalDeposited = goal.deposits 
    ? goal.deposits.filter(d => d.deposited).reduce((sum, d) => sum + d.value, 0) 
    : 0;

  const remaining = Math.max(0, targetVal - totalDeposited);
  const progressPercent = targetVal > 0 ? Math.min(100, (totalDeposited / targetVal) * 100) : 0;

  const handleDepositClick = (e: React.MouseEvent, depositId: string) => {
    e.stopPropagation();
    if (!goal.deposits) return;
    
    const depositIndex = goal.deposits.findIndex(d => d.id === depositId);
    if (depositIndex === -1) return;
    
    const targetDeposit = goal.deposits[depositIndex];
    if (targetDeposit.deposited) {
       // Allow unchecking: "Subtrair do valor restante" logic is handled by recalculating totalDeposited
       const newDeposits = [...goal.deposits];
       newDeposits[depositIndex] = { ...targetDeposit, deposited: false };
       updateGoal({ ...goal, deposits: newDeposits });
       return;
    }

    const newDeposits = [...goal.deposits];
    newDeposits[depositIndex] = { ...targetDeposit, deposited: true };

    triggerPositiveFeedback('investment', { amount: targetDeposit.value, name: goal.name });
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

  const gradientClass = getGradient(progressPercent);

  const totalDepositsCount = goal.deposits?.length || 0;
  const completedDepositsCount = goal.deposits?.filter(d => d.deposited).length || 0;

  // Group deposits by value for symmetric rows
  const groupedDeposits = React.useMemo(() => {
    if (!goal.deposits) return [];
    const groups: Record<number, typeof goal.deposits> = {};
    goal.deposits.forEach(d => {
      if (!groups[d.value]) groups[d.value] = [];
      groups[d.value].push(d);
    });
    return Object.entries(groups)
      .sort(([valA], [valB]) => Number(valA) - Number(valB))
      .map(([value, items]) => ({ value: Number(value), items }));
  }, [goal.deposits]);

  return (
    <motion.div 
      layout
      transition={{ layout: { duration: 0.4, type: 'spring', bounce: 0.2 } }}
      className={`bg-white rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border flex flex-col overflow-hidden transition-all duration-300 ${expanded ? 'border-pink-200 shadow-[0_15px_40px_rgb(236,72,153,0.1)] ring-2 ring-pink-50' : 'border-gray-50 hover:shadow-[0_8px_30px_rgb(236,72,153,0.05)] hover:border-pink-50'}`}
    >
      <div 
        className={`p-6 cursor-pointer relative transition-colors ${expanded ? 'bg-pink-50/10' : ''}`}
        onClick={onToggle}
      >
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            {goal.imageUrl ? (
              <img src={goal.imageUrl} alt={goal.name} className="w-12 h-12 rounded-2xl object-cover shadow-inner" />
            ) : (
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner bg-gradient-to-br ${progressPercent >= 100 ? 'from-emerald-50 to-emerald-100' : 'from-pink-50 to-pink-100'}`}>
                {progressPercent >= 100 ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 drop-shadow-sm" />
                ) : (
                  <Target className="w-6 h-6 text-pink-400 drop-shadow-sm" />
                )}
              </div>
            )}
            <div>
              <h3 className="font-bold text-gray-900 tracking-tight text-lg leading-none">{goal.name}</h3>
              <p className="text-xs font-semibold text-gray-500 mt-1.5 tracking-wide">
                {progressPercent >= 100 ? (
                  <span className="text-emerald-500">Concluída!</span>
                ) : (
                  <>Restante: <span className="text-pink-500 font-bold">{formatCurrency(remaining)}</span></>
                )}
              </p>
            </div>
          </div>
          <button className="text-gray-400 hover:text-pink-500 transition-colors p-2 bg-gray-50 hover:bg-pink-50 rounded-full">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Delicate Thermometer Progress Bar */}
        <div className="relative">
          <div className="w-full bg-gray-50 rounded-full h-2.5 overflow-hidden shadow-inner relative ring-1 ring-inset ring-gray-100/50">
            <motion.div 
              className={`h-full rounded-full bg-gradient-to-r ${gradientClass} relative overflow-hidden`}
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-full -translate-x-full animate-[shimmer_2s_infinite]" />
            </motion.div>
          </div>
          <div className="mt-2 flex justify-between items-center">
            <span className="text-[11px] font-medium text-gray-400">{completedDepositsCount} de {totalDepositsCount} depósitos</span>
            <span className="text-[11px] font-bold text-pink-500">{progressPercent.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-50 bg-white"
          >
            <div className="p-8 space-y-10">
              {/* Summary Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 bg-gray-50/50 rounded-2xl border border-gray-100 text-center">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Meta Total</p>
                  <p className="text-xl font-black text-gray-900">{formatCurrency(targetVal)}</p>
                </div>
                <div className="p-5 bg-emerald-50/30 rounded-2xl border border-emerald-100/50 text-center">
                  <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1">Depositado</p>
                  <p className="text-xl font-black text-emerald-600">{formatCurrency(totalDeposited)}</p>
                </div>
                <div className="p-5 bg-pink-50/30 rounded-2xl border border-pink-100/50 text-center">
                  <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1">Restante</p>
                  <p className="text-xl font-black text-pink-500">{formatCurrency(remaining)}</p>
                </div>
              </div>

              {/* Symmetric Deposit Grid */}
              <div className="space-y-8">
                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 bg-gray-100" />
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">Tabela de Depósitos</h4>
                  <div className="h-px flex-1 bg-gray-100" />
                </div>

                <div className="space-y-6">
                  {groupedDeposits.map(group => (
                    <div key={group.value} className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-bold text-pink-300 uppercase tracking-tighter">Valores de R$ {group.value}</span>
                        <span className="text-[10px] font-medium text-gray-300">{group.items.filter(i => i.deposited).length} / {group.items.length}</span>
                      </div>
                      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                        {group.items.map((deposit) => (
                          <button
                            key={deposit.id}
                            onClick={(e) => handleDepositClick(e, deposit.id)}
                            className={`group relative py-2.5 px-0.5 rounded-xl flex items-center justify-center font-bold text-xs text-center transition-all duration-300 ${
                              deposit.deposited 
                                ? 'bg-emerald-500 text-white shadow-[0_4px_12px_rgb(16,185,129,0.25)] ring-1 ring-emerald-400/50 scale-[1.02]'
                                : 'bg-white text-pink-500 border border-pink-100/80 shadow-[0_2px_8px_rgb(0,0,0,0.02)] hover:border-pink-300 hover:shadow-[0_4px_12px_rgb(236,72,153,0.1)] hover:-translate-y-0.5'
                            }`}
                          >
                            <span className={deposit.deposited ? 'opacity-0' : 'opacity-100'}>
                              {group.value}
                            </span>
                            {deposit.deposited && (
                              <div className="absolute inset-0 flex items-center justify-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                                <span className="text-[10px]">{group.value}</span>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
