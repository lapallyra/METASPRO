import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Flame, Trophy, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils';
import { GoalMilestone } from '../types';

const MILESTONE_CONFIG: Record<
  GoalMilestone,
  {
    badge: string;
    title: string;
    description: string;
    borderClass: string;
    bgGlowClass: string;
    iconBgClass: string;
    badgeClass: string;
    barClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  50: {
    badge: '50% Concluído',
    title: 'Metade do Caminho!',
    description: 'Você já alcançou 50% da sua meta. Continue nesse ritmo!',
    borderClass: 'border-pink-200',
    bgGlowClass: 'shadow-[0_14px_35px_rgba(236,72,153,0.18)]',
    iconBgClass: 'bg-gradient-to-br from-pink-500 to-purple-500',
    badgeClass: 'bg-pink-100 text-pink-700',
    barClass: 'bg-gradient-to-r from-pink-400 to-purple-500',
    Icon: Sparkles,
  },
  75: {
    badge: '75% Concluído',
    title: 'Reta Final!',
    description: 'Falta pouco! Sua meta atingiu 75% de conclusão.',
    borderClass: 'border-amber-200',
    bgGlowClass: 'shadow-[0_14px_35px_rgba(245,158,11,0.2)]',
    iconBgClass: 'bg-gradient-to-br from-amber-500 to-orange-500',
    badgeClass: 'bg-amber-100 text-amber-700',
    barClass: 'bg-gradient-to-r from-amber-400 to-orange-500',
    Icon: Flame,
  },
  100: {
    badge: '100% Concluído',
    title: 'Meta Concluída!',
    description: 'Parabéns! Você atingiu 100% do objetivo planejado!',
    borderClass: 'border-emerald-200',
    bgGlowClass: 'shadow-[0_14px_35px_rgba(16,185,129,0.22)]',
    iconBgClass: 'bg-gradient-to-br from-emerald-500 to-teal-500',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    barClass: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    Icon: Trophy,
  },
};

export const GoalMilestoneToast: React.FC = () => {
  const { goalNotifications, dismissGoalNotification } = useFinance();

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[110] flex flex-col gap-3 w-[calc(100vw-2rem)] sm:w-[380px] pointer-events-none"
    >
      <AnimatePresence>
        {goalNotifications.map((notification) => {
          const config = MILESTONE_CONFIG[notification.milestone];
          const Icon = config.Icon;

          return (
            <motion.div
              key={notification.id}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: 'spring', damping: 20, stiffness: 260 }}
              onClick={() => dismissGoalNotification(notification.id)}
              className={`pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl border ${config.borderClass} ${config.bgGlowClass} overflow-hidden cursor-pointer transition-shadow`}
            >
              <div className="p-4 flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl ${config.iconBgClass} text-white flex items-center justify-center shrink-0 shadow-md`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${config.badgeClass}`}
                    >
                      {config.badge}
                    </span>
                  </div>

                  <h4 className="text-sm font-black text-gray-900 leading-tight">
                    {config.title}
                  </h4>

                  <p className="text-xs font-bold text-gray-800 truncate mt-0.5">
                    {notification.goalName}
                  </p>

                  <p className="text-[11px] text-gray-500 mt-1 leading-snug">
                    {config.description}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold text-gray-500">
                    <span>
                      {formatCurrency(notification.currentAmount)} de{' '}
                      {formatCurrency(notification.targetAmount)}
                    </span>
                    <span className="text-gray-900 font-black">
                      {notification.progressPercent}%
                    </span>
                  </div>

                  <div className="mt-1.5 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${config.barClass} transition-all duration-500`}
                      style={{ width: `${Math.min(100, notification.progressPercent)}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Fechar notificação"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissGoalNotification(notification.id);
                  }}
                  className="text-gray-300 hover:text-gray-500 transition-colors p-1 -mr-1 -mt-1 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Auto-dismiss indicator */}
              <div className="h-1 bg-gray-100 w-full overflow-hidden">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 6, ease: 'linear' }}
                  className={`h-full ${config.barClass}`}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
