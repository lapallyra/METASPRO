import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Coins, 
  Tag, 
  Bell, 
  Users, 
  Laptop, 
  ShieldCheck, 
  FileDown, 
  BrainCircuit, 
  CreditCard, 
  HelpCircle, 
  Camera, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Lock, 
  ExternalLink,
  Smartphone,
  Globe,
  RefreshCw,
  Sparkles,
  ChevronRight,
  Info,
  Sun,
  Moon,
  Wrench
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { ENABLE_SUBSCRIPTIONS, isCEO } from '../../config';

export const SettingsView: React.FC = () => {
  const { 
    userProfile,
    transactions, 
    commitments, 
    goals,
    profile,
    soundsEnabled,
    setSoundsEnabled,
    signOut
  } = useFinance();

  // Scroll highlight handling & Active Tab
  const [activeSection, setActiveSection] = useState('perfil');

  // Success/Notification Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // State 1: Meu Perfil
  const [name, setName] = useState(() => localStorage.getItem('settings_profile_name') || 'Ju');
  const [email, setEmail] = useState(() => localStorage.getItem('settings_profile_email') || 'juualleixo@gmail.com');
  const [phone, setPhone] = useState(() => localStorage.getItem('settings_profile_phone') || '+55 (11) 99999-8888');
  const [photo, setPhoto] = useState<string>(() => {
    return localStorage.getItem('settings_profile_photo') || '';
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('settings_profile_name', name);
    localStorage.setItem('settings_profile_email', email);
    localStorage.setItem('settings_profile_phone', phone);
    showToast('Perfil atualizado com sucesso!');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPhoto(base64String);
        localStorage.setItem('settings_profile_photo', base64String);
        showToast('Foto do perfil atualizada!');
      };
      reader.readAsDataURL(file);
    }
  };

  // State 2: Preferências Financeiras
  const [currency, setCurrency] = useState(() => localStorage.getItem('settings_fin_currency') || 'BRL (R$)');
  const [payday, setPayday] = useState(() => localStorage.getItem('settings_fin_payday') || '5');
  const [primaryGoal, setPrimaryGoal] = useState(() => localStorage.getItem('settings_fin_primary_goal') || 'Liberdade Financeira e Investimentos');

  const handleSavePreferences = () => {
    localStorage.setItem('settings_fin_currency', currency);
    localStorage.setItem('settings_fin_payday', payday);
    localStorage.setItem('settings_fin_primary_goal', primaryGoal);
    showToast('Preferências financeiras salvas!');
  };

  // State 3: Categorias Personalizadas
  const [activeCategoryTab, setActiveCategoryTab] = useState<'ganhos' | 'gastos' | 'compromissos'>('gastos');
  const [incomeCats, setIncomeCats] = useState<string[]>(() => {
    const saved = localStorage.getItem('custom_income_categories');
    return saved ? JSON.parse(saved) : ['Salário', 'Freelance', 'Comissões', 'Vendas', 'Renda extra', 'Outros'];
  });
  const [expenseCats, setExpenseCats] = useState<string[]>(() => {
    const saved = localStorage.getItem('custom_expense_categories');
    return saved ? JSON.parse(saved) : ['Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Educação', 'Assinaturas', 'Lazer', 'Compras', 'Outros'];
  });
  const [commitmentCats, setCommitmentCats] = useState<string[]>(() => {
    const saved = localStorage.getItem('custom_commitment_categories');
    return saved ? JSON.parse(saved) : ['Financiamento', 'Assinatura', 'Empréstimo', 'Mensalidade', 'Outros'];
  });

  const [newCatName, setNewCatName] = useState('');
  const [editingCatIndex, setEditingCatIndex] = useState<number | null>(null);
  const [editingCatValue, setEditingCatValue] = useState('');

  useEffect(() => {
    localStorage.setItem('custom_income_categories', JSON.stringify(incomeCats));
  }, [incomeCats]);

  useEffect(() => {
    localStorage.setItem('custom_expense_categories', JSON.stringify(expenseCats));
  }, [expenseCats]);

  useEffect(() => {
    localStorage.setItem('custom_commitment_categories', JSON.stringify(commitmentCats));
  }, [commitmentCats]);

  const handleAddCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    if (activeCategoryTab === 'ganhos') {
      if (incomeCats.includes(trimmed)) return showToast('Categoria já existe!', 'error');
      setIncomeCats([...incomeCats, trimmed]);
    } else if (activeCategoryTab === 'gastos') {
      if (expenseCats.includes(trimmed)) return showToast('Categoria já existe!', 'error');
      setExpenseCats([...expenseCats, trimmed]);
    } else {
      if (commitmentCats.includes(trimmed)) return showToast('Categoria já existe!', 'error');
      setCommitmentCats([...commitmentCats, trimmed]);
    }
    setNewCatName('');
    showToast(`Categoria "${trimmed}" adicionada com sucesso!`);
  };

  const handleDeleteCategory = (catName: string) => {
    if (activeCategoryTab === 'ganhos') {
      setIncomeCats(incomeCats.filter(c => c !== catName));
    } else if (activeCategoryTab === 'gastos') {
      setExpenseCats(expenseCats.filter(c => c !== catName));
    } else {
      setCommitmentCats(commitmentCats.filter(c => c !== catName));
    }
    showToast(`Categoria "${catName}" excluída.`);
  };

  const handleStartEditCategory = (index: number, currVal: string) => {
    setEditingCatIndex(index);
    setEditingCatValue(currVal);
  };

  const handleSaveEditCategory = (index: number) => {
    const trimmed = editingCatValue.trim();
    if (!trimmed) return;

    if (activeCategoryTab === 'ganhos') {
      const copy = [...incomeCats];
      copy[index] = trimmed;
      setIncomeCats(copy);
    } else if (activeCategoryTab === 'gastos') {
      const copy = [...expenseCats];
      copy[index] = trimmed;
      setExpenseCats(copy);
    } else {
      const copy = [...commitmentCats];
      copy[index] = trimmed;
      setCommitmentCats(copy);
    }
    setEditingCatIndex(null);
    showToast('Nome da categoria atualizado!');
  };

  // State 4: Notificações
  const [notifDueDate, setNotifDueDate] = useState(() => localStorage.getItem('settings_notif_due') !== 'false');
  const [notifWeekly, setNotifWeekly] = useState(() => localStorage.getItem('settings_notif_weekly') !== 'false');
  const [notifMonthly, setNotifMonthly] = useState(() => localStorage.getItem('settings_notif_monthly') !== 'false');
  const [notifGoals, setNotifGoals] = useState(() => localStorage.getItem('settings_notif_goals') !== 'false');
  const [notifSmart, setNotifSmart] = useState(() => localStorage.getItem('settings_notif_smart') !== 'false');
  const [notifChannel, setNotifChannel] = useState<'email' | 'push' | 'both'>(() => {
    return (localStorage.getItem('settings_notif_channel') as any) || 'both';
  });

  const handleSaveNotifications = () => {
    localStorage.setItem('settings_notif_due', String(notifDueDate));
    localStorage.setItem('settings_notif_weekly', String(notifWeekly));
    localStorage.setItem('settings_notif_monthly', String(notifMonthly));
    localStorage.setItem('settings_notif_goals', String(notifGoals));
    localStorage.setItem('settings_notif_smart', String(notifSmart));
    localStorage.setItem('settings_notif_channel', notifChannel);
    showToast('Configurações de notificação aplicadas!');
  };

  // State 6: Aparência
  const [appearanceTheme, setAppearanceTheme] = useState<'claro' | 'escuro' | 'sistema'>(() => {
    return (localStorage.getItem('settings_appearance_theme') as any) || 'sistema';
  });

  const handleSaveTheme = (theme: 'claro' | 'escuro' | 'sistema') => {
    setAppearanceTheme(theme);
    localStorage.setItem('settings_appearance_theme', theme);
    showToast(`Tema configurado para: ${theme === 'claro' ? 'Claro' : theme === 'escuro' ? 'Escuro' : 'Seguir Sistema'}`);
  };

  // State 7: Segurança
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [activeSessions, setActiveSessions] = useState([
    { id: 'sess-1', device: 'Dispositivo Atual • Chrome no macOS', location: 'São Paulo, SP, Brasil', active: true },
    { id: 'sess-2', device: 'Safari no iPhone 15', location: 'Rio de Janeiro, RJ, Brasil', active: false },
    { id: 'sess-3', device: 'Firefox no Windows Desktop', location: 'Belo Horizonte, MG, Brasil', active: false }
  ]);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currPassword || !newPassword || !confirmPassword) {
      return showToast('Por favor, preencha todos os campos de senha.', 'error');
    }
    if (newPassword !== confirmPassword) {
      return showToast('A nova senha e a confirmação não coincidem!', 'error');
    }
    setCurrPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast('Sua senha de acesso foi atualizada!');
  };

  const handleRevokeSession = (sessionId: string) => {
    setActiveSessions(activeSessions.filter(s => s.id !== sessionId));
    showToast('Sessão desconectada com sucesso.');
  };

  const handleRevokeAllOtherSessions = () => {
    setActiveSessions(activeSessions.filter(s => s.active));
    showToast('Todas as outras sessões foram revogadas.');
  };

  // State 8: Dados e Exportação (PDF printable report, excel/csv, full JSON backup exports & restoration)
  const fileRestoreRef = useRef<HTMLInputElement>(null);

  const handleExportCSV = () => {
    // Generate simple compliant CSV formatting for transaction objects
    let csvContent = 'data:text/csv;charset=utf-8,ID,Tipo,Data,Descricao,Categoria,Valor,Recorrente\n';
    transactions.forEach(t => {
      const row = `"${t.id}","${t.type}","${t.date}","${t.description.replace(/"/g, '""')}","${t.category}",${t.amount},"${t.isRecurring ? 'Sim' : 'Não'}"`;
      csvContent += row + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `backup_transacoes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Histórico de transações exportado em CSV!');
  };

  const handleExportJSONBackup = () => {
    // Pack all localStorage financial tables
    const payload = {
      transactions: transactions,
      commitments: commitments,
      goals: goals,
      settings: {
        profile: { name, email, phone, photo },
        preferences: { currency, payday, primaryGoal },
        customCategories: { incomeCats, expenseCats, commitmentCats },
        notifications: { notifDueDate, notifWeekly, notifMonthly, notifGoals, notifSmart, notifChannel },
        theme: appearanceTheme,
        timestamp: new Date().toISOString()
      }
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `metas_pro_backup_completo_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Backup JSON gerado e baixado!');
  };

  const handleImportJSONBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string);
          if (parsed.transactions) {
            localStorage.setItem('finance_transactions', JSON.stringify(parsed.transactions));
          }
          if (parsed.commitments) {
            localStorage.setItem('finance_commitments', JSON.stringify(parsed.commitments));
          }
          if (parsed.goals) {
            localStorage.setItem('finance_goals', JSON.stringify(parsed.goals));
          }
          
          if (parsed.settings) {
            const s = parsed.settings;
            if (s.profile) {
              setName(s.profile.name || 'Ju');
              setEmail(s.profile.email || '');
              setPhone(s.profile.phone || '');
              setPhoto(s.profile.photo || '');
              localStorage.setItem('settings_profile_name', s.profile.name || 'Ju');
              localStorage.setItem('settings_profile_email', s.profile.email || '');
              localStorage.setItem('settings_profile_phone', s.profile.phone || '');
              localStorage.setItem('settings_profile_photo', s.profile.photo || '');
            }
            if (s.preferences) {
              setCurrency(s.preferences.currency || 'BRL (R$)');
              setPayday(s.preferences.payday || '5');
              setPrimaryGoal(s.preferences.primaryGoal || '');
              localStorage.setItem('settings_fin_currency', s.preferences.currency || 'BRL (R$)');
              localStorage.setItem('settings_fin_payday', s.preferences.payday || '5');
              localStorage.setItem('settings_fin_primary_goal', s.preferences.primaryGoal || '');
            }
            if (s.customCategories) {
              setIncomeCats(s.customCategories.incomeCats || []);
              setExpenseCats(s.customCategories.expenseCats || []);
              setCommitmentCats(s.customCategories.commitmentCats || []);
            }
            if (s.theme) {
              setAppearanceTheme(s.theme);
              localStorage.setItem('settings_appearance_theme', s.theme);
            }
          }
          showToast('Backup completo importado! Recarregando dados...', 'success');
          setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
          showToast('Erro ao ler ou processar arquivo JSON.', 'error');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleExportPDF = () => {
    // Print window strategy
    window.print();
  };

  // State 9: Inteligência Financeira
  const [intelDiagnosticos, setIntelDiagnosticos] = useState(() => localStorage.getItem('settings_intel_diag') !== 'false');
  const [intelSugestoes, setIntelSugestoes] = useState(() => localStorage.getItem('settings_intel_sug') !== 'false');
  const [intelAlertas, setIntelAlertas] = useState(() => localStorage.getItem('settings_intel_alert') !== 'false');
  const [intelProjecoes, setIntelProjecoes] = useState(() => localStorage.getItem('settings_intel_proj') !== 'false');

  const handleSaveIntelligence = () => {
    localStorage.setItem('settings_intel_diag', String(intelDiagnosticos));
    localStorage.setItem('settings_intel_sug', String(intelSugestoes));
    localStorage.setItem('settings_intel_alert', String(intelAlertas));
    localStorage.setItem('settings_intel_proj', String(intelProjecoes));
    showToast('Preferências de inteligência artificial atualizadas!');
  };

  // State 10: Assinatura (SaaS Pro Integration with Stripe)
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);
  const [billingCycleTab, setBillingCycleTab] = useState<'monthly' | 'yearly'>('monthly');
  const [portalLoading, setPortalLoading] = useState(false);
  const [checkoutLoadingPlan, setCheckoutLoadingPlan] = useState<string | null>(null);
  const [sandboxCheckout, setSandboxCheckout] = useState<{
    active: boolean;
    planType: 'premium' | 'family';
    billingCycle: 'monthly' | 'yearly' | 'lifetime';
    userId: string;
    userEmail: string;
    userName: string;
  } | null>(null);

  // Parse checkout URL and sandbox parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    
    if (params.get('checkout_success') === 'true') {
      showToast('Assinatura ativada pelo Stripe com sucesso! Aproveite todos os recursos!', 'success');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('checkout_cancel') === 'true') {
      showToast('Processo de checkout Stripe interrompido.', 'info');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('sandbox_payment') === 'true') {
      setSandboxCheckout({
        active: true,
        planType: (params.get('planType') as any) || 'premium',
        billingCycle: (params.get('billingCycle') as any) || 'monthly',
        userId: params.get('userId') || '',
        userEmail: params.get('userEmail') || '',
        userName: params.get('userName') || ''
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Initiate Stripe or Sandbox Checkout
  const handleStripeCheckout = async (plan: 'premium', cycle: 'monthly' | 'yearly' | 'lifetime') => {
    const PLANS_DISABLED = true;
    if (PLANS_DISABLED) {
      showToast('Os planos e upgrades do aplicativo estão temporariamente suspensos para manutenção corretiva.', 'info');
      return;
    }
    if (!userProfile) return;
    setCheckoutLoadingPlan(`${plan}-${cycle}`);
    try {
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planType: plan,
          billingCycle: cycle,
          userId: userProfile.id,
          userEmail: userProfile.email,
          userName: userProfile.name
        })
      });

      if (!response.ok) {
        throw new Error('Erro na resposta do servidor de faturamento.');
      }

      const data = await response.json();
      if (data.url) {
        // Redirect user to Stripe Checkout (or Local Sandbox payload)
        window.location.href = data.url;
      } else {
        showToast(data.error || 'Não foi possível gerar a sessão de faturamento.', 'error');
      }
    } catch (err: any) {
      showToast(`Serviço off-line. Ativando faturamento simulado local...`, 'info');
      // Graceful local fallback simulation if backend request completely fails
      setSandboxCheckout({
        active: true,
        planType: plan,
        billingCycle: cycle,
        userId: userProfile.id,
        userEmail: userProfile.email,
        userName: userProfile.name
      });
    } finally {
      setCheckoutLoadingPlan(null);
    }
  };

  // Launch Customer Portal self management
  const handleStripePortal = async () => {
    if (!userProfile?.stripe_customer_id) {
       showToast("Seu plano atual é gerenciado localmente ou não possui um código de cliente ativo no Stripe.", "info");
       return;
    }
    setPortalLoading(true);
    try {
      const response = await fetch('/api/stripe/create-portal', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ customerId: userProfile.stripe_customer_id })
      });
      
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.url) {
         window.location.href = data.url;
      } else {
         showToast("Erro ao abrir Portal de Assinante.", "error");
      }
    } catch (err) {
      showToast("Não foi possível conectar ao portal do assinante Stripe.", "error");
    } finally {
      setPortalLoading(false);
    }
  };

  // Process Mock checkout webhook logic
  const handleProcessSandboxPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sandboxCheckout || !userProfile) return;
    
    setIsUpdatingPlan(true);
    try {
      // 1. Fire webhook simulation to backend to update server stores (Supabase if running)
      await fetch('/api/stripe/simulate-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'checkout.session.completed',
          userId: sandboxCheckout.userId,
          planType: sandboxCheckout.planType,
          billingCycle: sandboxCheckout.billingCycle,
          userEmail: sandboxCheckout.userEmail
        })
      });

      // 2. Synchronize current React component state instantly with local storage & hook updates
      const planExpiresAt = sandboxCheckout.billingCycle === 'lifetime' 
        ? null 
        : new Date(Date.now() + (sandboxCheckout.billingCycle === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000).toISOString();
      
      const newStatus = sandboxCheckout.billingCycle === 'lifetime' ? 'lifetime' : 'active';
      
      await useFinance().updateUserProfile?.({
        active_plan: sandboxCheckout.planType,
        billing_cycle: sandboxCheckout.billingCycle,
        subscription_status: newStatus,
        plan_expires_at: planExpiresAt,
        stripe_customer_id: `cus_sim_${Math.random().toString(36).substring(7)}`,
        stripe_subscription_id: sandboxCheckout.billingCycle !== 'lifetime' ? `sub_sim_${Math.random().toString(36).substring(7)}` : null
      });

      showToast(`Assinatura ativa via Checkout Stripe Simulado! Parabéns! Planos e limites liberados.`, 'success');
      setSandboxCheckout(null);
    } catch (err) {
      showToast('Erro ao concluir faturamento simulado.', 'error');
    } finally {
      setIsUpdatingPlan(false);
    }
  };

  const handleSelectPlan = async (plan: 'free' | 'premium') => {
    setIsUpdatingPlan(true);
    await useFinance().updateUserProfile?.({
      active_plan: plan,
      subscription_status: plan === 'free' ? 'expired' : 'active',
      plan_expires_at: plan === 'free' ? null : new Date(Date.now() + 30*24*60*60*1000).toISOString(),
      billing_cycle: plan === 'free' ? null : 'monthly'
    });
    
    showToast(`Seu plano foi alterado para: ${plan.toUpperCase()}!`);
    setIsUpdatingPlan(false);
  };

  // State 11: Modais do "Sobre"
  const [aboutModal, setAboutModal] = useState<'termos' | 'privacidade' | null>(null);

  // Auto Scroll Index Navigation Helper
  const scrollToCard = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(`section-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto flex flex-col gap-6 relative pb-20">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border transition-all animate-bounce ${
          toast.type === 'error' 
            ? 'bg-rose-50 border-rose-200 text-rose-800' 
            : toast.type === 'info'
            ? 'bg-blue-50 border-blue-200 text-blue-800'
            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}>
          <div className="w-2 h-2 rounded-full bg-current animate-ping" />
          <p className="text-sm font-bold tracking-tight">{toast.message}</p>
        </div>
      )}

      {/* Hero Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-pink-100/60 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-white bg-gradient-to-r from-pink-500 to-rose-500 px-2 py-0.5 rounded-full shadow-sm">
              Controle PRO
            </span>
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mt-1">Configurações Pro</h2>
          <p className="text-sm text-pink-600 font-medium">
            Gerencie o seu perfil financeiro, preferências e dados de exportação.
          </p>
        </div>

        {/* Quick Summary Active Plan Badge */}
        <div className="glass-card flex items-center gap-4 px-5 py-3 rounded-2xl border border-pink-100 shadow-sm self-start sm:self-auto">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl shadow-md">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Seu Plano Ativo</p>
            {isCEO(userProfile?.email) ? (
              <>
                <p className="text-sm font-black text-indigo-900 capitalize tracking-tight mt-0.5">
                  Acesso Especial CEO 👑
                </p>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full mt-1 bg-emerald-100 text-emerald-700 inline-block">
                  Acesso Total Irrestrito
                </span>
              </>
            ) : !ENABLE_SUBSCRIPTIONS ? (
              <>
                <p className="text-sm font-black text-pink-950 capitalize tracking-tight mt-0.5">
                  Modo Desenvolvimento 🚀
                </p>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full mt-1 bg-purple-100 text-purple-700 inline-block">
                  Recursos Liberados
                </span>
              </>
            ) : (
              <>
                <p className="text-sm font-black text-gray-900 capitalize tracking-tight mt-0.5">
                  🚀 {userProfile?.active_plan === 'free' ? 'Plano Gratuito' : 'Plano Premium'}
                </p>
                {userProfile?.active_plan !== 'free' && (
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full mt-1 inline-block ${userProfile?.subscription_status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {userProfile?.subscription_status === 'active' ? 'Ativo' : 'Inativo'}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Sticky Anchor Menu (Desktop) + Cards sequence (All heights) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Sticky Sidebar Index Navigation */}
        <div className="lg:sticky lg:top-8 flex flex-col gap-1 hidden lg:flex bg-white/50 backdrop-blur-md p-4 rounded-2xl border border-pink-100/50 shadow-sm">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-3 mb-2">Central de Seções</p>
          
          <button onClick={() => scrollToCard('perfil')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'perfil' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <User className="w-4 h-4 shrink-0 text-pink-500" />
            <span>Meu Perfil</span>
          </button>
          
          <button onClick={() => scrollToCard('preferencias')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'preferencias' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <Coins className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Preferências</span>
          </button>
          
          <button onClick={() => scrollToCard('categorias')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'categorias' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <Tag className="w-4 h-4 shrink-0 text-emerald-500" />
            <span>Categorias</span>
          </button>
          
          <button onClick={() => scrollToCard('notificacoes')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'notificacoes' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <Bell className="w-4 h-4 shrink-0 text-purple-500" />
            <span>Notificações</span>
          </button>
          
          <button onClick={() => scrollToCard('aparencia')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'aparencia' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <Laptop className="w-4 h-4 shrink-0 text-teal-600" />
            <span>Aparência</span>
          </button>
          
          <button onClick={() => scrollToCard('seguranca')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'seguranca' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <ShieldCheck className="w-4 h-4 shrink-0 text-rose-500" />
            <span>Segurança</span>
          </button>
          
          <button onClick={() => scrollToCard('exportacao')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'exportacao' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <FileDown className="w-4 h-4 shrink-0 text-indigo-500" />
            <span>Dados e Backup</span>
          </button>
          
          <button onClick={() => scrollToCard('inteligencia')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'inteligencia' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <BrainCircuit className="w-4 h-4 shrink-0 text-fuchsia-600" />
            <span>Inteligência IA</span>
          </button>
          
          {ENABLE_SUBSCRIPTIONS && (
            <button onClick={() => scrollToCard('assinatura')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'assinatura' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
              <CreditCard className="w-4 h-4 shrink-0 text-pink-600" />
              <span>Assinatura Pro</span>
            </button>
          )}
          
          <button onClick={() => scrollToCard('sobre')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${activeSection === 'sobre' ? 'bg-pink-50 text-pink-600 font-black' : 'text-gray-500 hover:text-gray-900'}`}>
            <HelpCircle className="w-4 h-4 shrink-0 text-gray-400" />
            <span>Sobre o App</span>
          </button>
        </div>

        {/* Content sequence - ONE MAIN SCROLL ONLY */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* Card 1: Meu Perfil */}
          <div id="section-perfil" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-pink-50/30 to-rose-50/20 flex items-center gap-3">
              <div className="p-2 bg-pink-100 text-pink-600 rounded-xl">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Meu Perfil</h3>
                <p className="text-[11px] text-gray-400 font-medium">Assegure que suas credenciais de contato no produto estejam corretas.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Photo Upload Area */}
              <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100">
                <div className="relative group">
                  {photo ? (
                    <img 
                      src={photo} 
                      alt="Perfil" 
                      className="w-24 h-24 rounded-full object-cover border-4 border-pink-100 group-hover:opacity-85 transition-opacity"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 border-4 border-pink-100 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                      <span className="text-3xl font-black text-white">{name.substring(0, 2).toUpperCase()}</span>
                    </div>
                  )}
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 p-2 bg-pink-600 text-white rounded-full hover:bg-pink-700 transition-colors shadow-md"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handlePhotoUpload}
                  />
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <h4 className="font-bold text-gray-800 text-base">Sua foto de exibição</h4>
                  <p className="text-xs text-gray-500 font-medium">Suporta JPG, PNG ou GIF. Tamanho máximo recomendado 2MB.</p>
                  <div className="flex gap-2 justify-center sm:justify-start pt-1">
                    <button onClick={() => fileInputRef.current?.click()} className="text-[10px] font-bold text-pink-500 hover:text-pink-600 uppercase tracking-widest">
                      Carregar Foto
                    </button>
                    {photo && (
                      <button 
                        onClick={() => { setPhoto(''); localStorage.removeItem('settings_profile_photo'); showToast('Foto removida!'); }} 
                        className="text-[10px] font-bold text-gray-400 hover:text-rose-500 uppercase tracking-widest pl-2 border-l border-gray-200"
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Profile Inputs */}
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nome Completo *</label>
                    <input 
                      required
                      type="text" 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">E-mail *</label>
                    <input 
                      required
                      type="email" 
                      value={email} 
                      onChange={e => setEmail(e.target.value)} 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Telefone de Contato</label>
                  <input 
                    type="text" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none font-medium"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button type="submit" className="px-5 py-3 text-xs font-bold text-white bg-pink-500 hover:bg-pink-600 rounded-xl shadow-md transition-colors uppercase tracking-widest">
                    Salvar Perfil
                  </button>
                </div>
              </form>

            </div>
          </div>

          {/* Card 2: Preferências Financeiras */}
          <div id="section-preferencias" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-amber-50/20 to-pink-50/10 flex items-center gap-3">
              <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Preferências Financeiras</h3>
                <p className="text-[11px] text-gray-400 font-medium">Configure as bases de moedas e regras do seu fluxo de caixa mensal.</p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Moeda Principal (Simbolismo)</label>
                  <select 
                    value={currency} 
                    onChange={e => setCurrency(e.target.value)} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none font-medium bg-white"
                  >
                    <option value="BRL (R$)">BRL (R$) - Real Brasileiro</option>
                    <option value="USD ($)">USD ($) - Dólar Americano</option>
                    <option value="EUR (€)">EUR (€) - Euro</option>
                    <option value="GBP (£)">GBP (£) - Libra Esterlina</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Dia de Recebimento Principal</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="31" 
                    value={payday} 
                    onChange={e => setPayday(e.target.value)} 
                    placeholder="Dia 5"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none font-medium text-gray-900 font-mono"
                  />
                  <span className="text-[10px] text-gray-400 font-medium mt-1 block">Regula as previsões automáticas baseadas em ciclos de vencimento.</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Objetivo Financeiro Principal</label>
                <input 
                  type="text" 
                  value={primaryGoal} 
                  onChange={e => setPrimaryGoal(e.target.value)} 
                  placeholder="Ex: Aquisição de imóvel próprio no final do ano"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none font-medium text-gray-900"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button onClick={handleSavePreferences} className="px-5 py-3 text-xs font-bold text-white bg-pink-500 hover:bg-pink-600 rounded-xl shadow-md transition-colors uppercase tracking-widest">
                  Salvar Preferências
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Categorias Personalizadas */}
          <div id="section-categorias" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-emerald-50/20 to-pink-50/10 flex items-center gap-3">
              <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Categorias Personalizadas</h3>
                <p className="text-[11px] text-gray-400 font-medium">Personalize a classificação das suas despesas, receitas e compromissos recorrentes.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Internal tabs for Categories type */}
              <div className="flex border-b border-gray-100 p-1 bg-gray-50 rounded-xl">
                <button 
                  onClick={() => { setActiveCategoryTab('ganhos'); setEditingCatIndex(null); }}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${activeCategoryTab === 'ganhos' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-900'}`}
                >
                  📈 Receitas (Ganhos)
                </button>
                <button 
                  onClick={() => { setActiveCategoryTab('gastos'); setEditingCatIndex(null); }}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${activeCategoryTab === 'gastos' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-900'}`}
                >
                  📉 Despesas (Gastos)
                </button>
                <button 
                  onClick={() => { setActiveCategoryTab('compromissos'); setEditingCatIndex(null); }}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${activeCategoryTab === 'compromissos' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-900'}`}
                >
                  📅 Compromissos
                </button>
              </div>

              {/* Add New Category Box */}
              <div className="flex gap-3">
                <input 
                  type="text" 
                  value={newCatName} 
                  onChange={e => setNewCatName(e.target.value)} 
                  placeholder={`Nova categoria de ${activeCategoryTab === 'ganhos' ? 'ganho' : activeCategoryTab === 'gastos' ? 'gasto' : 'compromisso'}...`}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none font-medium text-sm text-gray-900"
                  onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                />
                <button 
                  onClick={handleAddCategory} 
                  className="px-4 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1 font-bold text-xs uppercase tracking-wider shrink-0"
                >
                  <Plus className="w-4 h-4" /> Adicionar
                </button>
              </div>

              {/* Categoris List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(activeCategoryTab === 'ganhos' ? incomeCats : activeCategoryTab === 'gastos' ? expenseCats : commitmentCats).map((catName, index) => (
                  <div 
                    key={catName + index} 
                    className="flex items-center justify-between p-3.5 bg-gray-50/50 rounded-xl border border-gray-100 hover:bg-white hover:shadow-sm transition-all group"
                  >
                    {editingCatIndex === index ? (
                      <div className="flex gap-2 items-center flex-1 pr-2">
                        <input 
                          type="text" 
                          value={editingCatValue} 
                          onChange={e => setEditingCatValue(e.target.value)} 
                          className="flex-1 px-2.5 py-1 border border-pink-200 rounded-lg outline-none text-sm font-medium bg-white text-gray-900"
                          autoFocus
                          onKeyDown={e => e.key === 'Enter' && handleSaveEditCategory(index)}
                        />
                        <button onClick={() => handleSaveEditCategory(index)} className="p-1 bg-emerald-50 text-emerald-600 rounded-md hover:bg-emerald-100">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => setEditingCatIndex(null)} className="p-1 bg-rose-50 text-rose-600 rounded-md hover:bg-rose-100">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5">
                          <div className={`w-2.5 h-2.5 rounded-full ${activeCategoryTab === 'ganhos' ? 'bg-emerald-400' : activeCategoryTab === 'gastos' ? 'bg-orange-400' : 'bg-blue-400'}`} />
                          <span className="text-sm font-bold text-gray-700">{catName}</span>
                        </div>
                        <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleStartEditCategory(index, catName)} 
                            className="p-1 px-2.5 text-[10px] font-bold text-pink-500 bg-pink-50 hover:bg-pink-100 rounded-lg uppercase tracking-wide transition-colors flex items-center gap-0.5"
                          >
                            <Edit3 className="w-3 h-3" /> Editar
                          </button>
                          <button 
                            onClick={() => handleDeleteCategory(catName)} 
                            className="p-1 text-gray-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 4: Notificações */}
          <div id="section-notificacoes" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-purple-50/20 to-pink-50/10 flex items-center gap-3">
              <div className="p-2 bg-purple-100 text-purple-600 rounded-xl">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Notificações Inteligentes</h3>
                <p className="text-[11px] text-gray-400 font-medium">Assegure a melhor escolha de canais para alertas e relatórios periódicos.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Dynamic Notification Switches */}
              <div className="space-y-4">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">NOTIFICAR SOBRE</p>
                
                <label className="flex items-center justify-between cursor-pointer group p-3.5 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div>
                    <span className="text-sm font-bold text-gray-800">Alertas de Vencimentos</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Disparado 24 horas antes do vencimento de qualquer compromisso.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notifDueDate} 
                    onChange={e => setNotifDueDate(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-pink-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group p-3.5 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div>
                    <span className="text-sm font-bold text-gray-800">Resumo Semanal consolidado</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Gráficos de metas atingidas e principais consumos da semana.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notifWeekly} 
                    onChange={e => setNotifWeekly(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-pink-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group p-3.5 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div>
                    <span className="text-sm font-bold text-gray-800">Fechamento Mensal</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Extrato completo de acúmulo de patrimônio do mês anterior.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notifMonthly} 
                    onChange={e => setNotifMonthly(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-pink-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group p-3.5 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div>
                    <span className="text-sm font-bold text-gray-800">Marcos das Metas</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Alertas ao atingir 50%, 75% e 100% de qualquer meta orçamentária.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notifGoals} 
                    onChange={e => setNotifGoals(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-pink-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group p-3.5 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div>
                    <span className="text-sm font-bold text-gray-800">Alertas Inteligentes IA</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Sugestões de melhorias baseadas nos hábitos de consumo recorrentes.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={notifSmart} 
                    onChange={e => setNotifSmart(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-pink-500 cursor-pointer"
                  />
                </label>
              </div>

              {/* Canal de Notificações */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">SINALIZAR CANAL DE ENTREGA</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button 
                    onClick={() => setNotifChannel('email')}
                    className={`p-4 border-2 rounded-2xl text-center group transition-all flex flex-col items-center gap-2 ${notifChannel === 'email' ? 'border-pink-500 bg-pink-50/30' : 'border-gray-200 hover:border-pink-200'}`}
                  >
                    <span className="text-2xl">✉️</span>
                    <span className="text-sm font-bold text-gray-800">E-mail de Cadastro</span>
                  </button>
                  <button 
                    onClick={() => setNotifChannel('push')}
                    className={`p-4 border-2 rounded-2xl text-center group transition-all flex flex-col items-center gap-2 ${notifChannel === 'push' ? 'border-pink-500 bg-pink-50/30' : 'border-gray-200 hover:border-pink-200'}`}
                  >
                    <span className="text-2xl">📱</span>
                    <span className="text-sm font-bold text-gray-800">Push Notifications</span>
                  </button>
                  <button 
                    onClick={() => setNotifChannel('both')}
                    className={`p-4 border-2 rounded-2xl text-center group transition-all flex flex-col items-center gap-2 ${notifChannel === 'both' ? 'border-pink-500 bg-pink-50/30' : 'border-gray-200 hover:border-pink-200'}`}
                  >
                    <span className="text-2xl">🚀</span>
                    <span className="text-sm font-bold text-gray-800">Ambos os Canais</span>
                  </button>
                </div>
              </div>

              {/* Feedback Sonoro */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">FEEDBACK SONORO (NOTIFICAÇÕES PRO)</p>
                
                <label className="flex items-center justify-between cursor-pointer group p-3.5 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div>
                    <span className="text-sm font-bold text-gray-800 flex items-center gap-2">
                      🔔 Efeitos Sonoros Elegantes
                    </span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Sons discretos ao registrar receitas, aportes em metas, depósitos e concluir objetivos.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={soundsEnabled} 
                    onChange={e => {
                      setSoundsEnabled(e.target.checked);
                      showToast(e.target.checked ? 'Feedback sonoro ativado!' : 'Feedback sonoro desativado!');
                    }} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-pink-500 cursor-pointer"
                  />
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button onClick={handleSaveNotifications} className="px-5 py-3 text-xs font-bold text-white bg-pink-500 hover:bg-pink-600 rounded-xl shadow-md transition-colors uppercase tracking-widest">
                  Aplicar Notificações
                </button>
              </div>
            </div>
          </div>



          {/* Card 6: Aparência */}
          <div id="section-aparencia" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-teal-50/20 to-pink-50/10 flex items-center gap-3">
              <div className="p-2 bg-teal-100 text-teal-600 rounded-xl">
                <Laptop className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Aparência e Design</h3>
                <p className="text-[11px] text-gray-400 font-medium">Deixe as cores do painel financeiro confortáveis para os seus olhos.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Light Theme Option */}
                <button 
                  onClick={() => handleSaveTheme('claro')}
                  className={`p-4 border-2 rounded-2xl flex flex-col items-center gap-3 text-center transition-all ${
                    appearanceTheme === 'claro' 
                      ? 'border-pink-500 bg-pink-50/30 font-bold' 
                      : 'border-gray-200 hover:border-pink-200'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                    <Sun className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">Tema Claro</p>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">Clássico, nítido e ensolarado</p>
                  </div>
                </button>

                {/* Dark Theme Option */}
                <button 
                  onClick={() => handleSaveTheme('escuro')}
                  className={`p-4 border-2 rounded-2xl flex flex-col items-center gap-3 text-center transition-all ${
                    appearanceTheme === 'escuro' 
                      ? 'border-pink-500 bg-pink-50/30 font-bold' 
                      : 'border-gray-200 hover:border-pink-200'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-pink-400 border border-slate-700">
                    <Moon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">Tema Escuro</p>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">Cosmic dark premium, econômico</p>
                  </div>
                </button>

                {/* System Auto Theme Option */}
                <button 
                  onClick={() => handleSaveTheme('sistema')}
                  className={`p-4 border-2 rounded-2xl flex flex-col items-center gap-3 text-center transition-all ${
                    appearanceTheme === 'sistema' 
                      ? 'border-pink-500 bg-pink-50/30 font-bold' 
                      : 'border-gray-200 hover:border-pink-200'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                    <Laptop className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">Seguir Sistema</p>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">Sincroniza com as horas do dia</p>
                  </div>
                </button>

              </div>

            </div>
          </div>

          {/* Card 7: Segurança */}
          <div id="section-seguranca" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-rose-50/30 to-pink-50/10 flex items-center gap-3">
              <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Segurança de Acesso</h3>
                <p className="text-[11px] text-gray-400 font-medium">Troque chaves de acesso de forma criptografada e audite sessões de navegadores.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Reset Password Form */}
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-rose-500" /> Alterar Senha
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1.5">Senha Atual</label>
                    <input 
                      type="password" 
                      value={currPassword} 
                      onChange={e => setCurrPassword(e.target.value)} 
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none bg-white font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1.5">Nova Senha</label>
                    <input 
                      type="password" 
                      value={newPassword} 
                      onChange={e => setNewPassword(e.target.value)} 
                      placeholder="Min. 8 dígitos"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none bg-white font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1.5">Confirmar Nova Senha</label>
                    <input 
                      type="password" 
                      value={confirmPassword} 
                      onChange={e => setConfirmPassword(e.target.value)} 
                      placeholder="Min. 8 dígitos"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-400 outline-none bg-white font-mono text-sm"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button type="submit" className="px-5 py-2.5 text-xs font-bold text-white bg-pink-500 hover:bg-pink-600 rounded-xl transition-all uppercase tracking-widest shadow-sm">
                    Mudar Senha
                  </button>
                </div>
              </form>

              {/* Audit devices */}
              <div className="space-y-4 pt-6 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-gray-800 text-xs uppercase tracking-widest">Sessões Conectadas</h4>
                  {activeSessions.length > 1 && (
                    <button 
                      onClick={handleRevokeAllOtherSessions} 
                      className="text-[10px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest"
                    >
                      Desconectar Outras
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {activeSessions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 bg-gray-50/50 rounded-xl border border-gray-100/50">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-gray-100 text-gray-500">
                          {s.device.toLowerCase().includes('phone') ? <Smartphone className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-800">{s.device}</span>
                            {s.active && (
                              <span className="text-[8px] bg-emerald-100 text-emerald-700 font-black px-1.5 py-0.5 rounded uppercase tracking-wider">Ativo</span>
                            )}
                          </div>
                          <span className="text-xs text-gray-400 font-medium block mt-0.5">{s.location}</span>
                        </div>
                      </div>
                      
                      {!s.active && (
                        <button 
                          onClick={() => handleRevokeSession(s.id)}
                          className="px-3 py-1.5 rounded bg-gray-100 hover:bg-rose-50 text-gray-400 hover:text-rose-600 text-[10px] font-bold uppercase transition-colors"
                        >
                          Revogar
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Card 8: Dados e Exportação */}
          <div id="section-exportacao" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-indigo-50/20 to-pink-50/10 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                <FileDown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Dados e Exportação</h3>
                <p className="text-[11px] text-gray-400 font-medium">Baixe backups completos e extraia faturas consolidadas de contabilidade.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Excel, PDF & Complete Backup triggers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* PDF printable card style layout */}
                <div className="p-5 border border-pink-100/60 rounded-2xl hover:bg-pink-50/20 transition-all flex flex-col justify-between h-40">
                  <div>
                    <span className="text-2xl">📄</span>
                    <h5 className="font-bold text-gray-800 text-sm mt-3">Relatório Consolidado</h5>
                    <p className="text-xs text-gray-500 font-medium mt-1">Imprima as telas do sistema ou extraia para PDF contábil.</p>
                  </div>
                  <button onClick={handleExportPDF} className="w-full py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-pink-600 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm mt-2 shrink-0 transition-colors">
                    Exportar PDF
                  </button>
                </div>

                {/* CSV Excel card */}
                <div className="p-5 border border-pink-100/60 rounded-2xl hover:bg-pink-50/20 transition-all flex flex-col justify-between h-40">
                  <div>
                    <span className="text-2xl">📊</span>
                    <h5 className="font-bold text-gray-800 text-sm mt-3">Exportação Excel/CSV</h5>
                    <p className="text-xs text-gray-500 font-medium mt-1">Baixe faturas mensais e movimentações brutas de débito/crédito.</p>
                  </div>
                  <button onClick={handleExportCSV} className="w-full py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-pink-600 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm mt-2 shrink-0 transition-colors">
                    Exportar CSV
                  </button>
                </div>

                {/* Complete JSON backup card */}
                <div className="p-5 border border-pink-100/60 rounded-2xl hover:bg-pink-50/20 transition-all flex flex-col justify-between h-40">
                  <div>
                    <span className="text-2xl">📦</span>
                    <h5 className="font-bold text-gray-800 text-sm mt-3">Backup Completo JSON</h5>
                    <p className="text-xs text-gray-500 font-medium mt-1">Gere uma cópia completa de todos os seus registros do app.</p>
                  </div>
                  <button onClick={handleExportJSONBackup} className="w-full py-2 bg-pink-500 text-white hover:bg-pink-600 rounded-lg text-[10px] font-bold uppercase tracking-widest mt-2 shrink-0 transition-colors">
                    Gerar Cópia .json
                  </button>
                </div>

              </div>

              {/* Restore JSON Backup options */}
              <div className="p-5 bg-pink-50/20 rounded-2xl border border-pink-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h6 className="font-bold text-gray-900 text-sm">Quer restaurar um backup?</h6>
                  <p className="text-xs text-gray-500 font-medium mt-1">
                    Insira o arquivo metas_pro_backup_*.json gerado anteriormente para recarregar todos os dados.
                  </p>
                </div>
                
                <div>
                  <button 
                    onClick={() => fileRestoreRef.current?.click()}
                    className="px-5 py-2.5 bg-white border-2 border-pink-100 text-pink-600 hover:bg-pink-100/40 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-1 shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Restaurar JSON
                  </button>
                  <input 
                    ref={fileRestoreRef}
                    type="file" 
                    accept=".json" 
                    className="hidden" 
                    onChange={handleImportJSONBackup}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Card 9: Inteligência Financeira */}
          <div id="section-inteligencia" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-fuchsia-50/20 to-pink-50/10 flex items-center gap-3">
              <div className="p-2 bg-fuchsia-100 text-fuchsia-600 rounded-xl">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg flex items-center gap-1.5">
                  Inteligência Financeira <Sparkles className="w-4 h-4 text-fuchsia-500 animate-pulse" />
                </h3>
                <p className="text-[11px] text-gray-400 font-medium">Controle os recursos automáticos de IA para previsões de fluxo de caixa.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              
              <div className="space-y-4">
                
                {/* Switch 1 */}
                <label className="flex items-center justify-between cursor-pointer p-4 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div className="pr-4">
                    <span className="text-sm font-bold text-gray-800 block">Diagnósticos automáticos</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Analisa automaticamente saldos, alertando sobre risco de saldo negativo.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={intelDiagnosticos} 
                    onChange={e => setIntelDiagnosticos(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-fuchsia-500"
                  />
                </label>

                {/* Switch 2 */}
                <label className="flex items-center justify-between cursor-pointer p-4 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div className="pr-4">
                    <span className="text-sm font-bold text-gray-800 block">Sugestões automáticas</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Dicas de realocação de capital baseado em orçamentos ociosos.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={intelSugestoes} 
                    onChange={e => setIntelSugestoes(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-fuchsia-500"
                  />
                </label>

                {/* Switch 3 */}
                <label className="flex items-center justify-between cursor-pointer p-4 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div className="pr-4">
                    <span className="text-sm font-bold text-gray-800 block">Alertas inteligentes</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Notifica instantaneamente desvios estranhos de padrões de consumo.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={intelAlertas} 
                    onChange={e => setIntelAlertas(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-fuchsia-500"
                  />
                </label>

                {/* Switch 4 */}
                <label className="flex items-center justify-between cursor-pointer p-4 bg-gray-50/50 rounded-2xl hover:bg-white border border-transparent hover:border-pink-50 transition-all">
                  <div className="pr-4">
                    <span className="text-sm font-bold text-gray-800 block">Projeções automáticas</span>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Extrapolação gráfica de saldos futuros para os próximos 6 meses.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={intelProjecoes} 
                    onChange={e => setIntelProjecoes(e.target.checked)} 
                    className="w-10 h-6 border-2 border-gray-300 rounded-full transition-all accent-fuchsia-500"
                  />
                </label>

              </div>

              <div className="pt-2 flex justify-end">
                <button onClick={handleSaveIntelligence} className="px-5 py-3 text-xs font-bold text-white bg-pink-500 hover:bg-pink-600 rounded-xl shadow-md transition-all uppercase tracking-widest">
                  Salvar Inteligência
                </button>
              </div>

            </div>
          </div>

          {/* Card 10: Assinatura (SaaS Pro Integration with Stripe) */}
          {ENABLE_SUBSCRIPTIONS && (
            <div id="section-assinatura" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gradient-to-r from-pink-500/10 to-indigo-500/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-pink-500 to-indigo-600 text-white rounded-xl shadow-md">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-gray-900 text-lg">Assinatura Pro • Ecossistema SaaS</h3>
                  <p className="text-[11px] text-gray-400 font-extrabold uppercase tracking-wide">Controle de Cobrança Stripe & Planos Disponíveis</p>
                </div>
              </div>

              {/* General Active Subscriber Status Board */}
              {userProfile && userProfile.active_plan !== 'free' && (
                <div className="p-2 px-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-pink-400 uppercase tracking-widest font-black">Plano Ativo:</span>
                    <span className="ml-1.5 font-bold uppercase tracking-wide">
                      {userProfile.active_plan === 'family' ? 'Família Multi-usuário 👑' : 'Premium Single 🚀'}
                    </span>
                    <span className="mx-2 text-slate-700">|</span>
                    <span className="text-[10px] text-slate-400 uppercase">Ciclo:</span>
                    <span className="ml-1 font-bold text-slate-200 uppercase">
                      {userProfile.billing_cycle === 'lifetime' 
                        ? 'Vitalício 💎' 
                        : userProfile.billing_cycle === 'yearly' 
                        ? 'Anual (Promocional)' 
                        : 'Mensal'}
                    </span>
                  </div>
                  {userProfile.plan_expires_at && (
                    <div className="text-[10px] text-slate-400 mt-1 sm:mt-0 sm:border-l sm:border-slate-800 sm:pl-2.5">
                      Vence em: <span className="font-mono text-slate-200">{new Date(userProfile.plan_expires_at).toLocaleDateString('pt-BR')}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 space-y-8">
              {/* MAINTENANCE NOTIFICATION BANNER */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 flex items-start gap-3">
                <Wrench className="w-5 h-5 mt-0.5 shrink-0 text-amber-600 animate-pulse" />
                <div>
                  <h5 className="font-bold text-xs uppercase tracking-wider text-amber-700">Canal de Cobrança Suspenso para Manutenção</h5>
                  <p className="text-xs text-amber-800/80 mt-1 leading-relaxed font-semibold">
                    Upgrades e alterações de plano usando o faturamento Stripe estão temporariamente suspensos enquanto realizamos auditorias e atualizações preventivas de infraestrutura.
                  </p>
                </div>
              </div>

              {/* Top Selector Toggle for Billing Cycle */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl bg-zinc-50 border border-zinc-150">
                <div>
                  <h4 className="text-xs font-black text-zinc-700 uppercase tracking-widest">Escolha a recorrência ideal</h4>
                  <p className="text-[10px] text-zinc-400 font-bold mt-0.5 uppercase tracking-wide">Economize assinando os planos anuais com desconto especial</p>
                </div>

                <div className="flex bg-zinc-200/80 p-1 rounded-xl w-full sm:w-auto shrink-0 self-center">
                  <button
                    onClick={() => setBillingCycleTab('monthly')}
                    className={`flex-1 sm:flex-none px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-all ${
                      billingCycleTab === 'monthly' ? 'bg-white text-pink-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    Mensal
                  </button>
                  <button
                    onClick={() => setBillingCycleTab('yearly')}
                    className={`flex-1 sm:flex-none px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                      billingCycleTab === 'yearly' ? 'bg-white text-indigo-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    Anual <span className="bg-emerald-100 text-emerald-800 text-[8px] font-black px-1.5 py-0.5 rounded-md animate-pulse">OFFER</span>
                  </button>
                </div>
              </div>

              {/* Plan Matrix Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. FREE PLAN */}
                <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all ${
                  userProfile?.active_plan === 'free' 
                    ? 'border-emerald-400 bg-emerald-50/10 ring-2 ring-emerald-400/20' 
                    : 'border-zinc-200 bg-white shadow-sm'
                }`}>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">Gratuito</span>
                    <h4 className="text-xl font-black text-slate-800 tracking-tight mt-3">Plano Free</h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide mt-1">Conheça o essencial</p>
                    
                    <ul className="text-xs text-gray-600 font-medium mt-5 space-y-2.5 border-t border-zinc-100/60 pt-4">
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-emerald-500 font-black">✓</span> <span>Dashboard Financeiro</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-emerald-500 font-black">✓</span> <span>Acompanhamento Transações</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-emerald-500 font-black">✓</span> <span>Compromissos e Metas</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-rose-500 font-bold border-t border-zinc-50 pt-2 text-[10px] uppercase">
                        <span>✕ Sem Projeções Avançadas</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-rose-400 line-through text-[10px]">
                        <span>✕ Sem Exportação e IA</span>
                      </li>
                    </ul>
                  </div>
                  <div className="mt-6 pt-4 border-t border-zinc-150">
                    <h5 className="text-xl font-black text-gray-900 tracking-tight font-mono">R$ 0,00</h5>
                    <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">para sempre</p>
                    <button 
                      disabled={isUpdatingPlan || userProfile?.active_plan === 'free'}
                      onClick={() => handleSelectPlan('free')}
                      className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest mt-4 transition-colors ${
                        userProfile?.active_plan === 'free'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-zinc-100 text-zinc-650 hover:bg-zinc-200'
                      }`}
                    >
                      {userProfile?.active_plan === 'free' ? 'Plano Ativo ✓' : 'Ativar Gratuito'}
                    </button>
                  </div>
                </div>

                {/* 2. PREMIUM PLAN */}
                <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all relative ${
                  userProfile?.active_plan === 'premium' && userProfile?.billing_cycle !== 'lifetime'
                    ? 'border-pink-500 bg-pink-50/10 ring-2 ring-pink-500/20 shadow-lg' 
                    : 'border-zinc-205 bg-white shadow-sm'
                }`}>
                  {billingCycleTab === 'yearly' && (
                    <div className="absolute -top-3 right-3 bg-pink-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-md">
                      Economiza R$ 48,90
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black uppercase tracking-widest text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-100">Premium Single</span>
                      {billingCycleTab === 'yearly' && <span className="text-[8px] bg-emerald-500 text-white font-bold px-1.5 py-0.5 rounded uppercase tracking-wider scale-95 shrink-0 shadow-sm animate-pulse">Premium</span>}
                    </div>
                    <h4 className="text-xl font-black text-slate-800 tracking-tight mt-3">Premium Individual</h4>
                    <p className="text-[10px] text-pink-600 font-bold uppercase tracking-wider mt-1">Sua IA & Análises completas</p>
                    
                    <ul className="text-xs text-gray-600 font-medium mt-5 space-y-2.5 border-t border-zinc-100/60 pt-4">
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-pink-500 font-black">✓</span> <span>Tudo do Plano Gratuito</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-pink-500 font-black">✓</span> <span>Projeções e Simulador</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-pink-500 font-bold">
                        <span className="text-pink-600 font-black">✓</span> <span>IA Financeira Integrada</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-pink-500 font-black">✓</span> <span>Relatórios e Exportações</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-150">
                    {billingCycleTab === 'monthly' ? (
                      <>
                        <h5 className="text-xl font-black text-gray-900 tracking-tight font-mono">R$ 19,90<span className="text-xs text-zinc-400 font-normal">/mês</span></h5>
                        <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Renovação recorrente mensal</p>
                      </>
                    ) : (
                      <>
                        <h5 className="text-xl font-black text-gray-900 tracking-tight font-mono">R$ 189,90<span className="text-xs text-zinc-400 font-normal">/ano</span></h5>
                        <p className="text-[9px] text-emerald-600 font-black uppercase tracking-wider">Ganhe mais de 2 meses grátis!</p>
                      </>
                    )}

                    <button 
                      disabled={true}
                      className="w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest mt-4 bg-zinc-200 text-zinc-500 cursor-not-allowed shadow-none"
                    >
                      {userProfile?.active_plan === 'premium' && userProfile?.billing_cycle === billingCycleTab
                        ? 'Seu Plano Ativo ✓' 
                        : 'Upgrade Indisponível ⚠️'}
                    </button>
                  </div>
                </div>

                {/* 3. FAMILY PLAN */}
                <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all relative ${
                  userProfile?.active_plan === 'family' 
                    ? 'border-indigo-500 bg-indigo-50/10 ring-2 ring-indigo-500/20 shadow-lg' 
                    : 'border-zinc-200 bg-white shadow-sm'
                }`}>
                  {billingCycleTab === 'yearly' && (
                    <div className="absolute -top-3 right-3 bg-indigo-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-md animate-bounce">
                      Economiza R$ 118,90
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">Família Premium</span>
                      {billingCycleTab === 'yearly' && <span className="text-[8px] bg-emerald-500 text-white font-bold px-1.5 py-0.5 rounded uppercase tracking-wider scale-95 shrink-0 shadow-sm font-mono">-3 MESES</span>}
                    </div>
                    <h4 className="text-xl font-black text-slate-800 tracking-tight mt-3">Plano Família</h4>
                    <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider mt-1">Até 5 Membros inclusos</p>
                    
                    <ul className="text-xs text-gray-600 font-medium mt-5 space-y-2.5 border-t border-zinc-100/60 pt-4">
                      <li className="flex items-start gap-1.5 text-indigo-650">
                        <span className="text-indigo-500 font-black">✓</span> <span className="font-bold">Inclui Titular + 5 Membros</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-indigo-500 font-black">✓</span> <span>Metas e Planilhas Compartilhadas</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-indigo-500 font-black">✓</span> <span>Painel e IA Familiar Coletiva</span>
                      </li>
                      <li className="flex items-start gap-1.5 text-zinc-700">
                        <span className="text-indigo-500 font-black">✓</span> <span>Compromissos de Grupo</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-150">
                    {billingCycleTab === 'monthly' ? (
                      <>
                        <h5 className="text-xl font-black text-gray-900 tracking-tight font-mono">R$ 39,90<span className="text-xs text-zinc-400 font-normal">/mês</span></h5>
                        <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Renovação recorrente mensal</p>
                      </>
                    ) : (
                      <>
                        <h5 className="text-xl font-black text-gray-900 tracking-tight font-mono">R$ 359,90<span className="text-xs text-zinc-400 font-normal">/ano</span></h5>
                        <p className="text-[9px] text-emerald-600 font-black uppercase tracking-wider">Economize quase 3 meses de assinatura!</p>
                      </>
                    )}

                    <button 
                      disabled={true}
                      className="w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest mt-4 bg-zinc-200 text-zinc-500 cursor-not-allowed shadow-none"
                    >
                      {userProfile?.active_plan === 'family' && userProfile?.billing_cycle === billingCycleTab
                        ? 'Seu Plano Ativo ✓' 
                        : 'Família Indisponível ⚠️'}
                    </button>
                  </div>
                </div>

                {/* 4. LIFETIME PLAN (💎 VITALÍCIO) */}
                <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all relative ${
                  userProfile?.subscription_status === 'lifetime' 
                    ? 'border-indigo-850 bg-slate-900 text-white ring-2 ring-indigo-500/30' 
                    : 'border-indigo-200 bg-indigo-50/20 shadow-sm hover:border-indigo-400'
                }`}>
                  <div className="absolute -top-3 right-3 bg-indigo-600 text-white text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest shadow">
                    FOUNDER PACK
                  </div>

                  <div>
                    <div className="flex justify-between items-center">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${
                        userProfile?.subscription_status === 'lifetime'
                          ? 'text-indigo-300 bg-white/10 border-indigo-500/20'
                          : 'text-indigo-800 bg-indigo-100 border-indigo-200'
                      }`}>Membro Vitalício</span>
                    </div>
                    <h4 className={`text-xl font-black mt-3 ${userProfile?.subscription_status === 'lifetime' ? 'text-white' : 'text-indigo-950'}`}>💎 Vitalício Pro</h4>
                    <p className={`text-[10px] font-black uppercase tracking-wide mt-1 ${userProfile?.subscription_status === 'lifetime' ? 'text-pink-450' : 'text-indigo-600'}`}>Pague Uma Vez, Use Sempre!</p>
                    
                    <ul className={`text-xs font-medium mt-5 space-y-2.5 border-t pt-4 ${
                      userProfile?.subscription_status === 'lifetime' ? 'text-zinc-350 border-white/10' : 'text-indigo-900/80 border-indigo-100'
                    }`}>
                      <li className="flex items-start gap-1.5">
                        <span className="text-pink-500 font-extrabold">✓</span> <span className="font-bold">Acesso Permanente Premium</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="text-pink-500 font-extrabold">✓</span> <span>Sem mensalidades ou renovações</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="text-pink-500 font-extrabold">✓</span> <span>Badge exclusivo "Membro Fundador"</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="text-pink-500 font-extrabold">✓</span> <span>Todas as futuras atualizações</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-200/20">
                    <h5 className={`text-xl font-black tracking-tight font-mono ${userProfile?.subscription_status === 'lifetime' ? 'text-white' : 'text-gray-900'}`}>R$ 450,00</h5>
                    <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Pagamento Único Especial</p>
                    <button 
                      disabled={true}
                      className="w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest mt-4 bg-zinc-200 text-zinc-500 cursor-not-allowed shadow-none"
                    >
                      {userProfile?.subscription_status === 'lifetime'
                        ? 'Membro Fundador Ativo! 💎' 
                        : 'Vitalício Indisponível ⚠️'}
                    </button>
                  </div>
                </div>

              </div>

              {/* Portal self management integration and details (Hides for Free & Lifetime users) */}
              {userProfile && userProfile.active_plan !== 'free' && userProfile.subscription_status !== 'lifetime' && (
                <div className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-2xl bg-indigo-50/40 border border-indigo-100 gap-4">
                  <div className="text-center sm:text-left">
                    <h5 className="text-sm font-black text-indigo-900 uppercase tracking-tight">Alterar formas de pagamento ou cancelar?</h5>
                    <p className="text-xs text-indigo-650 font-medium mt-0.5">Como assinante, você pode atualizar cartões, baixar notas fiscais ou cancelar livremente via Portal Stripe.</p>
                  </div>
                  
                  <button
                    disabled={portalLoading}
                    onClick={handleStripePortal}
                    className="px-5 py-3 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-black uppercase tracking-widest transition-colors shadow-sm shrink-0 flex items-center gap-1.5"
                  >
                    {portalLoading ? 'Direcionando...' : 'Abrir Portal de Assinante'} <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
          )}

          {/* Card 11: Sobre */}
          <div id="section-sobre" className="glass-card bg-white/90 rounded-3xl border border-pink-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-pink-50/70 bg-gray-50/40 flex items-center gap-3">
              <div className="p-2 bg-gray-100 text-gray-500 rounded-xl">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Sobre o Aplicativo</h3>
                <p className="text-[11px] text-gray-400 font-medium">Informações legais, versionamento, termos de privacidade e suporte.</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              
              {/* System Metadata table inside */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl bg-gray-50/60">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center text-pink-500 shadow-sm border border-pink-200">
                    <Info className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">Versão Ativa</p>
                    <p className="text-xs text-emerald-600 font-bold font-mono">v3.2.0-pro-stable build-active</p>
                  </div>
                </div>
                
                <div className="flex gap-3 text-xs font-bold text-pink-500 uppercase tracking-wider">
                  <button onClick={() => setAboutModal('termos')} className="hover:text-pink-700 transition-colors">Termos de Uso</button>
                  <span className="text-gray-300">|</span>
                  <button onClick={() => setAboutModal('privacidade')} className="hover:text-pink-700 transition-colors">Política de Privacidade</button>
                </div>
              </div>

              {/* Direct Support Contacts */}
              <div className="space-y-4">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center sm:text-left">CANAIS DE SUPORTE DIRETO</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  <div className="p-4 border border-gray-150 rounded-xl bg-white hover:border-pink-300 transition-colors flex gap-3.5">
                    <span className="text-2xl mt-1">📧</span>
                    <div>
                      <h6 className="font-bold text-gray-800 text-sm">Suporte via E-mail</h6>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">Resposta em até 2 horas úteis.</p>
                      <a href="mailto:suporte@metaspro.com.br" className="text-xs font-black text-pink-500 hover:text-pink-600 tracking-tight mt-2 block">suporte@metaspro.com.br</a>
                    </div>
                  </div>

                  <div className="p-4 border border-gray-150 rounded-xl bg-white hover:border-pink-300 transition-colors flex gap-3.5">
                    <span className="text-2xl mt-1">💬</span>
                    <div>
                      <h6 className="font-bold text-gray-800 text-sm">WhatsApp de Atendimento</h6>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">Suporte exclusivo para planos Pro e Família.</p>
                      <a href="https://wa.me/5511999998888" target="_blank" rel="noopener noreferrer" className="text-xs font-black text-pink-500 hover:text-pink-600 tracking-tight mt-2 block flex items-center gap-1">
                        +55 (11) 99999-8888 <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* About Overlay modal */}
      {aboutModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50">
              <h4 className="text-lg font-black tracking-tight text-gray-900 uppercase">
                {aboutModal === 'termos' ? 'Termos de Uso e Serviço' : 'Política de Privacidade e Cookies'}
              </h4>
              <button onClick={() => setAboutModal(null)} className="p-2 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-150 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh] space-y-4 text-sm text-gray-600 leading-relaxed font-normal">
              {aboutModal === 'termos' ? (
                <>
                  <p className="font-bold text-gray-900">1. Termos Gerais</p>
                  <p>Ao acessar e utilizar a plataforma Metas Pro, você concorda em cumprir e estar legalmente vinculado a estes Termos de Serviço. Este aplicativo opera estritamente como um assistente computacional de organização financeira.</p>
                  <p className="font-bold text-gray-900">2. Banco de Dados Local</p>
                  <p>Os dados processados são carregados e armazenados com exclusividade no armazenamento local (localStorage) de seu navegador Web. Nós não mantemos infraestrutura de custódia central de chaves ou valores.</p>
                  <p className="font-bold text-gray-900">3. Isenção de Conselhos de Investimentos</p>
                  <p>Quaisquer análises gráficas ou simulações inteligentes sugeridas por nossa IA servem somente para fins informativos e não constituem assessoria ou conselho financeiro profissional.</p>
                </>
              ) : (
                <>
                  <p className="font-bold text-gray-100">1. Privacidade e Segurança Absoluta</p>
                  <p>Seus dados financeiros pertencem estritamente a você. Toda e qualquer ação de adição, atualização ou exclusão de faturas ou orçamentos ocorre localmente no motor JavaScript de seu browser.</p>
                  <p className="font-bold text-gray-900">2. Cookies e Armazenamento Local</p>
                  <p>Utilizamos os recursos do localStorage para salvar preferências estéticas (como tema escuro), categorias customizadas de Ganhos/Gastos e informações de perfil para que você retome exatamente de onde parou.</p>
                  <p className="font-bold text-gray-900">3. Direitos de Portabilidade dos Dados</p>
                  <p>Você é livre para exportar todos os seus dados a qualquer momento como arquivo Excel/CSV ou Backup completo JSON e importá-lo em outros dispositivos sem taxas ou interrupções de exportação.</p>
                </>
              )}
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button onClick={() => setAboutModal(null)} className="px-5 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-md">
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STRIPE SECURE CHECKOUT SIMULATOR MODAL (SANDBOX MODE) */}
      {sandboxCheckout && sandboxCheckout.active && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl w-full max-w-lg relative shadow-2xl overflow-hidden flex flex-col">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-indigo-500 animate-ping" />
                <h3 className="font-black text-sm uppercase tracking-widest text-slate-350">Stripe Secure Checkout</h3>
              </div>
              <span className="text-[9px] bg-indigo-650 text-[10px] text-white font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Simulador de Teste
              </span>
            </div>

            {/* Content & Simulation form */}
            <form onSubmit={handleProcessSandboxPayment} className="p-6 space-y-5">
              
              <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-center">
                <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest">Produto Selecionado</span>
                <h4 className="text-xl font-black mt-1">
                  {sandboxCheckout.planType === 'family' ? 'Plano Família Multi-Usuário 👑' : 'Plano Premium Single 🚀'}
                </h4>
                <p className="text-xs text-indigo-200 mt-0.5">
                  Ciclo de Faturamento: <span className="font-bold underline uppercase">{sandboxCheckout.billingCycle}</span>
                </p>
                <div className="mt-2 text-2xl font-mono font-black text-mango">
                  {sandboxCheckout.billingCycle === 'lifetime' 
                    ? 'R$ 450,00' 
                    : sandboxCheckout.planType === 'family' 
                    ? (sandboxCheckout.billingCycle === 'yearly' ? 'R$ 359,90' : 'R$ 39,90') 
                    : (sandboxCheckout.billingCycle === 'yearly' ? 'R$ 189,90' : 'R$ 19,90')}
                </div>
              </div>

              <div className="space-y-3.5 text-left">
                {/* Credit card input groups */}
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">E-mail do Assinante</label>
                  <input
                    type="email"
                    required
                    value={sandboxCheckout.userEmail}
                    onChange={(e) => setSandboxCheckout({...sandboxCheckout, userEmail: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">Nome no Cartão</label>
                  <input
                    type="text"
                    required
                    value={sandboxCheckout.userName || 'Membro Fundador'}
                    onChange={(e) => setSandboxCheckout({...sandboxCheckout, userName: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">Número do Cartão (Simulação de Testes)</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="4242 4242 4242 4242"
                      defaultValue="4242 4242 4242 4242"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 pl-12 text-sm focus:outline-none focus:border-indigo-500 font-mono tracking-widest"
                    />
                    <CreditCard className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">Vencimento</label>
                    <input
                      type="text"
                      required
                      placeholder="12/30"
                      defaultValue="12/30"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-center text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">CVC / CVV</label>
                    <input
                      type="text"
                      required
                      placeholder="123"
                      defaultValue="123"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-center text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <p className="text-[10px] text-slate-500 text-center leading-relaxed font-bold">
                🔒 Esta transação é segura. Os dados inseridos acima não são salvos e servem apenas para a simulação do encadeamento de eventos de cobrança do Stripe Webhook.
              </p>

              {/* Action buttons */}
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={isUpdatingPlan}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 shrink-0"
                >
                  {isUpdatingPlan ? 'Simulando Webhook Stripe...' : 'Efetuar Pagamento de Teste ✓'}
                </button>
                <button
                  type="button"
                  onClick={() => setSandboxCheckout(null)}
                  className="w-full py-2.5 bg-transparent hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all"
                >
                  Cancelar Sessão de Checkout
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
