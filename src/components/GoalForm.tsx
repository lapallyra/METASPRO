import React, { useState, useEffect } from 'react';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { Goal, Priority, GoalMethod, FlexibleStrategy } from '../types';
import { useFinance } from '../context/FinanceContext';
import { generateDeposits } from '../utils';
import imageCompression from 'browser-image-compression';

interface GoalFormProps {
  initialGoal?: Goal | null;
  onClose: () => void;
}

export const GoalForm: React.FC<GoalFormProps> = ({ initialGoal, onClose }) => {
  const { addGoal, updateGoal } = useFinance();
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState<string>('');
  const [targetDate, setTargetDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [method, setMethod] = useState<GoalMethod>('traditional');
  const [strategy, setStrategy] = useState<FlexibleStrategy>('balanced');
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    if (initialGoal) {
      setName(initialGoal.name);
      const initialAmount = initialGoal.originalTargetAmount || initialGoal.targetAmount;
      setTargetAmount(initialAmount ? initialAmount.toString() : '');
      setTargetDate(initialGoal.targetDate || '');
      setPriority(initialGoal.priority);
      setMethod(initialGoal.method || 'traditional');
      if (initialGoal.strategy) setStrategy(initialGoal.strategy);
      if (initialGoal.imageUrl) setImageUrl(initialGoal.imageUrl);
    } else {
      const d = new Date();
      d.setFullYear(d.getFullYear() + 1);
      setTargetDate(d.toISOString().split('T')[0]);
    }
  }, [initialGoal]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const options = {
        maxSizeMB: 0.25,
        maxWidthOrHeight: 800,
        fileType: 'image/webp',
        initialQuality: 0.78,
        useWebWorker: true,
      };
      const compressedFile = await imageCompression(file, options);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Error compressing image:', error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = !!initialGoal;
    
    if (!name) return;
    if (method === 'flexible' && !targetAmount) return; // Require total amount for flexible

    const goal: Goal = {
      id: isEditing ? initialGoal.id : crypto.randomUUID(),
      name,
      targetAmount: targetAmount ? Number(targetAmount) : undefined,
      targetDate: targetDate || undefined,
      priority,
      method,
      createdAt: isEditing ? initialGoal.createdAt : new Date().toISOString(),
      imageUrl: imageUrl || undefined
    };

    if (method === 'flexible') {
      goal.strategy = strategy;
      if (!isEditing || (isEditing && initialGoal?.originalTargetAmount !== Number(targetAmount)) || (isEditing && initialGoal?.strategy !== strategy)) {
        const generated = generateDeposits(Number(targetAmount), strategy);
        goal.deposits = generated.deposits;
        goal.originalTargetAmount = Number(targetAmount);
        goal.targetAmount = generated.adjustedTargetAmount;
      } else {
        // Keep existing deposits if we didn't change amount or strategy
        goal.deposits = initialGoal.deposits;
      }
    }

    if (isEditing) {
      updateGoal(goal);
    } else {
      addGoal(goal);
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl my-4">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h2 className="text-xl font-black tracking-tight text-gray-900 uppercase">{initialGoal ? 'Editar Meta' : 'Nova Meta'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nome da Meta *</label>
            <input
              required
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="ex: Reserva de Emergência"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Imagem da Meta (Opcional)</label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="goal-image-upload"
              />
              <label 
                htmlFor="goal-image-upload"
                className="cursor-pointer flex items-center gap-2 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all font-medium text-xs text-gray-600"
              >
                <Upload className="w-4 h-4" /> Selecionar Imagem
              </label>
              {imageUrl && (
                <div className="relative">
                  <img src={imageUrl} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
                  <button type="button" onClick={() => setImageUrl('')} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Método da Meta</label>
            <select
              value={method}
              onChange={e => setMethod(e.target.value as GoalMethod)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
            >
              <option value="traditional">Meta Tradicional</option>
              <option value="flexible">Meta Flexível por Depósitos</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
              Valor Necessário (R$) {method === 'flexible' && '*'}
              {method !== 'flexible' && <span className="text-gray-400 font-normal ml-1 normal-case tracking-normal">(Opcional)</span>}
            </label>
            <input
              required={method === 'flexible'}
              type="number"
              value={targetAmount}
              onChange={e => setTargetAmount(e.target.value)}
              placeholder="ex: 10000"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium"
            />
            {method === 'flexible' && (
              <p className="mt-2 text-[10px] text-pink-400 font-medium leading-tight">
                * Para criar uma grade perfeita, o valor será ajustado automaticamente para cima (Mínimo R$ 12.050).
              </p>
            )}
          </div>

          {method === 'flexible' && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Estratégia de Depósitos</label>
              <select
                value={strategy}
                onChange={e => setStrategy(e.target.value as FlexibleStrategy)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
              >
                <option value="low">Mais valores baixos</option>
                <option value="balanced">Equilibrado</option>
                <option value="high">Mais valores altos</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
              Prazo Desejado 
              <span className="text-gray-400 font-normal ml-1 normal-case tracking-normal">(Opcional)</span>
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={e => setTargetDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium text-gray-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Prioridade</label>
            <select
              value={priority}
              onChange={e => setPriority(e.target.value as Priority)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium bg-white"
            >
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Alta</option>
            </select>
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
              Salvar Meta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
