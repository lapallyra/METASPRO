import React, { useState, useEffect } from 'react';
import { Sidebar, SidebarItem } from './Sidebar';
import { OverviewView } from './views/OverviewView';
import { HistoryView } from './views/HistoryView';
import { SettingsView } from './views/SettingsView';
import { Plus, TrendingUp, TrendingDown, Clock, Target, Trophy, Sparkles } from 'lucide-react';
import { TransactionForm } from './TransactionForm';
import { CommitmentForm } from './CommitmentForm';
import { GoalForm } from './GoalForm';
import { GoalMilestoneToast } from './GoalMilestoneToast';
import { cn } from '../utils';

import { TransactionsTabsView } from './views/TransactionsTabsView';
import { PlanningTabsView } from './views/PlanningTabsView';
import { AlertsView } from './views/AlertsView';
import { DashboardView } from './views/DashboardView';
import { CalendarView } from './views/CalendarView';
import { ReportsView } from './views/ReportsView';
import { AchievementsView } from './views/AchievementsView';
import { AdminView } from './views/AdminView';
import { useFinance } from '../context/FinanceContext';
import { motion, AnimatePresence } from 'motion/react';
import { isCEO } from '../config';

const playChimeSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    
    // Play dual tone (chime)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.frequency.exponentialRampToValueAtTime(880.00, now + 0.12); // A5
    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    
    osc1.start(now);
    osc1.stop(now + 0.45);
  } catch (e) {
    console.log("Audio play bypassed due to browser policy or sandbox limits:", e);
  }
};

