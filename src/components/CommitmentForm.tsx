import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export const CommitmentForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addCommitment } = useFinance();
  
  const [name, setName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [installments, setInstallments] = useState('');
  const [installmentsPaid, setInstallmentsPaid] = useState('0');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !monthlyAmount || !installments || !dueDate) return;

    addCommitment({
      id: crypto.randomUUID(),
      name,
      totalAmount: Number(totalAmount) || (Number(monthlyAmount) * Number(installments)),
      monthlyAmount: Number(monthlyAmount),
      installments: Number(installments),
      installmentsPaid: Number(installmentsPaid),
      dueDate,
      createdAt: new Date().toISOString()
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-xl">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h2 className="text-xl font-black tracking-tight text-gray-900 uppercase">Novo Compromisso</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nome do Compromisso *</label>
            <input
              required
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="ex: Financiamento do Carro"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Valor Mensal *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={monthlyAmount}
                onChange={e => setMonthlyAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium text-blue-600 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Total (Opcional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={totalAmount}
                onChange={e => setTotalAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Qtd Parcelas *</label>
              <input
                required
                type="number"
                min="1"
                value={installments}
                onChange={e => setInstallments(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Já Pagou?</label>
              <input
                type="number"
                min="0"
                value={installmentsPaid}
                onChange={e => setInstallmentsPaid(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Data de Vencimento *</label>
            <input
              required
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium text-gray-900"
            />
          </div>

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
