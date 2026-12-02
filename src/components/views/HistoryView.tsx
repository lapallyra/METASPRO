import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils';
import { ArrowUpRight, ArrowDownRight, Clock, Trash, Plus } from 'lucide-react';
import { TransactionForm } from '../TransactionForm';
import { CommitmentForm } from '../CommitmentForm';

export const HistoryView: React.FC<{ filter: 'ganhos' | 'gastos' | 'compromissos' }> = ({ filter }) => {
  const { transactions, commitments, removeTransaction, removeCommitment } = useFinance();
  
  const [isTxFormOpen, setIsTxFormOpen] = useState(false);
  const [isCommitmentFormOpen, setIsCommitmentFormOpen] = useState(false);
  
  let title = "Histórico e Lançamentos";
  let subtitle = "Gerencie suas finanças.";
  if (filter === 'ganhos') { title = "Ganhos"; subtitle = "Suas entradas financeiras."; }
  if (filter === 'gastos') { title = "Gastos"; subtitle = "Suas saídas e despesas."; }
  if (filter === 'compromissos') { title = "Compromissos Financeiros"; subtitle = "Seus planos a longo prazo."; }

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'ganhos') return t.type === 'income';
    if (filter === 'gastos') return t.type === 'expense';
    return false;
  });

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto flex flex-col gap-6 pb-12">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">{title}</h2>
          <p className="text-sm text-pink-500 font-medium mt-1">{subtitle}</p>
        </div>
        <div className="flex gap-3">
          {(filter === 'ganhos' || filter === 'gastos') && (
            <button 
              onClick={() => setIsTxFormOpen(true)}
              className="text-xs glass-button-primary px-4 py-2 rounded-full font-bold flex items-center gap-2 uppercase tracking-widest shadow-md hover:shadow-lg"
            >
               <Plus className="w-3 h-3" /> {filter === 'ganhos' ? 'Novo Ganho' : 'Novo Gasto'}
            </button>
          )}
          {filter === 'compromissos' && (
            <button 
              onClick={() => setIsCommitmentFormOpen(true)}
              className="text-xs glass-button-primary px-4 py-2 rounded-full font-bold flex items-center gap-2 uppercase tracking-widest shadow-md hover:shadow-lg"
            >
               <Plus className="w-3 h-3" /> Compromisso
            </button>
          )}
        </div>
      </div>

      <div className="glass-card rounded-2xl flex flex-col mb-12">
        <div className="p-4 sm:p-6">
          {(filter === 'ganhos' || filter === 'gastos') && (
            <div className="space-y-3">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-12 text-pink-300 font-medium">Nenhum registro encontrado.</div>
              ) : (
                [...filteredTransactions].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-4 bg-white/40 border border-white/50 rounded-xl shadow-sm hover:shadow-md hover:bg-white/60 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border ${tx.type === 'income' ? 'bg-pink-50 border-pink-100 text-pink-500' : 'bg-orange-50 border-orange-100 text-orange-500'}`}>
                        {tx.type === 'income' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{tx.description}</h4>
                        <div className="flex gap-2 text-xs text-pink-400 font-medium mt-0.5 whitespace-nowrap">
                          <span className="uppercase tracking-widest truncate">{tx.category}</span>
                          <span>•</span>
                          <span>{new Date(tx.date).toLocaleDateString('pt-BR')}</span>
                          {tx.isRecurring && (
                            <>
                              <span>•</span>
                              <span className="text-purple-500 font-bold uppercase tracking-widest hidden sm:inline">Recorrente</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className={`font-black uppercase ${tx.type === 'income' ? 'text-pink-500' : 'text-gray-900'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>
                      <button onClick={() => removeTransaction(tx.id)} className="p-2 text-pink-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 hidden sm:block">
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {filter === 'compromissos' && (
            <div className="space-y-3">
              {commitments.length === 0 ? (
                <div className="text-center py-12 text-pink-300 font-medium">Nenhum compromisso registrado.</div>
              ) : (
                commitments.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-4 bg-white/40 border border-white/50 rounded-xl shadow-sm hover:shadow-md hover:bg-white/60 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 shadow-sm text-blue-500 flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{c.name}</h4>
                        <div className="flex gap-2 text-xs text-pink-400 font-medium mt-0.5">
                          <span className="uppercase tracking-widest">Vence dia {c.dueDate.substring(8, 10) || c.dueDate}</span>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline">{c.installmentsPaid} de {c.installments} pagas</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-right">
                        <p className="font-black text-gray-900 uppercase">{formatCurrency(c.monthlyAmount)} <span className="text-pink-400 font-medium text-xs">/ mês</span></p>
                        <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest mt-0.5">Total: {formatCurrency(c.totalAmount)}</p>
                      </div>
                      <button onClick={() => removeCommitment(c.id)} className="p-2 text-pink-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 hidden sm:block">
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {isTxFormOpen && <TransactionForm onClose={() => setIsTxFormOpen(false)} />}
      {isCommitmentFormOpen && <CommitmentForm onClose={() => setIsCommitmentFormOpen(false)} />}
    </div>
  );
};