export const MainLayout: React.FC = () => {
  const { 
    recentUnlocks, 
    dismissUnlockNotification,
    activeFeedback,
    dismissFeedback,
    user,
    userProfile
  } = useFinance();
  const [activeTab, setActiveTab] = useState<SidebarItem>('dashboard');
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [openModal, setOpenModal] = useState<'ganho' | 'gasto' | 'compromisso' | 'meta' | null>(null);

  // Synchronize URL path list with active tab for '/admin'
  useEffect(() => {
    const checkPath = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const isAdminPath = path === '/admin' || path === '/admin/' || hash === '#/admin' || hash === '#admin';
      
      if (isAdminPath) {
        const email = (user?.email || userProfile?.email || '').toLowerCase();
        
        if (isCEO(email)) {
          setActiveTab('admin');
        } else {
          // Reset pathname if unauthorized to avoid showing wrong URL
          window.history.pushState({}, '', '/');
          setActiveTab('dashboard');
        }
      }
    };

    checkPath();
    
    // Support browser back/forward buttons
    window.addEventListener('popstate', checkPath);
    return () => window.removeEventListener('popstate', checkPath);
  }, [user, userProfile]);

  useEffect(() => {
    if (activeTab === 'admin') {
      if (window.location.pathname !== '/admin') {
        window.history.pushState({}, '', '/admin');
      }
    } else {
      if (window.location.pathname === '/admin') {
        window.history.pushState({}, '', '/');
      }
    }
  }, [activeTab]);

  // Play audio whenever a new achievement enters the recentUnlocks queue
  useEffect(() => {
    if (recentUnlocks.length > 0) {
      playChimeSound();
    }
  }, [recentUnlocks.length]);

  // Listen for remote tab-changing events
  useEffect(() => {
    const handleTabChange = (e: Event) => {
      const targetTab = (e as CustomEvent).detail as SidebarItem;
      if (targetTab) {
        setActiveTab(targetTab);
      }
    };
    window.addEventListener('changeTab', handleTabChange);
    return () => window.removeEventListener('changeTab', handleTabChange);
  }, []);

  // Helper to render the current screen
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'calendario':
        return <CalendarView />;
      case 'movimentacoes':
        return <TransactionsTabsView />;
      case 'planejamento':
        return <PlanningTabsView />;
      case 'conquistas':
        return <AchievementsView />;
      case 'relatorios':
        return <ReportsView />;
      case 'alertas':
        return <AlertsView />;
      case 'admin':
        return <AdminView />;
      case 'configuracoes':
        return <SettingsView />;
      default:
        return (
          <div className="flex items-center justify-center h-[50vh] text-gray-400">
            <p>Em breve: {activeTab}</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-pink-50 via-purple-50 to-rose-50 font-sans overflow-hidden">
      <Sidebar 
        activeItem={activeTab} 
        setActiveItem={setActiveTab} 
        isExpanded={isSidebarExpanded} 
        setIsExpanded={setIsSidebarExpanded} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area - SINGLE SCROLL */}
      <main className="flex-1 overflow-y-auto relative md:pt-0 pt-16">
        <div className="min-h-full pb-32">
          {renderContent()}
        </div>

        {/* Footer */}
        <footer className="py-6 px-8 border-t border-pink-100/50 bg-transparent flex justify-between items-center text-[11px] text-pink-400 uppercase tracking-widest font-bold mt-auto">
          <p>© 2026 METAS PRO</p>
          <p>SISTEMA OTIMIZADO</p>
        </footer>
      </main>

      {/* FAB */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3">
        {fabOpen && (
          <div className="flex flex-col gap-2 items-end mb-2">
             <button onClick={() => { setOpenModal('ganho'); setFabOpen(false); }} className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-pink-50/80 text-pink-600 font-bold text-sm tracking-wide transition-colors">
               Ganho <TrendingUp className="w-4 h-4" />
             </button>
             <button onClick={() => { setOpenModal('gasto'); setFabOpen(false); }} className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-orange-50/80 text-orange-600 font-bold text-sm tracking-wide transition-colors">
               Gasto <TrendingDown className="w-4 h-4" />
             </button>
             <button onClick={() => { setOpenModal('compromisso'); setFabOpen(false); }} className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-blue-50/80 text-blue-600 font-bold text-sm tracking-wide transition-colors">
               Compromisso <Clock className="w-4 h-4" />
             </button>
             <button onClick={() => { setOpenModal('meta'); setFabOpen(false); }} className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-purple-50/80 text-purple-600 font-bold text-sm tracking-wide transition-colors">
               Meta <Target className="w-4 h-4" />
             </button>
          </div>
        )}
        <button 
          onClick={() => setFabOpen(!fabOpen)}
          className="w-14 h-14 glass-button-primary rounded-full shadow-[0_8px_20px_rgba(236,72,153,0.4)] flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        >
          <Plus className={cn("w-6 h-6 transition-transform duration-300", fabOpen && "rotate-45")} />
        </button>
      </div>

      {openModal === 'ganho' && <TransactionForm onClose={() => setOpenModal(null)} initialType="income" />}
      {openModal === 'gasto' && <TransactionForm onClose={() => setOpenModal(null)} initialType="expense" />}
      {openModal === 'compromisso' && <CommitmentForm onClose={() => setOpenModal(null)} />}
      {openModal === 'meta' && <GoalForm onClose={() => setOpenModal(null)} />}

      {/* Dynamic Popups for Achievements Unlocked! */}
      <AnimatePresence>
        {recentUnlocks.length > 0 && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-pink-950/40 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: -30 }}
              className="w-full max-w-md bg-white rounded-3xl p-6 border-2 border-yellow-300 shadow-[0_20px_50px_rgba(236,72,153,0.3)] text-center relative overflow-hidden"
            >
              {/* Confetti decoration */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
                <div className="absolute top-4 left-1/4 w-3 h-3 bg-pink-400 rounded-full animate-bounce" />
                <div className="absolute top-12 right-1/4 w-2.5 h-2.5 bg-yellow-400 rounded-lg animate-pulse" />
                <div className="absolute bottom-16 left-12 w-3.5 h-3.5 bg-cyan-400 rotate-45 rounded-sm" />
                <div className="absolute bottom-12 right-16 w-2 h-2 bg-purple-400 rounded-full" />
              </div>

              {/* Holographic Glowing Trophy Area */}
              <div className="flex flex-col items-center mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-yellow-400 via-amber-400 to-orange-500 flex items-center justify-center shadow-xl border-4 border-yellow-200">
                  <Trophy className="w-10 h-10 text-white animate-bounce" />
                </div>
                <span className="text-[10px] uppercase font-black tracking-widest text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full mt-4">
                  Conquista Desbloqueada!
                </span>
              </div>

              {/* Achievement description */}
              <h3 className="text-xl font-black text-gray-900 tracking-tight mb-2">
                {recentUnlocks[0].name}
              </h3>
              <p className="text-sm text-gray-500 mb-5 leading-relaxed">
                {recentUnlocks[0].description}
              </p>

              {/* Reward values badge */}
              <div className="bg-pink-50 rounded-2xl p-3.5 border border-pink-100 flex items-center justify-center gap-2 mb-6">
                <Sparkles className="w-4 h-4 text-pink-500" />
                <span className="text-sm font-black text-pink-600 font-mono">
                  +{recentUnlocks[0].xpReward} XP de Bônus ({recentUnlocks[0].level})
                </span>
              </div>

              {/* Action button */}
              <button
                onClick={() => dismissUnlockNotification(recentUnlocks[0].id)}
                className="w-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 text-white font-black py-3 px-6 rounded-2xl shadow-lg shadow-pink-500/25 hover:bg-opacity-95 transform hover:-translate-y-0.5 transition-all text-sm tracking-widest uppercase"
              >
                Incrível, Continuar!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic Positive Event Feedback Toast */}
      <AnimatePresence>
        {activeFeedback && (
          <motion.div
            key={activeFeedback.id}
            initial={{ opacity: 0, x: -50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 15 }}
            className="fixed bottom-8 left-8 z-[99] w-[340px] bg-white/95 backdrop-blur-md rounded-2xl border border-emerald-100 shadow-[0_12px_30px_rgba(16,185,129,0.15)] overflow-hidden flex flex-col cursor-pointer hover:shadow-[0_16px_35px_rgba(16,185,129,0.22)] transition-all"
            onClick={dismissFeedback}
          >
            <div className="p-4 flex items-start gap-4">
              {/* Event Graphic badge */}
              <div className={`p-3 rounded-xl text-white font-bold text-xl flex items-center justify-center shadow-md animate-pulse ${
                activeFeedback.type === 'salary' ? 'bg-purple-500' :
                activeFeedback.type === 'deposit' ? 'bg-indigo-500' :
                activeFeedback.type === 'investment' ? 'bg-amber-500' :
                activeFeedback.type === 'goal_completed' ? 'bg-gradient-to-tr from-pink-500 to-yellow-500' :
                'bg-emerald-500'
              }`}>
                {activeFeedback.type === 'salary' && '💼'}
                {activeFeedback.type === 'deposit' && '🏛️'}
                {activeFeedback.type === 'investment' && '📈'}
                {activeFeedback.type === 'goal_completed' && '🎯'}
                {activeFeedback.type === 'received' && '💵'}
                {activeFeedback.type === 'income' && '💰'}
              </div>

              {/* Informative description */}
              <div className="flex-1">
                <span className="text-[10px] uppercase font-black tracking-widest text-emerald-600 block mb-0.5">
                  {activeFeedback.type === 'goal_completed' ? 'CONQUISTA METAS PRO' : 'UP FINANCEIRO!'}
                </span>
                <h4 className="text-sm font-black text-gray-900 leading-tight">
                  {activeFeedback.type === 'salary' && 'Salário Registrado!'}
                  {activeFeedback.type === 'deposit' && 'Depósito Realizado!'}
                  {activeFeedback.type === 'investment' && 'Aporte em Meta Realizado!'}
                  {activeFeedback.type === 'goal_completed' && 'Meta Atingida!'}
                  {activeFeedback.type === 'received' && 'Dinheiro Recebido!'}
                  {activeFeedback.type === 'income' && 'Receita Adicionada!'}
                </h4>
                {activeFeedback.name && (
                  <p className="text-xs text-gray-400 font-bold tracking-tight truncate max-w-[200px] mt-1">
                    {activeFeedback.name}
                  </p>
                )}
                {activeFeedback.amount !== undefined && (
                  <p className="text-sm text-emerald-600 font-black font-mono mt-1 leading-none">
                    +R$ {activeFeedback.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                )}
              </div>

              {/* Minimal close x */}
              <button 
                onClick={(e) => { e.stopPropagation(); dismissFeedback(); }} 
                className="text-gray-300 hover:text-gray-500 transition-colors p-1"
              >
                ✕
              </button>
            </div>

            {/* Glowing progress slider at bottom indicating auto-dismiss */}
            <div className="h-1 bg-emerald-100/50 w-full overflow-hidden">
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 4, ease: 'linear' }}
                className={`h-full ${
                  activeFeedback.type === 'salary' ? 'bg-purple-500' :
                  activeFeedback.type === 'deposit' ? 'bg-indigo-500' :
                  activeFeedback.type === 'investment' ? 'bg-amber-500' :
                  activeFeedback.type === 'goal_completed' ? 'bg-gradient-to-r from-pink-500 to-yellow-500' :
                  'bg-emerald-500'
                }`}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Goal Milestone Notifications (50%, 75%, 100%) */}
      <GoalMilestoneToast />
    </div>
  );
};
