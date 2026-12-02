import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { TransactionType, IncomeCategory, ExpenseCategory, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../types';

export const TransactionForm: React.FC<{ onClose: () => void, initialType?: TransactionType }> = ({ onClose, initialType = 'income' }) => {
  const { addTransaction, activeMemberId } = useFinance();
  
  const [type, setType] = useState<TransactionType>(initialType);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const getIncomeCategories = (): string[] => {
    const saved = localStorage.getItem('custom_income_categories');
    return saved ? JSON.parse(saved) : Array.from(INCOME_CATEGORIES);
  };

  const getExpenseCategories = (): string[] => {
    const saved = localStorage.getItem('custom_expense_categories');
    return saved ? JSON.parse(saved) : Array.from(EXPENSE_CATEGORIES);
  };

  const activeCategories = type === 'income' ? getIncomeCategories() : getExpenseCategories();
  const [category, setCategory] = useState<string>(activeCategories[0] || '');
  const [isRecurring, setIsRecurring] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !date) return;

    addTransaction({
      id: crypto.randomUUID(),
      type,
      description,
      amount: Number(amount),
      date,
      category,
      isRecurring,
      createdAt: new Date().toISOString(),
      createdBy: activeMemberId
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-xl">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h2 className="text-xl font-black tracking-tight text-gray-900 uppercase">Nova Transação</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex bg-gray-100 p-1 rounded-xl mb-4">
            <button
              type="button"
              onClick={() => { setType('expense'); setCategory(getExpenseCategories()[0] || ''); }}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${type === 'expense' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => { setType('income'); setCategory(getIncomeCategories()[0] || ''); }}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
            >
              Receita
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Descrição *</label>
            <input
              required
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="ex: Mercado da semana"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Valor (R$) *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Data *</label>
              <input
                required
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-gray-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Categoria *</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium bg-white"
            >
              {activeCategories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={e => setIsRecurring(e.target.checked)}
              className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 accent-emerald-500"
            />
            <div>
              <p className="text-sm font-bold text-gray-900">É recorrente?</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">Repete todo mês na mesma data.</p>
            </div>
          </label>

          <div className="pt-4 flex gap-3">
             <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 text-xs font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors uppercase tracking-widest"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 text-xs font-bold text-white glass-button-primary rounded-xl transition-colors uppercase tracking-widest shadow-md"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
