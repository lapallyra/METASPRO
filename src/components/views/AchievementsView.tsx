import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Achievement, UserAchievement } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';

// Custom component to dynamically render Lucide icons in client bundle
export const AchievementIcon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore
  const IconComponent = Icons[name] || Icons.Trophy;
  return <IconComponent className={className} />;
};

export const AchievementsView: React.FC = () => {
  const { achievements, userAchievements, xp, level, levelTitle } = useFinance();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  // Helpers for category filters
  const categories = [
    'Todas',
    'Primeiros Passos',
    'Constância',
    'Controle Financeiro',
    'Metas',
    'Reorganização Financeira',
    'Família'
  ];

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

  // Calculate global statistics
  const totalAvailableCount = decoratedAchievements.length;
  const totalUnlockedCount = decoratedAchievements.filter(a => a.isUnlocked).count || decoratedAchievements.filter(a => a.isUnlocked).length;
  const overallProgressPercentage = Math.round((totalUnlockedCount / Math.max(1, totalAvailableCount)) * 100);

  // Level progress tracking
  // Let's assume each level takes 500 XP. So progress within current level is:
  const xpInCurrentLevel = xp % 500;
  const xpRequiredForNextLevel = 500;
  const levelProgressPercentage = Math.round((xpInCurrentLevel / xpRequiredForNextLevel) * 100);

  // Filtered achievements lists
  const filteredAchievements = decoratedAchievements.filter(ach => {
    // Hidden constraints: Secret accomplishments only show up AFTER being unlocked
    if (ach.isSecret && !ach.isUnlocked) {
      return false;
    }
    if (selectedCategory === 'Todas') return true;
    return ach.category === selectedCategory;
  });

  // Closest upcoming/next achievement recommendation
  const nextUp = decoratedAchievements
    .filter(a => !a.isUnlocked && !a.isSecret)
    .map(a => {
      const pct = Math.min(100, Math.round((a.progress / (a.criteriaValue || 1)) * 100));
      return { ...a, percent: pct };
    })
    .sort((a, b) => b.percent - a.percent)[0];

  // Unlocked history timeline entries
  const unlockedHistory = decoratedAchievements
    .filter(a => a.isUnlocked)
    .sort((a, b) => {
      const dateA = a.unlockedAt ? new Date(a.unlockedAt).getTime() : 0;
      const dateB = b.unlockedAt ? new Date(b.unlockedAt).getTime() : 0;
      return dateB - dateA;
    });

  // Dynamic style mappers based on tier level
  const getTierColors = (tier: 'Bronze' | 'Prata' | 'Ouro' | 'Diamante', active: boolean) => {
    if (!active) {
      return {
        cardBorder: 'border-slate-100/60 bg-white/40',
        badge: 'bg-slate-100 text-slate-400',
        glow: 'from-slate-100 to-slate-200 text-slate-300'
      };
    }
    switch (tier) {
      case 'Bronze':
        return {
          cardBorder: 'border-amber-200 bg-white/85 shadow-[0_4px_20px_rgba(217,119,6,0.05)] hover:border-amber-300',
          badge: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
          glow: 'from-amber-400 via-amber-500 to-orange-600 text-amber-550',
          bar: 'bg-gradient-to-r from-amber-400 to-orange-500'
        };
      case 'Prata':
        return {
          cardBorder: 'border-slate-300 bg-white/85 shadow-[0_4px_20px_rgba(100,116,139,0.05)] hover:border-slate-450',
          badge: 'bg-gradient-to-r from-slate-400 to-slate-650 text-white',
          glow: 'from-slate-350 via-slate-550 to-slate-700 text-slate-500',
          bar: 'bg-gradient-to-r from-slate-400 to-slate-600'
        };
      case 'Ouro':
        return {
          cardBorder: 'border-yellow-200 bg-white/85 shadow-[0_4px_25px_rgba(245,158,11,0.08)] hover:border-yellow-400',
          badge: 'bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 text-white shadow-md',
          glow: 'from-yellow-450 via-amber-500 to-orange-500 text-yellow-600',
          bar: 'bg-gradient-to-r from-yellow-400 to-amber-500'
        };
      case 'Diamante':
        return {
          cardBorder: 'border-cyan-300 bg-white/90 shadow-[0_4px_30px_rgba(6,182,212,0.1)] hover:border-cyan-500 ring-1 ring-cyan-100/30',
          badge: 'bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 text-white shadow-md animate-pulse',
          glow: 'from-cyan-400 via-blue-500 to-purple-600 text-cyan-600',
          bar: 'bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500'
        };
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8" id="gamification-main">
      {/* Header Overview Card */}
      <div className="flex flex-col md:flex-row gap-6 items-stretch w-full" id="stats-header-row">
        {/* Level and Global Card */}
        <div className="flex-1 glass-card p-6 rounded-3xl border border-pink-100/80 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden bg-white/40">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-pink-100/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-purple-100/30 rounded-full blur-3xl pointer-events-none" />

          {/* Left: Level Emblem */}
          <div className="flex items-center gap-5 relative z-10">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-400 via-fuchsia-500 to-purple-500 flex items-center justify-center shadow-lg border border-pink-300/30 shrink-0 transform hover:rotate-6 transition-transform duration-300">
              <Icons.Trophy className="w-10 h-10 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] bg-pink-100/80 text-pink-700 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                Status Gamificado
              </span>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight mt-1">
                {levelTitle.split(' (')[0]}
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Nível {level} • Acumulou <span className="font-bold text-pink-600 font-mono">{xp} XP</span> no total
              </p>
            </div>
          </div>

          {/* Right: XP progress */}
          <div className="w-full md:w-64 flex flex-col justify-center relative z-10">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-xs uppercase font-bold tracking-wider text-gray-400">Progresso do Nível</span>
              <span className="text-xs font-bold text-gray-800 font-mono">
                {xpInCurrentLevel} / {xpRequiredForNextLevel} XP
              </span>
            </div>
            <div className="w-full bg-pink-100/55 h-3 rounded-full overflow-hidden p-[2px] border border-pink-100">
              <div 
                className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${levelProgressPercentage}%` }}
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5 text-right font-medium">
              Falta {xpRequiredForNextLevel - xpInCurrentLevel} XP para o próximo nível
            </p>
          </div>
        </div>

        {/* Unlocked Progress Numbers Wheel */}
        <div className="w-full md:w-80 glass-card p-6 rounded-3xl border border-pink-100/80 flex flex-col justify-between items-center text-center bg-white/40">
          <div className="relative flex items-center justify-center w-24 h-24 mb-2">
            {/* Round Progress background */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="40"
                className="stroke-pink-100/50"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                className="stroke-pink-500"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - overallProgressPercentage / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-xl font-black text-gray-900 font-mono">{overallProgressPercentage}%</span>
              <span className="text-[9px] uppercase tracking-widest text-pink-500 font-bold">Progresso</span>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-black text-gray-800 tracking-tight">Conquistas Desbloqueadas</h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">
              Você completou <span className="font-bold text-pink-600 font-mono">{totalUnlockedCount}</span> das {totalAvailableCount} de conquistas disponíveis.
            </p>
          </div>
        </div>
      </div>

      {/* Next Closer Achievement suggestion */}
      {nextUp && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-pink-50/25 to-purple-500/10 border border-amber-200/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden" id="suggestion-alert-banner">
          <div className="absolute top-0 left-0 w-2 h-full bg-amber-400" />
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-150 flex items-center justify-center text-amber-600 shadow-sm shrink-0">
              <AchievementIcon name={nextUp.icon} className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] uppercase font-bold tracking-widest text-amber-600 px-1.5 py-0.5 rounded bg-amber-100">Próxima Conquista</span>
                <span className="text-xs text-amber-700 font-bold font-mono">{nextUp.percent}%</span>
              </div>
              <h4 className="text-sm font-black text-gray-900 tracking-tight mt-1">{nextUp.name}</h4>
              <p className="text-xs text-gray-500">{nextUp.description}</p>
            </div>
          </div>
          <div className="w-full md:w-48">
            <div className="w-full bg-amber-100/60 h-2 rounded-full overflow-hidden p-[1px]">
              <div 
                className="bg-amber-500 h-full rounded-full"
                style={{ width: `${nextUp.percent}%` }}
              />
            </div>
            <p className="text-[9px] text-amber-600 font-bold text-right mt-1 font-medium select-none">
              Quase lá! Complete {nextUp.criteriaValue} para desbloquear
            </p>
          </div>
        </div>
      )}

      {/* Categories Toolbar Filter */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-pink-100/50" id="cats-toolbar border">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all duration-200 ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md shadow-pink-500/15 scale-102'
                : 'text-gray-500 bg-white/70 hover:bg-pink-50/50 hover:text-pink-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Decorated Achievements Card Components */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" id="achievements-bento-grid">
        <AnimatePresence mode="popLayout">
          {filteredAchievements.map((ach) => {
            const styles = getTierColors(ach.level, ach.isUnlocked);
            const rawPct = (ach.progress / (ach.criteriaValue || 1)) * 100;
            const progressPct = Math.min(100, Math.round(rawPct));

            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                key={ach.id}
                className={`p-5 rounded-3xl border relative flex flex-col justify-between transition-all duration-300 ${styles.cardBorder} group`}
              >
                <div>
                  {/* Badge & Secret tags row */}
                  <div className="flex justify-between items-center mb-4">
                    <span className={`text-[9px] uppercase font-black tracking-widest px-2 py-0.5 rounded-full shadow-sm font-sans ${styles.badge}`}>
                      {ach.level}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono font-bold flex items-center gap-1">
                      <Icons.Sparkles className="w-3.5 h-3.5 text-pink-500" />
                      +{ach.xpReward} XP
                    </span>
                  </div>

                  {/* Icon & Title Row */}
                  <div className="flex items-start gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border border-slate-100/50 shadow-inner group-hover:scale-105 duration-200 bg-slate-50 transition-colors ${
                      ach.isUnlocked ? 'bg-gradient-to-br ' + styles.glow + ' text-white' : 'text-slate-300 bg-slate-50'
                    }`}>
                      {ach.isUnlocked ? (
                        <AchievementIcon name={ach.icon} className="w-5.5 h-5.5 text-amber-500" />
                      ) : (
                        <Icons.Lock className="w-5 h-5 text-gray-300" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-black text-gray-900 tracking-tight leading-snug flex items-center gap-1.5">
                        {ach.name}
                        {ach.isSecret && (
                          <span title="Conquista Secreta" className="text-purple-500 animate-pulse text-xs">✨</span>
                        )}
                      </h4>
                      <p className="text-xs text-gray-500 leading-normal mt-1 pr-1 truncate-2-lines">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress bar and unlocked_at footer */}
                <div className="mt-5 pt-4 border-t border-slate-100/50">
                  {ach.isUnlocked ? (
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-medium">
                      <span className="flex items-center gap-1 text-emerald-600 font-bold">
                        <Icons.CheckCircle className="w-3.5 h-3.5 text-emerald-500 inline" /> Completou
                      </span>
                      {ach.unlockedAt && (
                        <span>
                          {new Date(ach.unlockedAt).toLocaleDateString('pt-BR', {
                            day: 'numeric',
                            month: 'short',
                            year: '2-digit'
                          })}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>Progresso</span>
                        <span className="font-mono">
                          {ach.progress} / {ach.criteriaValue} ({progressPct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-pink-400 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredAchievements.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-400 flex flex-col items-center justify-center gap-2">
            <Icons.Search className="w-10 h-10 text-gray-300" />
            <p className="text-sm font-bold">Nenhuma conquista elegível cadastrada nesta visualização.</p>
            <p className="text-xs text-gray-400">Continue usando o sistema para desbloquear novas medalhas secretas!</p>
          </div>
        )}
      </div>

      {/* Unlock Historical Logs Timeline */}
      {unlockedHistory.length > 0 && (
        <div className="glass-card p-6 rounded-3xl border border-pink-100/90 bg-white/40 shadow-sm" id="achievement-unlocked-timeline">
          <h3 className="text-sm font-black text-gray-850 uppercase tracking-widest mb-5 flex items-center gap-2">
            <Icons.History className="w-4.5 h-4.5 text-pink-500" />
            Histórico Recente de Desbloqueios
          </h3>
          <div className="relative border-l border-slate-150 pl-6 space-y-6">
            {unlockedHistory.slice(0, 10).map((ach) => (
              <div key={ach.id} className="relative group">
                {/* Timeline node marker */}
                <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full border-2 border-pink-500 bg-white group-hover:bg-pink-600 transition-colors shrink-0" />
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h5 className="text-xs font-black text-gray-900 tracking-tight flex items-center gap-1.5">
                      {ach.name}
                      <span className="text-[9px] px-2 py-0.1 select-none font-bold align-middle bg-slate-100 text-slate-500 rounded border border-slate-200">
                        {ach.level}
                      </span>
                    </h5>
                    <p className="text-xs text-gray-500 mt-0.5">{ach.description}</p>
                  </div>
                  <div className="text-right text-[10px] text-gray-400 shrink-0 font-medium">
                    {ach.unlockedAt && (
                      <p>
                        {new Date(ach.unlockedAt).toLocaleDateString('pt-BR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })} àqueles {new Date(ach.unlockedAt).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    )}
                    <span className="text-pink-500 font-bold block mt-0.5 font-mono">+{ach.xpReward} XP</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
