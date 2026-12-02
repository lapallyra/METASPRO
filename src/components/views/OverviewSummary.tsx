import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils';
import { TrendingUp, TrendingDown, PiggyBank, Calendar, Target } from 'lucide-react';
import { GoalMiniCard } from './GoalMiniCard';

export const OverviewSummary: React.FC = () => {
  const { profile, transactions, commitments, goals } = useFinance();

  const balance = profile.income - (profile.fixedExpenses + profile.variableExpenses);
  const healthScore = profile.income > 0 ? (balance / profile.income) * 100 : 0;
  
  let healthMessage = "Sem dados";
  let healthColor = "text-gray-500 bg-gray-100";
  if (healthScore > 20) {
    healthMessage = "Excelente";
    healthColor = "text-pink-600 bg-pink-100";
  } else if (healthScore > 0) {
    healthMessage = "Equilibrada";
    healthColor = "text-purple-600 bg-purple-100";
  } else if (profile.income > 0) {
    healthMessage = "Em Risco";
    healthColor = "text-red-600 bg-red-100";
  }

  // Next 3 commitments
  const upcomingCommitments = commitments
    .filter(c => c.installmentsPaid < c.installments)
    .sort((a, b) => parseInt(a.dueDate) - parseInt(b.dueDate)) // Simplified sort by day of month if dueDate is day, else full date
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-6 rounded-2xl shadow-sm border border-pink-100">
          <div className="flex items-center gap-2 text-pink-400 mb-2">
            <TrendingUp className="w-4 h-4 text-pink-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Ganhos do Mês</span>
          </div>
          <p className="text-2xl font-black text-gray-900 uppercase">{formatCurrency(profile.income)}</p>
        </div>
        
        <div className="glass-card p-6 rounded-2xl shadow-sm border border-pink-100">
          <div className="flex items-center gap-2 text-pink-400 mb-2">
            <TrendingDown className="w-4 h-4 text-orange-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Gastos do Mês</span>
          </div>
          <p className="text-2xl font-black text-gray-900 uppercase">{formatCurrency(profile.fixedExpenses + profile.variableExpenses)}</p>
        </div>

        <div className={`p-6 rounded-2xl border ${balance > 0 ? 'bg-pink-50/70 border-pink-200 backdrop-blur-md' : 'bg-red-50/70 border-red-200 backdrop-blur-md'}`}>
          <div className={`flex items-center gap-2 mb-2 ${balance > 0 ? 'text-pink-600' : 'text-red-600'}`}>
            <PiggyBank className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Resultado (Sobra)</span>
          </div>
          <p className={`text-2xl font-black uppercase ${balance > 0 ? 'text-pink-700' : 'text-red-700'}`}>
            {formatCurrency(balance)}
          </p>
        </div>

        <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white p-6 rounded-2xl shadow-[0_4px_15px_rgba(236,72,153,0.3)] border border-pink-400">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-pink-200">Saúde Financeira</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest ${healthColor}`}>
              {healthMessage}
            </span>
          </div>
          <p className="text-2xl font-black uppercase">{healthScore.toFixed(0)}% livre</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 shrink-0">
        <div className="glass-card p-6 rounded-2xl shadow-sm border border-pink-100 flex flex-col">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Próximos Vencimentos</h3>
          {upcomingCommitments.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-pink-300">
              <Calendar className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm font-medium">Nenhum compromisso.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingCommitments.map(c => (
                <div key={c.id} className="flex justify-between items-center p-3 sm:p-4 bg-white/40 border border-white/50 rounded-xl shadow-sm">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{c.name}</h4>
                    <p className="text-xs text-pink-400 font-medium mt-0.5">Vence dia {c.dueDate.substring(8, 10) || c.dueDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-gray-900">{formatCurrency(c.monthlyAmount)}</p>
                    <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest mt-0.5">Parc {c.installmentsPaid + 1}/{c.installments}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6 rounded-2xl shadow-sm border border-pink-100 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-fuchsia-400 rounded-full flex items-center justify-center mb-4 shadow-[0_4px_10px_rgba(236,72,153,0.3)]">
             <TrendingUp className="w-8 h-8 text-white" />
          </div>
          <h3 className="font-black text-gray-900 text-lg mb-2 tracking-tight">Projeção Futura</h3>
          <p className="text-gray-500 text-sm font-medium px-4">
            Mantendo o resultado atual de <span className="font-bold text-gray-900">{formatCurrency(balance)}</span>/mês, 
            você acumulará cerca de <span className="font-bold text-pink-600">{formatCurrency(balance * 12)}</span> em 1 ano.
          </p>
        </div>
      </div>
    </div>
  );
}
