import { Download, Upload, Wallet, PiggyBank, Receipt, TrendingDown } from 'lucide-react';
import React, { useState } from 'react';
import { FinancialProfile } from '../types';

interface BudgetProfileProps {
  profile: FinancialProfile;
  onChange: (profile: FinancialProfile) => void;
}

export const BudgetProfile: React.FC<BudgetProfileProps> = ({ profile, onChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState<FinancialProfile>(profile);

  const handleSave = () => {
    onChange(tempProfile);
    setIsEditing(false);
  };

  const available = profile.income - profile.fixedExpenses - profile.variableExpenses;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2 uppercase tracking-tight">
          <Wallet className="w-6 h-6 text-emerald-600" />
          Seu Orçamento Mensal
        </h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-xs font-bold text-gray-500 hover:text-gray-900 uppercase tracking-widest bg-gray-100 px-3 py-1 rounded-full"
          >
            Editar
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Renda Mensal</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
              <input
                type="number"
                value={tempProfile.income || ''}
                onChange={(e) => setTempProfile(prev => ({ ...prev, income: Number(e.target.value) }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-medium outline-none transition-shadow"
                placeholder="0.00"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Despesas Fixas</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">R$</span>
              <input
                type="number"
                value={tempProfile.fixedExpenses || ''}
                onChange={(e) => setTempProfile(prev => ({ ...prev, fixedExpenses: Number(e.target.value) }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-medium outline-none transition-shadow"
                placeholder="0.00"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Despesas Variáveis</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">R$</span>
              <input
                type="number"
                value={tempProfile.variableExpenses || ''}
                onChange={(e) => setTempProfile(prev => ({ ...prev, variableExpenses: Number(e.target.value) }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-medium outline-none transition-shadow"
                placeholder="0.00"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => {
                setTempProfile(profile);
                setIsEditing(false);
              }}
              className="px-4 py-2 text-sm font-bold bg-gray-100 text-gray-600 rounded-lg hover:text-gray-900 uppercase tracking-widest"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm font-bold text-white glass-button-primary rounded-lg uppercase tracking-widest shadow-md"
            >
              Salvar
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="flex items-center gap-1.5 text-gray-500 mb-2">
              <Upload className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Renda Mensal</span>
            </div>
            <p className="text-xl font-black text-gray-900 uppercase">R$ {profile.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="flex items-center gap-1.5 text-gray-500 mb-2">
              <Receipt className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Despesas Fixas</span>
            </div>
            <p className="text-xl font-black text-red-600 uppercase">R$ {profile.fixedExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="flex items-center gap-1.5 text-gray-500 mb-2">
              <TrendingDown className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Despesas Variáveis</span>
            </div>
            <p className="text-xl font-black text-orange-600 uppercase">R$ {profile.variableExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className={`p-4 rounded-xl border ${available > 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
            <div className={`flex items-center gap-1.5 mb-2 ${available > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              <PiggyBank className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Disponível p/ Poupar</span>
            </div>
            <p className={`text-xl font-black uppercase ${available > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              R$ {available.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
