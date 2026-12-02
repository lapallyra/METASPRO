import React, { useState, useEffect } from 'react';
import { Plus, LayoutTemplate, Target } from 'lucide-react';
import { FinancialProfile, Goal } from '../types';
import { BudgetProfile } from './BudgetProfile';
import { GoalCard } from './GoalCard';
import { GoalForm } from './GoalForm';

export const Dashboard: React.FC = () => {
  const [profile, setProfile] = useState<FinancialProfile>(() => {
    const saved = localStorage.getItem('finance_profile');
    return saved ? JSON.parse(saved) : { income: 5000, fixedExpenses: 3000, variableExpenses: 1500 };
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('finance_goals');
    return saved ? JSON.parse(saved) : [];
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  useEffect(() => {
    localStorage.setItem('finance_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('finance_goals', JSON.stringify(goals));
  }, [goals]);

  const handleSaveGoal = (goal: Goal) => {
    if (editingGoal) {
      setGoals(goals.map(g => g.id === goal.id ? goal : g));
    } else {
      setGoals([...goals, goal]);
    }
    setIsFormOpen(false);
    setEditingGoal(null);
  };

  const handleDeleteGoal = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta meta?')) {
      setGoals(goals.filter(g => g.id !== id));
    }
  };

  const openEditForm = (goal: Goal) => {
    setEditingGoal(goal);
    setIsFormOpen(true);
  };

  const openNewForm = () => {
    setEditingGoal(null);
    setIsFormOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F4F6] font-sans overflow-hidden">
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
             <div className="w-4 h-4 bg-white rounded-full" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900 underline decoration-emerald-500 underline-offset-4">METAS</h1>
        </div>
        <button
          onClick={openNewForm}
          className="text-xs text-white glass-button-primary px-4 py-2 rounded-full flex items-center gap-2 font-bold shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Nova Meta</span>
        </button>
      </header>

      <main className="flex-1 overflow-auto max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <BudgetProfile profile={profile} onChange={setProfile} />

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
              Suas Metas
              <span className="ml-2 bg-gray-200 text-gray-600 text-xs py-0.5 px-2 rounded-full font-bold">
                {goals.length}
              </span>
            </h2>
          </div>
          
          {goals.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                 <Target className="w-8 h-8 text-gray-300" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-gray-900 tracking-tight">Nenhuma meta definida</h3>
                <p className="text-gray-500 max-w-sm mt-1 text-sm font-medium">Defina objetivos financeiros para acompanhar a viabilidade e o tempo necessário para alcançá-los.</p>
              </div>
              <button
                onClick={openNewForm}
                className="mt-2 text-emerald-600 font-bold hover:text-emerald-700 flex items-center gap-1 text-sm uppercase tracking-widest"
              >
                <Plus className="w-4 h-4" />
                Criar primeira meta
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map(goal => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  profile={profile}
                  onEdit={() => openEditForm(goal)}
                  onDelete={() => handleDeleteGoal(goal.id)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {isFormOpen && (
        <GoalForm
          initialGoal={editingGoal}
          onSave={handleSaveGoal}
          onClose={() => setIsFormOpen(false)}
        />
      )}
    </div>
  );
};
