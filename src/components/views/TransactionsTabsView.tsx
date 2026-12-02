import React, { useState, useMemo, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { cn, formatCurrency } from '../../utils';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  Search, 
  SlidersHorizontal, 
  Calendar, 
  Tag as TagIcon, 
  CheckCircle2, 
  X, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  HelpCircle,
  TrendingUp, 
  TrendingDown, 
  Maximize2, 
  ChevronRight, 
  Filter, 
  AlertTriangle,
  Paperclip
} from 'lucide-react';
import { Transaction, Commitment, TransactionType } from '../../types';

type TabType = 'todos' | 'ganhos' | 'gastos' | 'compromissos';
type StatusType = 'pending' | 'paid' | 'received' | 'cancelled';

interface UnifiedItem {
  id: string;
  sourceType: 'transaction' | 'commitment';
  type: 'income' | 'expense' | 'commitment';
  name: string;
  category: string;
  amount: number;
  date: string;
  isRecurring: boolean;
  frequency?: 'weekly' | 'biweekly' | 'monthly' | 'yearly';
  status: StatusType;
  notes: string;
  tags: string[];
  paymentMethod: string;
  totalAmount?: number;
  installments?: number;
  installmentsPaid?: number;
}

export const TransactionsTabsView: React.FC = () => {
  const { 
    transactions, 
    commitments, 
    addTransaction, 
    updateTransaction, 
    removeTransaction, 
    addCommitment, 
    updateCommitment, 
    removeCommitment 
  } = useFinance();

  // Navigation and basic states
  const [activeTab, setActiveTab] = useState<TabType>('todos');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Floating menu
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);

  // Filter States
  const [filterPeriod, setFilterPeriod] = useState<'todos' | '30_dias' | 'mes_atual' | '90_dias' | 'ano_atual'>('mes_atual');
  const [filterCategory, setFilterCategory] = useState<string>('todos');
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [filterPaymentMethod, setFilterPaymentMethod] = useState<string>('todos');
  const [filterRecurring, setFilterRecurring] = useState<'todos' | 'sim' | 'nao'>('todos');
  const [filterMinAmount, setFilterMinAmount] = useState<string>('');
  const [filterMaxAmount, setFilterMaxAmount] = useState<string>('');
  const [filterSelectedTags, setFilterSelectedTags] = useState<string[]>([]);

  // Tag Management (perisisted locally)
  const [tags, setTags] = useState<string[]>(() => {
    const saved = localStorage.getItem('finance_user_tags');
    return saved ? JSON.parse(saved) : ["Casa", "Trabalho", "Filhos", "Estudos", "Veículo", "Saúde"];
  });
  const [newTagInput, setNewTagInput] = useState('');

  // Editing/Creation modal state
  const [editingItem, setEditingItem] = useState<UnifiedItem | null>(null);
  const [modalOpen, setModalOpen] = useState<'create_transaction' | 'create_commitment' | 'edit' | null>(null);

  // Form Fields State
  const [formType, setFormType] = useState<TransactionType>('expense');
  const [formDescription, setFormDescription] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formCategory, setFormCategory] = useState('Outros');
  const [formIsRecurring, setFormIsRecurring] = useState(false);
  const [formFrequency, setFormFrequency] = useState<'weekly' | 'biweekly' | 'monthly' | 'yearly'>('monthly');
  const [formStatus, setFormStatus] = useState<StatusType>('pending');
  const [formNotes, setFormNotes] = useState('');
  const [formSelectedTags, setFormSelectedTags] = useState<string[]>([]);
  const [formPaymentMethod, setFormPaymentMethod] = useState('Outro');

  // Commitment Specific Fields
  const [formCommitmentTotalAmount, setFormCommitmentTotalAmount] = useState('');
  const [formCommitmentInstallments, setFormCommitmentInstallments] = useState('');
  const [formCommitmentInstallmentsPaid, setFormCommitmentInstallmentsPaid] = useState('0');

  // Sync tags with localStorage
  useEffect(() => {
    localStorage.setItem('finance_user_tags', JSON.stringify(tags));
  }, [tags]);

  // Unified items list mapping
  const unifiedItems = useMemo<UnifiedItem[]>(() => {
    const items: UnifiedItem[] = [];

    // Map standard transactions
    transactions.forEach(t => {
      items.push({
        id: t.id,
        sourceType: 'transaction',
        type: t.type === 'income' ? 'income' : 'expense',
        name: t.description,
        category: t.category,
        amount: t.amount,
        date: t.date,
        isRecurring: t.isRecurring,
        frequency: t.frequency || 'monthly',
        status: t.status || (t.type === 'income' ? 'received' : 'paid'),
        notes: t.notes || '',
        tags: t.tags || [],
        paymentMethod: t.paymentMethod || 'Pix'
      });
    });

    // Map commitments
    commitments.forEach(c => {
      items.push({
        id: c.id,
        sourceType: 'commitment',
        type: 'commitment',
        name: c.name,
        category: 'Compromisso',
        amount: c.monthlyAmount,
        date: c.dueDate,
        isRecurring: true,
        frequency: 'monthly',
        status: c.status || 'pending',
        notes: c.notes || '',
        tags: c.tags || [],
        paymentMethod: c.paymentMethod || 'Outro',
        totalAmount: c.totalAmount,
        installments: c.installments,
        installmentsPaid: c.installmentsPaid
      });
    });

    return items;
  }, [transactions, commitments]);

  // Master Filter Implementation
  const filteredItems = useMemo(() => {
    return unifiedItems.filter(item => {
      // 1. Tab Filter
      if (activeTab === 'ganhos' && item.type !== 'income') return false;
      if (activeTab === 'gastos' && item.type !== 'expense') return false;
      if (activeTab === 'compromissos' && item.type !== 'commitment') return false;

      // 2. Global fuzzy search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesCategory = item.category.toLowerCase().includes(query);
        const matchesNotes = item.notes.toLowerCase().includes(query);
        const matchesValue = String(item.amount).includes(query) || formatCurrency(item.amount).toLowerCase().includes(query);
        const matchesPayment = item.paymentMethod.toLowerCase().includes(query);
        
        if (!matchesName && !matchesCategory && !matchesNotes && !matchesValue && !matchesPayment) {
          return false;
        }
      }

      // 3. Status Filter
      if (filterStatus !== 'todos' && item.status !== filterStatus) return false;

      // 4. Category Filter
      if (filterCategory !== 'todos' && item.category !== filterCategory) return false;

      // 5. Payment Method Filter
      if (filterPaymentMethod !== 'todos' && item.paymentMethod !== filterPaymentMethod) return false;

      // 6. Recurring filter
      if (filterRecurring === 'sim' && !item.isRecurring) return false;
      if (filterRecurring === 'nao' && item.isRecurring) return false;

      // 7. Value Limit Filter
      if (filterMinAmount && item.amount < parseFloat(filterMinAmount)) return false;
      if (filterMaxAmount && item.amount > parseFloat(filterMaxAmount)) return false;

      // 8. Custom tags grouping
      if (filterSelectedTags.length > 0) {
        const hasMatchingTag = filterSelectedTags.every(tag => item.tags.includes(tag));
        if (!hasMatchingTag) return false;
      }

      // 9. Period Filter (Date checks)
      if (filterPeriod !== 'todos') {
        const itemDate = new Date(item.date);
        const today = new Date();
        
        if (filterPeriod === '30_dias') {
          const past30 = new Date();
          past30.setDate(today.getDate() - 30);
          if (itemDate < past30 || itemDate > today) return false;
        } else if (filterPeriod === 'mes_atual') {
          if (itemDate.getMonth() !== today.getMonth() || itemDate.getFullYear() !== today.getFullYear()) return false;
        } else if (filterPeriod === '90_dias') {
          const past90 = new Date();
          past90.setDate(today.getDate() - 90);
          if (itemDate < past90 || itemDate > today) return false;
        } else if (filterPeriod === 'ano_atual') {
          if (itemDate.getFullYear() !== today.getFullYear()) return false;
        }
      }

      return true;
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [unifiedItems, activeTab, searchQuery, filterStatus, filterCategory, filterPaymentMethod, filterRecurring, filterMinAmount, filterMaxAmount, filterSelectedTags, filterPeriod]);

  // Period Metrics Summary
  const liveSummary = useMemo(() => {
    let gains = 0;
    let losses = 0;
    let commitmentTotal = 0;

    filteredItems.forEach(item => {
      if (item.status === 'cancelled') return;

      if (item.type === 'income') {
        gains += item.amount;
      } else if (item.type === 'expense') {
        losses += item.amount;
      } else if (item.type === 'commitment') {
        commitmentTotal += item.amount;
      }
    });

    const totalBalance = gains - losses - commitmentTotal;

    return {
      gains,
      losses,
      commitmentTotal,
      totalBalance
    };
  }, [filteredItems]);

  // Quick categories setup for Dropdowns
  const categoriesList = useMemo(() => {
    const combined = ['Salário', 'Freelance', 'Comissões', 'Vendas', 'Renda extra', 'Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Educação', 'Assinaturas', 'Lazer', 'Compras', 'Compromisso', 'Outros'];
    return Array.from(new Set(combined));
  }, []);

  // Inline Tag Management helpers
  const handleAddNewTag = () => {
    if (!newTagInput.trim()) return;
    if (tags.includes(newTagInput.trim())) return;
    setTags([...tags, newTagInput.trim()]);
    setNewTagInput('');
  };

  const handleDeleteTag = (tagToDelete: string) => {
    setTags(tags.filter(t => t !== tagToDelete));
    // Clear from active filters
    setFilterSelectedTags(filterSelectedTags.filter(t => t !== tagToDelete));
  };

  const toggleFilterTag = (tag: string) => {
    if (filterSelectedTags.includes(tag)) {
      setFilterSelectedTags(filterSelectedTags.filter(t => t !== tag));
    } else {
      setFilterSelectedTags([...filterSelectedTags, tag]);
    }
  };

  // Status marking shortcut helper
  const handleToggleStatus = (item: UnifiedItem) => {
    if (item.sourceType === 'transaction') {
      const original = transactions.find(t => t.id === item.id);
      if (original) {
        const nextStatus = item.status === 'pending' 
          ? (item.type === 'income' ? 'received' : 'paid') 
          : 'pending';
        
        updateTransaction({
          ...original,
          status: nextStatus as StatusType
        });
      }
    } else {
      const original = commitments.find(c => c.id === item.id);
      if (original) {
        const nextStatus = item.status === 'pending' ? 'paid' : 'pending';
        updateCommitment({
          ...original,
          status: nextStatus as StatusType
        });
      }
    }
  };

  // Incrementing commitment paid installment
  const handleIncrementInstallments = (item: UnifiedItem) => {
    if (item.sourceType === 'commitment') {
      const original = commitments.find(c => c.id === item.id);
      if (original) {
        const alreadyPaid = original.installmentsPaid;
        const total = original.installments;
        const newPaid = Math.min(total, alreadyPaid + 1);
        
        updateCommitment({
          ...original,
          installmentsPaid: newPaid,
          status: newPaid === total ? 'paid' : 'pending'
        });
      }
    }
  };

  // Launch forms popups
  const openCreateModal = (type: 'transaction' | 'commitment') => {
    // Reset states
    setEditingItem(null);
    setFormDescription('');
    setFormAmount('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormCategory('Outros');
    setFormIsRecurring(false);
    setFormFrequency('monthly');
    setFormStatus('pending');
    setFormNotes('');
    setFormSelectedTags([]);
    setFormPaymentMethod('Pix');
    setFormCommitmentTotalAmount('');
    setFormCommitmentInstallments('');
    setFormCommitmentInstallmentsPaid('0');

    if (type === 'transaction') {
      setFormType('expense');
      setModalOpen('create_transaction');
    } else {
      setModalOpen('create_commitment');
    }
  };

  // Open Edit Modals
  const handleOpenEdit = (item: UnifiedItem) => {
    setEditingItem(item);
    setFormDescription(item.name);
    setFormAmount(String(item.amount));
    setFormDate(item.date);
    setFormCategory(item.category);
    setFormIsRecurring(item.isRecurring);
    setFormFrequency(item.frequency || 'monthly');
    setFormStatus(item.status);
    setFormNotes(item.notes);
    setFormSelectedTags(item.tags);
    setFormPaymentMethod(item.paymentMethod);

    if (item.sourceType === 'commitment') {
      setFormCommitmentTotalAmount(String(item.totalAmount || ''));
      setFormCommitmentInstallments(String(item.installments || ''));
      setFormCommitmentInstallmentsPaid(String(item.installmentsPaid || '0'));
    }

    setModalOpen('edit');
  };

  // Handle Save (Creation / Edits)
  const handleFormSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formDescription || !formAmount || !formDate) return;

    if (modalOpen === 'create_transaction') {
      addTransaction({
        id: crypto.randomUUID(),
        type: formType,
        description: formDescription,
        amount: parseFloat(formAmount),
        date: formDate,
        category: formCategory,
        isRecurring: formIsRecurring,
        frequency: formIsRecurring ? formFrequency : undefined,
        status: formStatus,
        notes: formNotes,
        tags: formSelectedTags,
        paymentMethod: formPaymentMethod,
        createdAt: new Date().toISOString()
      });
    } else if (modalOpen === 'create_commitment') {
      const parts = parseInt(formCommitmentInstallments) || 12;
      const monAmt = parseFloat(formAmount);
      const totAmt = parseFloat(formCommitmentTotalAmount) || (monAmt * parts);

      addCommitment({
        id: crypto.randomUUID(),
        name: formDescription,
        totalAmount: totAmt,
        monthlyAmount: monAmt,
        installments: parts,
        installmentsPaid: parseInt(formCommitmentInstallmentsPaid) || 0,
        dueDate: formDate,
        status: formStatus,
        notes: formNotes,
        tags: formSelectedTags,
        paymentMethod: formPaymentMethod,
        createdAt: new Date().toISOString()
      });
    } else if (modalOpen === 'edit' && editingItem) {
      if (editingItem.sourceType === 'transaction') {
        updateTransaction({
          id: editingItem.id,
          type: editingItem.type === 'income' ? 'income' : 'expense',
          description: formDescription,
          amount: parseFloat(formAmount),
          date: formDate,
          category: formCategory,
          isRecurring: formIsRecurring,
          frequency: formIsRecurring ? formFrequency : undefined,
          status: formStatus,
          notes: formNotes,
          tags: formSelectedTags,
          paymentMethod: formPaymentMethod,
          createdAt: new Date().toISOString()
        });
      } else {
        const parts = parseInt(formCommitmentInstallments) || 12;
        const monAmt = parseFloat(formAmount);
        const totAmt = parseFloat(formCommitmentTotalAmount) || (monAmt * parts);
        const paidCount = parseInt(formCommitmentInstallmentsPaid) || 0;

        updateCommitment({
          id: editingItem.id,
          name: formDescription,
          totalAmount: totAmt,
          monthlyAmount: monAmt,
          installments: parts,
          installmentsPaid: paidCount,
          dueDate: formDate,
          status: formStatus,
          notes: formNotes,
          tags: formSelectedTags,
          paymentMethod: formPaymentMethod,
          createdAt: new Date().toISOString()
        });
      }
    }

    setModalOpen(null);
    setEditingItem(null);
  };

  const handleItemDelete = (item: UnifiedItem) => {
    if (confirm("Deseja realmente excluir este registro? Esta ação é irreversível.")) {
      if (item.sourceType === 'transaction') {
        removeTransaction(item.id);
      } else {
        removeCommitment(item.id);
      }
      setModalOpen(null);
    }
  };

  // Form recurrence option helper
  const handleTagToggleInForm = (tag: string) => {
    if (formSelectedTags.includes(tag)) {
      setFormSelectedTags(formSelectedTags.filter(t => t !== tag));
    } else {
      setFormSelectedTags([...formSelectedTags, tag]);
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto flex flex-col gap-6 select-none relative pb-28 min-h-screen">
      
      {/* 1. TOPO: Título Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-pink-500 uppercase tracking-[0.2em] mb-1 block">Gestão Avançada</span>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Movimentações Financeiras</h2>
          <p className="text-xs text-gray-500 font-medium">Controle de receitas, despesas, parcelamentos e extrato completo.</p>
        </div>

        {/* Action Button Desktop */}
        <div className="hidden sm:flex gap-2">
          <button
            onClick={() => openCreateModal('transaction')}
            className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-pink-500 text-white hover:bg-pink-600 shadow-md transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Nova Transação
          </button>
          <button
            onClick={() => openCreateModal('commitment')}
            className="px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-gray-900 text-white hover:bg-gray-800 shadow-md transition-all flex items-center gap-2"
          >
            <Clock className="w-4 h-4" /> Novo Parcelamento
          </button>
        </div>
      </div>

      {/* 2. TOPO: Resumo financeiro dinâmico ajustado à filtragem */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
        <div className="glass-card p-5 rounded-2xl border border-pink-100 flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-pink-500"></div>
          <div>
            <p className="text-[10px] font-black text-pink-400 uppercase tracking-widest">Ganhos do Período</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1 font-mono">{formatCurrency(liveSummary.gains)}</h3>
            <p className="text-[10px] text-gray-400 font-medium mt-1">Sumarizado pelos filtros ativos</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center transition-transform group-hover:scale-110">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-pink-100 flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-orange-500"></div>
          <div>
            <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Gastos do Período</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1 font-mono">{formatCurrency(liveSummary.losses)}</h3>
            <p className="text-[10px] text-gray-400 font-medium mt-1">Despesas variáveis imediatas</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center transition-transform group-hover:scale-110">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-pink-100 flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-50500 bg-indigo-500"></div>
          <div>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Compromissos</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1 font-mono">{formatCurrency(liveSummary.commitmentTotal)}</h3>
            <p className="text-[10px] text-gray-400 font-medium mt-1">Parcelas e contas fixas</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center transition-transform group-hover:scale-110">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className={cn(
          "p-5 rounded-2xl border flex items-center justify-between shadow-sm relative overflow-hidden group transition-all",
          liveSummary.totalBalance >= 0 ? "border-pink-200 bg-pink-50/50" : "border-red-200 bg-red-50/50"
        )}>
          <div className={cn("absolute top-0 left-0 w-1.5 h-full", liveSummary.totalBalance >= 0 ? "bg-pink-600" : "bg-red-500")}></div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Saldo Líquido Filtrado</p>
            <h3 className={cn(
              "text-2xl font-black mt-1 font-mono",
              liveSummary.totalBalance >= 0 ? "text-pink-700" : "text-red-700"
            )}>
              {formatCurrency(liveSummary.totalBalance)}
            </h3>
            <p className="text-[10px] text-gray-500 font-medium mt-1">Subtotal no período selecionado</p>
          </div>
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center font-black text-md shadow-inner",
            liveSummary.totalBalance >= 0 ? "bg-pink-100 text-pink-600" : "bg-red-100 text-red-600"
          )}>
            {liveSummary.totalBalance >= 0 ? "POS" : "NEG"}
          </div>
        </div>
      </div>

      {/* 3. BUSCA GLOBAL E BARRA DE CONTROLE */}
      <div className="flex flex-col lg:flex-row gap-4 items-center bg-white/40 border border-pink-100/50 p-4 rounded-2xl backdrop-blur-md">
        
        {/* Input de Busca */}
        <div className="relative w-full lg:flex-1">
          <Search className="w-5 h-5 text-gray-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por nome, categoria, observação, valor ou forma de pagamento..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-pink-100 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-sm font-medium transition-shadow shadow-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Abas Internas */}
        <div className="flex w-full lg:w-auto bg-pink-100/30 p-1 rounded-xl border border-pink-200/50 max-w-full overflow-x-auto scrollbar-none">
          {(['todos', 'ganhos', 'gastos', 'compromissos'] as TabType[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all shrink-0",
                activeTab === tab ? "bg-pink-500 text-white shadow-sm" : "text-pink-600 hover:text-pink-800"
              )}
            >
              {tab === 'todos' ? 'Extrato' : tab}
            </button>
          ))}
        </div>

        {/* Botão de Painel de Filtros */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            "flex items-center gap-2 px-4 py-3 border rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-sm w-full lg:w-auto justify-center bg-white",
            showFilters ? "border-pink-500 text-pink-600" : "border-pink-100 text-pink-500 hover:bg-pink-50"
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {showFilters ? "Ocultar Filtros" : "Filtros Avançados"}
        </button>
      </div>

      {/* 4. FILTROS AVANÇADOS INTERATIVOS */}
      {showFilters && (
        <div className="glass-card p-6 rounded-2xl border border-pink-100/80 shadow-md animate-slide-down grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          
          {/* Período */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Período de Tempo</label>
            <select
              value={filterPeriod}
              onChange={e => setFilterPeriod(e.target.value as any)}
              className="w-full px-3 py-2.5 border border-pink-100 rounded-lg text-xs font-bold text-gray-700 bg-white"
            >
              <option value="mes_atual">Mês Atual</option>
              <option value="30_dias">Últimos 30 Dias</option>
              <option value="90_dias">Últimos 90 Dias</option>
              <option value="ano_atual">Ano Atual</option>
              <option value="todos">Todo o Histórico</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Status</label>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2.5 border border-pink-100 rounded-lg text-xs font-bold text-gray-700 bg-white"
            >
              <option value="todos">Todos</option>
              <option value="pending">Pendente</option>
              <option value="paid">Pago</option>
              <option value="received">Recebido</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Categoria</label>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2.5 border border-pink-100 rounded-lg text-xs font-bold text-gray-700 bg-white"
            >
              <option value="todos">Todas as Categorias</option>
              {categoriesList.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Forma de Pagamento */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Forma de Pagamento</label>
            <select
              value={filterPaymentMethod}
              onChange={e => setFilterPaymentMethod(e.target.value)}
              className="w-full px-3 py-2.5 border border-pink-100 rounded-lg text-xs font-bold text-gray-700 bg-white"
            >
              <option value="todos">Todas</option>
              <option value="Pix">Pix</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
              <option value="Dinheiro">Dinheiro</option>
              <option value="Boleto">Boleto</option>
              <option value="Débito">Débito</option>
              <option value="Outro">Outras</option>
            </select>
          </div>

          {/* Faixa de Valor */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Faixa de Valor (Mínimo)</label>
            <input
              type="number"
              placeholder="Valor mín. R$"
              value={filterMinAmount}
              onChange={e => setFilterMinAmount(e.target.value)}
              className="w-full px-3 py-2.5 border border-pink-100 rounded-lg text-xs font-bold text-gray-700 bg-white font-mono"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Faixa de Valor (Máximo)</label>
            <input
              type="number"
              placeholder="Valor máx. R$"
              value={filterMaxAmount}
              onChange={e => setFilterMaxAmount(e.target.value)}
              className="w-full px-3 py-2.5 border border-pink-100 rounded-lg text-xs font-bold text-gray-700 bg-white font-mono"
            />
          </div>

          {/* Recorrente */}
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Filtro Recorrentes</label>
            <div className="flex bg-gray-100 p-1 rounded-lg">
              {(['todos', 'sim', 'nao'] as const).map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFilterRecurring(opt)}
                  className={cn(
                    "flex-1 py-1.5 text-[10px] font-bold uppercase rounded transition-all",
                    filterRecurring === opt ? "bg-white text-pink-600 shadow-sm" : "text-gray-500 hover:text-gray-900"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Limpar Filtros */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setFilterPeriod('mes_atual');
                setFilterCategory('todos');
                setFilterStatus('todos');
                setFilterPaymentMethod('todos');
                setFilterRecurring('todos');
                setFilterMinAmount('');
                setFilterMaxAmount('');
                setFilterSelectedTags([]);
              }}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 transition-colors text-xs font-black uppercase tracking-widest text-gray-600 rounded-xl"
            >
              Resetar Filtros
            </button>
          </div>

        </div>
      )}

      {/* 5. ÁREA DE ETIQUETAS E PARCELAMENTOS LADO A LADO */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Painel Esquerdo: Etiquetas e Controles (1 col no LG) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Gerenciador Dinâmico de Etiquetas */}
          <div className="glass-card p-5 rounded-2xl border border-pink-100/90 shadow-sm">
            <h4 className="text-xs font-black text-gray-600 uppercase tracking-wider flex items-center gap-2 mb-4">
              <TagIcon className="w-4 h-4 text-pink-500" />
              Etiquetas e Tags
            </h4>
            
            {/* Input para criação rápida de etiqueta */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTagInput}
                onChange={e => setNewTagInput(e.target.value)}
                onKeyDown={e => {if (e.key === 'Enter') handleAddNewTag();}}
                placeholder="Nova etiqueta..."
                className="flex-1 px-3 py-1.5 border border-pink-100 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-pink-500 outline-none text-gray-700 bg-white"
              />
              <button
                onClick={handleAddNewTag}
                className="p-2 bg-pink-50 hover:bg-pink-100 text-pink-600 rounded-xl transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* List tags with filter toggle and delete option */}
            <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto scrollbar-none pr-1">
              {tags.map(tag => {
                const isSelected = filterSelectedTags.includes(tag);
                return (
                  <div
                    key={tag}
                    onClick={() => toggleFilterTag(tag)}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all cursor-pointer border group shrink-0 select-none",
                      isSelected 
                        ? "bg-pink-500 text-white border-pink-500 shadow-sm" 
                        : "bg-white border-pink-100 text-pink-600 hover:border-pink-300"
                    )}
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTag(tag);
                      }}
                      className="opacity-0 group-hover:opacity-100 hover:text-black transition-opacity ml-1 p-0.5 rounded-full"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                );
              })}
            </div>
            {tags.length === 0 && (
              <p className="text-[10px] text-gray-400 italic text-center py-2">Nenhuma etiqueta cadastrada.</p>
            )}
            
            {filterSelectedTags.length > 0 && (
              <div className="mt-4 pt-3 border-t border-dashed border-pink-100/70">
                <button
                  onClick={() => setFilterSelectedTags([])}
                  className="text-[9px] uppercase font-black tracking-widest text-pink-500 hover:text-pink-700 block text-center w-full"
                >
                  Limpar filtro de tags
                </button>
              </div>
            )}
          </div>

          {/* Area Exclusiva para Parcelamentos / Progresso Rápido */}
          <div className="glass-card p-5 rounded-2xl border border-pink-100/95 shadow-sm">
            <h4 className="text-xs font-black text-gray-600 uppercase tracking-wider flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-pink-500" />
              Controle de Parcelamentos
            </h4>
            
            <div className="space-y-4 max-h-[350px] overflow-y-auto scrollbar-none pr-1">
              {commitments.filter(c => c.status !== 'cancelled').map(c => {
                const paid = c.installmentsPaid;
                const total = c.installments;
                const remaining = Math.max(0, total - paid);
                const pct = Math.min(100, Math.round((paid / total) * 100));

                return (
                  <div key={c.id} className="p-3 rounded-xl border border-pink-100/40 bg-white/50 flex flex-col gap-2 shadow-sm">
                    <div className="flex justify-between items-start gap-1">
                      <h5 
                        className="font-extrabold text-xs text-gray-900 uppercase truncate max-w-[120px] cursor-pointer hover:text-pink-500 transition-colors"
                        onClick={() => handleOpenEdit({
                          id: c.id,
                          sourceType: 'commitment',
                          type: 'commitment',
                          name: c.name,
                          category: 'Compromisso',
                          amount: c.monthlyAmount,
                          date: c.dueDate,
                          isRecurring: true,
                          status: c.status || 'pending',
                          notes: c.notes || '',
                          tags: c.tags || [],
                          paymentMethod: c.paymentMethod || 'Outro',
                          totalAmount: c.totalAmount,
                          installments: c.installments,
                          installmentsPaid: c.installmentsPaid
                        })}
                      >
                        {c.name}
                      </h5>
                      <span className="text-[10px] font-bold font-mono text-pink-600 shrink-0">{formatCurrency(c.monthlyAmount)}</span>
                    </div>

                    {/* Progress tracking */}
                    <div className="flex justify-between text-[9px] font-semibold text-gray-500 uppercase mt-1">
                      <span>{paid} pagar / {total} total</span>
                      <span className="text-pink-500 font-bold">{pct}%</span>
                    </div>
                    {/* Progress bar line */}
                    <div className="w-full bg-pink-100/55 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-pink-500 to-rose-400 h-1.5 rounded-full transition-all duration-500" 
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] border-t border-pink-100/30 pt-1.5 mt-0.5">
                      <span className="text-gray-400 font-bold uppercase">{remaining} rest.</span>
                      <button
                        onClick={() => handleIncrementInstallments({
                          id: c.id,
                          sourceType: 'commitment',
                          type: 'commitment',
                          name: c.name,
                          category: 'Compromisso',
                          amount: c.monthlyAmount,
                          date: c.dueDate,
                          isRecurring: true,
                          status: c.status || 'pending',
                          notes: c.notes || '',
                          tags: c.tags || [],
                          paymentMethod: c.paymentMethod || 'Outro',
                          totalAmount: c.totalAmount,
                          installments: c.installments,
                          installmentsPaid: c.installmentsPaid
                        })}
                        disabled={remaining === 0}
                        className={cn(
                          "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider transition-all",
                          remaining === 0 
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                            : "bg-pink-100 text-pink-600 hover:bg-pink-200"
                        )}
                      >
                        +1 Paga
                      </button>
                    </div>
                  </div>
                );
              })}
              {commitments.filter(c => c.status !== 'cancelled').length === 0 && (
                <p className="text-[10px] text-gray-400 italic text-center py-6">Nenhum parcelamento ativo cadastrado.</p>
              )}
            </div>
          </div>

        </div>

        {/* Quadro Central / Direito: O Extrato e Lançamentos (3 colunas no LG) */}
        <div className="lg:col-span-3">
          
          <div className="glass-card rounded-2xl shadow-sm border border-pink-100/90 overflow-hidden">
            <div className="px-5 py-4 border-b border-pink-100/50 bg-pink-50/15 flex justify-between items-center shrink-0">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                Lançamentos ({filteredItems.length} registros correspondidos)
              </h3>
              
              <span className="text-[10px] font-black tracking-wider uppercase text-pink-600 bg-pink-100/60 px-2.5 py-0.5 rounded-full">
                Extrato Financeiro
              </span>
            </div>

            {/* List items representation */}
            <div className="divide-y divide-pink-100/30">
              
              {filteredItems.map(item => {
                const itemDate = new Date(item.date);
                const isPending = item.status === 'pending';
                const isCancelled = item.status === 'cancelled';

                let colorStyle = "text-gray-900";
                let decorationStyle = "";
                let iconClass = <ArrowDownRight className="w-4 h-4 text-orange-500" />;
                let dotClass = "bg-orange-500";
                
                if (item.type === 'income') {
                  colorStyle = "text-pink-600";
                  iconClass = <ArrowUpRight className="w-4 h-4 text-pink-500" />;
                  dotClass = "bg-pink-500";
                } else if (item.type === 'commitment') {
                  iconClass = <Clock className="w-4 h-4 text-indigo-500" />;
                  dotClass = "bg-indigo-500";
                }

                if (isCancelled) {
                  colorStyle = "text-gray-400";
                  decorationStyle = "line-through opacity-60";
                  dotClass = "bg-gray-300";
                }

                return (
                  <div 
                    key={item.id} 
                    className={cn(
                      "p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 group transition-all hover:bg-pink-50/15 relative overflow-hidden",
                      isPending && "bg-white/10",
                      isCancelled && "bg-gray-50/30"
                    )}
                  >
                    
                    {/* Left: Indicator Icon and description details */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className={cn(
                        "w-10 h-10 rounded-full border flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105",
                        item.type === 'income' ? "bg-pink-50/80 border-pink-100 text-pink-500" :
                        item.type === 'expense' ? "bg-orange-50/80 border-orange-100 text-orange-500" :
                        "bg-indigo-50/80 border-indigo-100 text-indigo-500"
                      )}>
                        {iconClass}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 
                            onClick={() => handleOpenEdit(item)}
                            className={cn("font-extrabold text-sm text-gray-900 uppercase tracking-tight cursor-pointer hover:text-pink-500 transition-colors", decorationStyle)}
                          >
                            {item.name}
                          </h4>
                          
                          {/* Payment Method Badge */}
                          <span className="text-[8px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 uppercase">
                            {item.paymentMethod}
                          </span>

                          {/* Recurrent Badge */}
                          {item.isRecurring && (
                            <span className="text-[8px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-purple-600 uppercase flex items-center gap-0.5">
                              🔁 {item.frequency === 'weekly' ? 'Semanal' : item.frequency === 'biweekly' ? 'Quinzenal' : item.frequency === 'yearly' ? 'Anual' : 'Mensal'}
                            </span>
                          )}

                          {/* Installment Badge */}
                          {item.sourceType === 'commitment' && (
                            <span className="text-[8px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 uppercase">
                              {item.installmentsPaid}/{item.installments} PARC
                            </span>
                          )}
                        </div>

                        {/* Summary & metadata line */}
                        <div className="flex flex-wrap gap-2 items-center text-[10px] text-pink-400 font-bold uppercase mt-1">
                          <span>{item.category}</span>
                          <span>•</span>
                          <span className="text-gray-400 font-medium">{itemDate.toLocaleDateString('pt-BR')}</span>
                          
                          {/* Tags indicator */}
                          {item.tags.length > 0 && (
                            <>
                              <span>•</span>
                              <div className="flex gap-1">
                                {item.tags.map(t => (
                                  <span key={t} className="text-[8px] font-black border border-pink-100 text-pink-500 px-1 rounded">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </>
                          )}
                        </div>

                        {/* Optional notes area */}
                        {item.notes && (
                          <p className="text-[10px] text-gray-500 font-medium italic mt-1.5 bg-gray-50 p-1.5 rounded-lg border border-pink-100/20 max-w-sm shrink border-dashed uppercase">
                            "{item.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Middle / Right: Amount, Status visual, rapid action controls */}
                    <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pl-14 md:pl-0">
                      
                      <div className="text-left md:text-right">
                        <p className={cn("font-black tracking-tight text-base font-mono", colorStyle)}>
                          {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                        </p>
                        
                        {/* Status Badge */}
                        <div className="flex items-center gap-1.5 md:justify-end mt-1">
                          <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", dotClass)}></span>
                          <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                            {item.status === 'pending' ? 'Pendente' :
                             item.status === 'paid' ? 'Pago' :
                             item.status === 'received' ? 'Recebido' : 'Cancelado'}
                          </span>
                        </div>
                      </div>

                      {/* Rapid Hover / Control Action Buttons */}
                      <div className="flex items-center gap-1">
                        
                        {/* Mark as paid toggle button */}
                        {!isCancelled && (
                          <button
                            onClick={() => handleToggleStatus(item)}
                            title={item.type === 'income' ? "Marcar como Recebido" : "Marcar como Pago"}
                            className={cn(
                              "p-2 rounded-xl border transition-all shadow-sm",
                              isPending 
                                ? "bg-white border-pink-100 text-pink-500 hover:bg-pink-50" 
                                : "bg-pink-500 border-pink-500 text-white hover:bg-pink-600"
                            )}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Quick edit */}
                        <button
                          onClick={() => handleOpenEdit(item)}
                          title="Detalhes e Edição"
                          className="p-2 bg-white border border-pink-100 text-gray-600 hover:text-black rounded-xl transition-colors shadow-sm"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleItemDelete(item)}
                          className="p-2 bg-white border border-pink-100 text-pink-300 hover:text-red-500 rounded-xl transition-all shadow-sm opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="py-16 text-center text-pink-400 flex flex-col items-center justify-center">
                  <AlertCircle className="w-10 h-10 mb-2 opacity-60" />
                  <p className="text-xs font-black uppercase tracking-widest">Nenhum lançamento encontrado</p>
                  <p className="text-[10px] text-gray-400 mt-1 max-w-xs leading-relaxed uppercase">
                    Procure redefinir os filtros de busca ou cadastrar novas movimentações.
                  </p>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>

      {/* 6. BOTÃO FLUTUANTE PARA DISPOSITIVOS MÓVEIS */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3 sm:hidden">
        {quickMenuOpen && (
          <div className="flex flex-col gap-2 items-end mb-2 animate-slide-up">
            <button 
              onClick={() => { openCreateModal('transaction'); setFormType('income'); setQuickMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-white border border-pink-100 shadow-md text-pink-500 font-black text-xs uppercase tracking-widest transition-colors"
            >
              Novo Ganho <TrendingUp className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { openCreateModal('transaction'); setFormType('expense'); setQuickMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-white border border-pink-100 shadow-md text-orange-500 font-black text-xs uppercase tracking-widest transition-colors"
            >
              Novo Gasto <TrendingDown className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { openCreateModal('commitment'); setQuickMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-white border border-pink-100 shadow-md text-indigo-500 font-black text-xs uppercase tracking-widest transition-colors"
            >
              Compromisso <Clock className="w-4 h-4" />
            </button>
          </div>
        )}
        <button 
          onClick={() => setQuickMenuOpen(!quickMenuOpen)}
          className="w-14 h-14 bg-pink-500 text-white rounded-full shadow-[0_8px_20px_rgba(236,72,153,0.4)] flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        >
          <Plus className={cn("w-6 h-6 transition-transform duration-300", quickMenuOpen && "rotate-45")} />
        </button>
      </div>

      {/* ==================== FORMULARIO MODAL UNIFICADO (CREATE/EDIT) ==================== */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto scrollbar-none select-none">
          <div className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl border border-pink-100/30 my-8">
            
            {/* Header do Modal */}
            <div className="flex justify-between items-center p-6 border-b border-pink-100/60 bg-pink-50/10">
              <h3 className="text-lg font-black tracking-tight text-gray-900 uppercase">
                {modalOpen === 'create_transaction' ? 'Novo Lançamento' :
                 modalOpen === 'create_commitment' ? 'Novo Parcelamento' : 'Editar Registro'}
              </h3>
              <button 
                onClick={() => setModalOpen(null)} 
                className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conteúdo do Form */}
            <form onSubmit={handleFormSave} className="p-6 space-y-4">
              
              {/* Se for Criação de Transação - Tipo Switch */}
              {modalOpen === 'create_transaction' && (
                <div className="flex bg-gray-100 p-1 rounded-xl mb-4 text-center">
                  <button
                    type="button"
                    onClick={() => { setFormType('expense'); }}
                    className={cn(
                      "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all",
                      formType === 'expense' ? "bg-white text-orange-600 shadow-sm" : "text-gray-500 hover:text-gray-900"
                    )}
                  >
                    Despesa/Gasto
                  </button>
                  <button
                    type="button"
                    onClick={() => { setFormType('income'); }}
                    className={cn(
                      "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all",
                      formType === 'income' ? "bg-white text-pink-600 shadow-sm" : "text-gray-500 hover:text-gray-900"
                    )}
                  >
                    Receita/Ganho
                  </button>
                </div>
              )}

              {/* Informações Primárias (Descrição, Valor, Data) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Descrição / Nome *</label>
                  <input
                    required
                    type="text"
                    value={formDescription}
                    onChange={e => setFormDescription(e.target.value)}
                    placeholder="ex: Notebook Gamer, Salário..."
                    className="w-full px-4 py-3 border border-pink-100 rounded-xl outline-none focus:ring-2 focus:ring-pink-500 font-semibold text-sm transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
                    {modalOpen === 'create_commitment' ? 'Valor da Parcela *' : 'Valor Total *'}
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formAmount}
                    onChange={e => setFormAmount(e.target.value)}
                    className="w-full px-4 py-3 border border-pink-100 rounded-xl outline-none focus:ring-2 focus:ring-pink-500 font-bold text-sm font-mono transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Data de Vencimento / Pagamento *</label>
                  <input
                    required
                    type="date"
                    value={formDate}
                    onChange={e => setFormDate(e.target.value)}
                    className="w-full px-4 py-3 border border-pink-100 rounded-xl outline-none focus:ring-2 focus:ring-pink-500 font-semibold text-gray-900 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Categoria</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full px-4 py-3 border border-pink-100 rounded-xl outline-none focus:ring-2 focus:ring-pink-500 font-semibold text-sm bg-white"
                  >
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Se for Parcelamento (Compromisso) - Campos Adicionais */}
              {(modalOpen === 'create_commitment' || (modalOpen === 'edit' && editingItem?.sourceType === 'commitment')) && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-pink-100/10 p-4 rounded-xl border border-pink-100/40">
                  <div>
                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Qtd Parcelas Total</label>
                    <input
                      type="number"
                      min="1"
                      value={formCommitmentInstallments}
                      onChange={e => setFormCommitmentInstallments(e.target.value)}
                      placeholder="12"
                      className="w-full px-3 py-2 border border-pink-100 rounded-lg text-xs font-bold font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Parcelas Já Pagas</label>
                    <input
                      type="number"
                      min="0"
                      value={formCommitmentInstallmentsPaid}
                      onChange={e => setFormCommitmentInstallmentsPaid(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-pink-100 rounded-lg text-xs font-bold font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Valor Total (Calculado se vazio)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formCommitmentTotalAmount}
                      onChange={e => setFormCommitmentTotalAmount(e.target.value)}
                      placeholder="Total"
                      className="w-full px-3 py-2 border border-pink-100 rounded-lg text-xs font-bold font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Informações Secundárias (Forma de Pagamento e Status) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Forma de Pagamento</label>
                  <select
                    value={formPaymentMethod}
                    onChange={e => setFormPaymentMethod(e.target.value)}
                    className="w-full px-4 py-3 border border-pink-100 rounded-xl outline-none focus:ring-2 focus:ring-pink-500 font-semibold text-sm bg-white"
                  >
                    <option value="Pix">Pix</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Boleto">Boleto</option>
                    <option value="Débito">Débito</option>
                    <option value="Outro">Outras</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Status</label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as any)}
                    className="w-full px-4 py-3 border border-pink-100 rounded-xl outline-none focus:ring-2 focus:ring-pink-500 font-semibold text-sm bg-white"
                  >
                    <option value="pending">Pendente</option>
                    <option value="paid">Pago</option>
                    <option value="received">Recebido</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                </div>
              </div>

              {/* checkbox de recorrência (apenas para transação livre) */}
              {modalOpen !== 'create_commitment' && editingItem?.sourceType !== 'commitment' && (
                <div className="p-4 border border-pink-100/60 rounded-xl flex items-center justify-between bg-pink-100/5">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="formIsRecurring"
                      checked={formIsRecurring}
                      onChange={e => setFormIsRecurring(e.target.checked)}
                      className="w-5 h-5 text-pink-500 rounded border-pink-300 focus:ring-pink-500 accent-pink-500 cursor-pointer"
                    />
                    <div>
                      <label htmlFor="formIsRecurring" className="text-xs font-black text-gray-900 uppercase tracking-wide cursor-pointer">
                        É Recorrente
                      </label>
                      <p className="text-[10px] text-gray-400 font-medium">Repetido no tempo automaticamente.</p>
                    </div>
                  </div>

                  {formIsRecurring && (
                    <select
                      value={formFrequency}
                      onChange={e => setFormFrequency(e.target.value as any)}
                      className="px-2.5 py-1 border border-pink-100 rounded text-xs font-bold text-gray-700 bg-white"
                    >
                      <option value="weekly">Semanal</option>
                      <option value="biweekly">Quinzenal</option>
                      <option value="monthly">Mensal</option>
                      <option value="yearly">Anual</option>
                    </select>
                  )}
                </div>
              )}

              {/* Observação livre */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Observações Adicionais (Livre)</label>
                <textarea
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="ex: Compra do presente de natal para meus novos afiliados, mercado do almoço..."
                  className="w-full px-4 py-3 border border-pink-100 rounded-xl outline-none focus:ring-2 focus:ring-pink-500 font-semibold text-xs leading-relaxed uppercase resize-none h-16"
                ></textarea>
              </div>

              {/* Seleção de Etiquetas */}
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Associar Etiquetas</label>
                <div className="flex flex-wrap gap-1">
                  {tags.map(tag => {
                    const isSelected = formSelectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleTagToggleInForm(tag)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase transition-all border",
                          isSelected 
                            ? "bg-pink-500 text-white border-pink-500 shadow-sm" 
                            : "bg-white border-pink-100 text-pink-600 hover:border-pink-300"
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                  {tags.length === 0 && (
                    <p className="text-[9px] text-gray-400 italic">Nenhuma etiqueta cadastrada.</p>
                  )}
                </div>
              </div>

              {/* Rodapé do Form com Ações */}
              <div className="pt-4 border-t border-pink-100/40 flex justify-between gap-3">
                {modalOpen === 'edit' && editingItem && (
                  <button
                    type="button"
                    onClick={() => handleItemDelete(editingItem)}
                    className="px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-black uppercase text-xs tracking-widest rounded-xl transition-all"
                  >
                    Excluir Lançamento
                  </button>
                )}
                
                <div className="flex gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setModalOpen(null)}
                    className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-black uppercase text-xs tracking-widest rounded-xl transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-black uppercase text-xs tracking-widest rounded-xl transition-colors shadow-md"
                  >
                    Salvar Dados
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
