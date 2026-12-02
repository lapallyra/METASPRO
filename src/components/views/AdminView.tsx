import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { canAccessFeature } from '../../lib/permissions';
import { UserProfile, PlanType, SubscriptionStatus } from '../../types';
import { isCEO } from '../../config';
import { 
  Shield, 
  Users, 
  Search, 
  Sparkles, 
  Clock, 
  AlertTriangle, 
  Crown, 
  Calendar,
  CheckCircle,
  FileText,
  UserCheck,
  RefreshCw,
  Plus
} from 'lucide-react';

interface AuditLog {
  id: string;
  timestamp: string;
  adminEmail: string;
  userEmail: string;
  userName: string;
  action: string;
  details: string;
}

export const AdminView: React.FC = () => {
  const { user, userProfile, updateUserProfile, resetProductionData } = useFinance();
  const currentUserEmail = (user?.email || userProfile?.email || '').toLowerCase();
  const [activeTab, setActiveTab] = useState<'users' | 'audit' | 'reset'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  
  // Local edit form state
  const [editPlan, setEditPlan] = useState<PlanType>('free');
  const [editStatus, setEditStatus] = useState<SubscriptionStatus>('expired');
  const [editExpiration, setEditExpiration] = useState<string>('');

  // Production reset states
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const formatBRL = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const saasMetrics = React.useMemo(() => {
    let mrr = 0;
    let arr = 0;
    let totalLifetimeSales = 0;
    let activeSubs = 0;

    usersList.forEach(u => {
      if (u.subscription_status === 'expired' || u.active_plan === 'free') {
        return;
      }

      activeSubs++;

      if (u.subscription_status === 'lifetime') {
        totalLifetimeSales += 450.00;
        return;
      }

      const isYearly = u.billing_cycle === 'yearly';

      if (u.active_plan === 'premium') {
        if (isYearly) {
          mrr += 189.90 / 12;
          arr += 189.90;
        } else {
          mrr += 19.90;
          arr += 19.90 * 12;
        }
      } else if (u.active_plan === 'family') {
        if (isYearly) {
          mrr += 359.90 / 12;
          arr += 359.90;
        } else {
          mrr += 39.90;
          arr += 39.90 * 12;
        }
      }
    });

    return { mrr, arr, totalLifetimeSales, activeSubs };
  }, [usersList]);

  // Seeding mock users in sandbox if empty to give something to test
  const loadUsersAndSeed = () => {
    setLoading(true);
    try {
      // 1. Get Sandbox users
      const storedUsersRaw = localStorage.getItem('finance_local_users');
      let sandboxUsers = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      // Map to UserProfile format
      let formattedSandbox: UserProfile[] = sandboxUsers.map((u: any) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        active_plan: u.active_plan || 'free',
        role: u.role || 'user',
        plan_expires_at: u.plan_expires_at || null,
        subscription_status: u.subscription_status || 'expired',
        stripe_customer_id: u.stripe_customer_id || null,
        stripe_subscription_id: u.stripe_subscription_id || null
      }));

      // 2. Add sample seed users for illustration if sandbox is very fresh
      if (formattedSandbox.length === 0) {
        const seedUsers = [
          {
            id: 'sandbox-user-1',
            email: 'carlos.financeiro@empresa.com',
            name: 'Carlos G. Silva',
            active_plan: 'free' as PlanType,
            role: 'user' as const,
            plan_expires_at: null,
            subscription_status: 'expired' as SubscriptionStatus
          },
          {
            id: 'sandbox-user-2',
            email: 'mariana.santos@gmail.com',
            name: 'Mariana Santos',
            active_plan: 'premium' as PlanType,
            role: 'user' as const,
            plan_expires_at: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
            subscription_status: 'active' as SubscriptionStatus
          },
          {
            id: 'sandbox-user-3',
            email: 'fernanda@familia.com',
            name: 'Fernanda Souza',
            active_plan: 'family' as PlanType,
            role: 'user' as const,
            plan_expires_at: null,
            subscription_status: 'lifetime' as SubscriptionStatus
          }
        ];
        
        // Save seed users to the local sandbox database for persistence
        const rawLocalFormat = seedUsers.map(su => ({
          id: su.id,
          email: su.email,
          password: 'password123',
          name: su.name,
          role: su.role,
          active_plan: su.active_plan,
          plan_expires_at: su.plan_expires_at,
          subscription_status: su.subscription_status
        }));
        localStorage.setItem('finance_local_users', JSON.stringify(rawLocalFormat));
        formattedSandbox = seedUsers;
      }

      // 3. Add own logged-in user profile if exists in lists
      if (userProfile) {
        const ownInListIndex = formattedSandbox.findIndex(u => u.email.toLowerCase() === userProfile.email.toLowerCase());
        if (ownInListIndex >= 0) {
          formattedSandbox[ownInListIndex] = userProfile;
        } else {
          formattedSandbox.unshift(userProfile);
        }
      }

      setUsersList(formattedSandbox);

      // Load audit logs
      const storedLogsRaw = localStorage.getItem('finance_subscription_audit_logs');
      setAuditLogs(storedLogsRaw ? JSON.parse(storedLogsRaw) : []);
    } catch (e) {
      console.error('Error loading users:', e);
      showToast('Ocorreu um erro ao carregar os usuários.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsersAndSeed();
  }, [userProfile]);

  // Security Check
  const hasAdminAccess = isCEO(currentUserEmail);

  if (!hasAdminAccess) {
    return (
      <div className="p-8 sm:p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto h-[70vh]">
        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mb-6 border border-red-200">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">Acesso Administrativo Restrito</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-6 font-medium">
          Sua conta atual (<strong className="text-indigo-600 font-bold">{currentUserEmail || 'Não identificado'}</strong>) não possui permissão para acessar o painel administrativo.
        </p>
      </div>
    );
  }

  const logAudit = (userEmail: string, userName: string, action: string, details: string) => {
    const newLog: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      adminEmail: user?.email || 'admin@sistema.com',
      userEmail,
      userName,
      action,
      details
    };
    
    const updatedLogs = [newLog, ...auditLogs];
    setAuditLogs(updatedLogs);
    localStorage.setItem('finance_subscription_audit_logs', JSON.stringify(updatedLogs));
  };

  // Perform subscription modifications
  const handleUpdateUserSubscription = async (targetId: string, updates: Partial<UserProfile>) => {
    try {
      // 1. If it's the admin's own profile, call context modifier to update currently loaded profile
      if (userProfile && targetId === userProfile.id) {
        await updateUserProfile(updates);
      }

      // 2. Local sandbox sync: update list in finance_local_users
      const storedUsersRaw = localStorage.getItem('finance_local_users');
      let sandboxUsers = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];
      let updatedSandbox = sandboxUsers.map((su: any) => {
        if (su.id === targetId) {
          return { ...su, ...updates };
        }
        return su;
      });
      localStorage.setItem('finance_local_users', JSON.stringify(updatedSandbox));

      // Refresh list
      loadUsersAndSeed();
      return true;
    } catch (e) {
      console.error(e);
      showToast('Falha ao atualizar assinatura no sandbox local.', 'error');
      return false;
    }
  };

  const handleGrantQuickPlan = async (targetUser: UserProfile, plan: 'premium') => {
    const expDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const planFormatted = 'Premium';
    
    const updates = {
      active_plan: plan,
      subscription_status: 'active' as SubscriptionStatus,
      plan_expires_at: expDate
    };

    const success = await handleUpdateUserSubscription(targetUser.id, updates);
    if (success) {
      logAudit(
        targetUser.email, 
        targetUser.name, 
        'conceder_rapido', 
        `Concessão rápida: alterado para Plano ${planFormatted} (Ativo) com vencimento em ${new Date(expDate).toLocaleDateString('pt-BR')}`
      );
      showToast(`Plano ${planFormatted} concedido com sucesso para ${targetUser.name}!`);
    }
  };

  const saveCustomEdit = async () => {
    if (!editingUser) return;

    let finalExpires = editPlan === 'free' ? null : (editExpiration || null);
    if (editStatus === 'lifetime') {
      finalExpires = null; // Lifetime expires never
    }

    const updates = {
      active_plan: editPlan,
      subscription_status: editStatus,
      plan_expires_at: finalExpires
    };

    const success = await handleUpdateUserSubscription(editingUser.id, updates);
    if (success) {
      const details = `Customizado: Plano="${editPlan}", Status="${editStatus}", Expiração="${finalExpires ? new Date(finalExpires).toLocaleDateString('pt-BR') : 'Nenhuma'}"`;
      logAudit(editingUser.email, editingUser.name, 'configuracao_manual', details);
      showToast(`Assinatura de ${editingUser.name} salva com sucesso!`);
      setEditingUser(null);
    }
  };

  const startEditCustom = (targetUser: UserProfile) => {
    setEditingUser(targetUser);
    setEditPlan(targetUser.active_plan);
    setEditStatus(targetUser.subscription_status);
    setEditExpiration(targetUser.plan_expires_at ? targetUser.plan_expires_at.split('T')[0] : '');
  };

  const filteredUsers = usersList.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="px-4 sm:px-8 py-6 relative">
      
      {/* Toast Alert Banner */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border ${
          toast.type === 'error' 
            ? 'bg-rose-50 border-rose-100 text-rose-700' 
            : 'bg-emerald-50 border-emerald-100 text-emerald-700'
        }`}>
          <div className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-ping'}`} />
          <p className="text-sm font-bold tracking-tight">{toast.message}</p>
        </div>
      )}

      {/* View Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <span className="text-[10px] uppercase font-black tracking-[0.2em] text-pink-500 flex items-center gap-1.5 mb-1">
            <Shield className="w-3.5 h-3.5" /> Administração Centralizada
          </span>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Gerenciamento de Assinaturas</h2>
        </div>
        <button 
          onClick={loadUsersAndSeed}
          className="p-2 sm:px-4 sm:py-2.5 rounded-xl border border-pink-100 hover:bg-pink-50 text-pink-600 transition-colors flex items-center gap-2 text-xs font-black uppercase tracking-widest bg-white/50"
        >
          <RefreshCw className="w-4 h-4 animate-hover" /> Recarregar Banco
        </button>
      </div>

       {/* Admin Module Tabs Hook */}
      <div className="flex gap-4 border-b border-pink-100/60 pb-3 mb-6 overflow-x-auto scrollbar-none">
        <button 
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 pb-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all shrink-0 ${activeTab === 'users' ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400 hover:text-gray-900'}`}
        >
          <Users className="w-4 h-4" /> Usuários e Assinaturas
        </button>
        <button 
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 pb-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all shrink-0 ${activeTab === 'audit' ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400 hover:text-gray-900'}`}
        >
          <FileText className="w-4 h-4" /> Log de Auditoria
        </button>
        <button 
          onClick={() => setActiveTab('reset')}
          className={`flex items-center gap-2 pb-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all shrink-0 ${activeTab === 'reset' ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400 hover:text-gray-900'}`}
        >
          <AlertTriangle className="w-4 h-4 text-rose-500" /> Reset de Produção
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Quick Access Info Cards Banner (4 Column Beautiful SaaS Matrix) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card A: MRR */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 p-5 rounded-2xl border border-slate-800 text-white shadow-md">
              <p className="text-[9px] text-pink-400 font-black uppercase tracking-widest">SaaS Pro • MRR</p>
              <h4 className="text-2xl font-mono font-black mt-1 text-white">{formatBRL(saasMetrics.mrr)}</h4>
              <p className="text-[10px] text-zinc-400 font-bold uppercase mt-1">Recorrência Estimada Mensal</p>
            </div>

            {/* Card B: ARR */}
            <div className="bg-gradient-to-br from-indigo-950 to-purple-950 p-5 rounded-2xl border border-slate-800 text-white shadow-md">
              <p className="text-[9px] text-pink-400 font-black uppercase tracking-widest">SaaS Pro • ARR</p>
              <h4 className="text-2xl font-mono font-black mt-1 text-mango">{formatBRL(saasMetrics.arr)}</h4>
              <p className="text-[10px] text-zinc-400 font-bold uppercase mt-1">Projeção Coletiva Anual</p>
            </div>

            {/* Card C: Lifetime Pool */}
            <div className="bg-gradient-to-br from-purple-950 to-slate-900 p-5 rounded-2xl border border-slate-800 text-white shadow-md">
              <p className="text-[9px] text-pink-400 font-black uppercase tracking-widest">Vendas • Vitalício</p>
              <h4 className="text-2xl font-mono font-black mt-1 text-pink-300">{formatBRL(saasMetrics.totalLifetimeSales)}</h4>
              <p className="text-[10px] text-zinc-400 font-bold uppercase mt-1">Faturamento Fundador Único</p>
            </div>

            {/* Card D: Active Subs Ratio */}
            <div className="bg-white/90 p-5 rounded-2xl border border-pink-100 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-indigo-550/10 text-indigo-700 bg-indigo-50 rounded-xl">
                <Users className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">SaaS Convertidos</p>
                <h4 className="text-xl font-black text-slate-800 mt-0.5">
                  {saasMetrics.activeSubs} <span className="text-xs text-slate-400 font-semibold">/ de {usersList.length}</span>
                </h4>
                <p className="text-[9px] text-emerald-600 font-extrabold uppercase mt-0.5">Assinantes Pagantes Ativos</p>
              </div>
            </div>

          </div>

          {/* Search Box / Filters block */}
          <div className="bg-white/50 backdrop-blur-md rounded-2xl border border-pink-100/40 p-4 shadow-sm flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400 shrink-0" />
            <input 
              type="text" 
              placeholder="Buscar por nome ou e-mail..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-sm font-semibold text-gray-800 placeholder-gray-400 focus:outline-none w-full"
            />
          </div>

          {/* Main Subscriptions Table */}
          <div className="bg-white rounded-3xl border border-pink-100/60 shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-[10px] uppercase font-black tracking-widest text-gray-500">
                  <th className="py-4 px-6">Nome / E-mail</th>
                  <th className="py-4 px-6">Plano Atual</th>
                  <th className="py-4 px-6">Status Assinatura</th>
                  <th className="py-4 px-6">Expira Em</th>
                  <th className="py-4 px-6 text-right">Ações Manuais</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-6 text-center text-gray-400 font-medium">
                      Nenhum usuário correspondente encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isExp = u.plan_expires_at && new Date(u.plan_expires_at).getTime() < Date.now();
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                        
                        {/* Name and email */}
                        <td className="py-4 px-6">
                          <p className="font-extrabold text-gray-900 tracking-tight flex items-center gap-1.5">
                            {u.name}
                            {u.role === 'admin' && (
                              <span className="text-[9px] font-black uppercase bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-md">
                                Admin
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-gray-400 font-bold font-mono">{u.email}</p>
                        </td>

                        {/* Plan */}
                        <td className="py-4 px-6">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                            u.active_plan === 'premium' ? 'bg-pink-100 text-pink-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {u.active_plan === 'premium' ? 'Premium' : 'Gratuito'}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-6">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                            u.subscription_status === 'lifetime' ? 'bg-teal-100 text-teal-700 border border-teal-200 shadow-sm' :
                            u.subscription_status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                            u.subscription_status === 'trialing' ? 'bg-orange-100 text-orange-700' :
                            u.subscription_status === 'canceled' ? 'bg-amber-100 text-amber-700' :
                            'bg-rose-100 text-rose-700'
                          }`}>
                            {u.subscription_status === 'lifetime' ? 'Vitalício • Infinito' :
                             u.subscription_status === 'active' ? 'Ativo' :
                             u.subscription_status === 'trialing' ? 'Testando' :
                             u.subscription_status === 'canceled' ? 'Cancelado' :
                             u.subscription_status === 'expired' ? 'Expirado' : u.subscription_status}
                          </span>
                        </td>

                        {/* Expiration date */}
                        <td className="py-4 px-6">
                          {u.subscription_status === 'lifetime' ? (
                            <span className="text-xs text-teal-600 font-semibold font-mono flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 shrink-0 animate-pulse" /> Nunca expira
                            </span>
                          ) : u.plan_expires_at ? (
                            <div className="flex flex-col">
                              <span className={`font-mono text-xs font-semibold ${isExp ? 'text-red-500 line-through' : 'text-gray-700'}`}>
                                {new Date(u.plan_expires_at).toLocaleDateString('pt-BR')}
                              </span>
                              {isExp && <span className="text-[9px] text-red-500 font-black uppercase mt-0.5">Expirado</span>}
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 font-semibold">—</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6 text-right">
                          <div className="flex justify-end items-center gap-1.5 flex-wrap">
                            <button
                              onClick={() => handleGrantQuickPlan(u, 'premium')}
                              className="px-2.5 py-1.5 bg-pink-100 hover:bg-pink-200 text-pink-700 text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1"
                              title="Configura imediatamente como Plano Premium por 30 dias"
                            >
                              <Sparkles className="w-3 h-3" /> Conceder Premium
                            </button>
                            
                            <button
                              onClick={() => startEditCustom(u)}
                              className="px-2.5 py-1.5 border border-pink-100 hover:bg-pink-50 text-pink-600 text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors"
                            >
                              Avançado
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-white/80 border border-pink-100 rounded-2xl p-5 shadow-sm">
            <h3 className="text-base font-black text-slate-800 flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-pink-600" /> Registro de Atividades Administrativas
            </h3>
            <p className="text-gray-500 text-xs font-semibold leading-relaxed">
              Aqui são gravadas todas as concessões de planos e alterações manuais que você ou outros administradores realizam no sistema. Este é um registro de auditoria inalterável (Sandbox).
            </p>
          </div>

          <div className="space-y-3">
            {auditLogs.length === 0 ? (
              <div className="p-12 text-center text-gray-400 bg-white/40 border border-dashed border-gray-200 rounded-3xl font-medium">
                Nenhuma alteração registrada até o momento. Execute ações na tabela acima para gerar logs.
              </div>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="bg-white p-4 rounded-xl border border-pink-50 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black font-mono bg-pink-100 text-pink-700 px-2 py-0.5 rounded uppercase">
                        {log.action}
                      </span>
                      <span className="text-xs text-gray-400 font-semibold font-mono">
                        {new Date(log.timestamp).toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 font-bold leading-tight">
                      Administrador <span className="text-indigo-600">{log.adminEmail}</span> alterou a assinatura de {log.userName} ({log.userEmail})
                    </p>
                    <p className="text-xs text-gray-400 font-semibold">
                      Detalhes: <span className="text-gray-700 font-bold font-mono">{log.details}</span>
                    </p>
                  </div>
                  <UserCheck className="w-5 h-5 text-emerald-500 shrink-0 hidden md:block" />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'reset' && (
        <div className="space-y-6">
          <div className="bg-white/80 border border-rose-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" /> Reset Inicial de Produção
            </h3>
            <p className="text-gray-500 text-xs font-semibold leading-relaxed">
              Utilitário de transição para limpar o banco de dados e prepará-lo para a versão de produção. Todos os dados fictícios ou simulações feitas durante a Auditoria/Homologação serão expurgados mantendo todo o resto intacto.
            </p>
          </div>

          {!['juualleixo@gmail.com', 'lapallyra@gmail.com'].includes(currentUserEmail) ? (
            <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center max-w-2xl mx-auto flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-650">
                <Shield className="w-6 h-6" />
              </div>
              <h4 className="font-black text-gray-900 text-base">Ação Restrita a CEOs Autorizados</h4>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                Este reset de produção afeta todos os dados e pode comprometer a operação real. Por motivos de segurança, apenas os seguintes e-mails estão autorizados a realizar esta operação:
              </p>
              <div className="flex justify-center gap-2 flex-wrap">
                {['juualleixo@gmail.com', 'lapallyra@gmail.com'].map(em => (
                  <span key={em} className="px-3 py-1 bg-red-100/80 text-red-700 font-mono text-[10px] rounded-lg font-black">{em}</span>
                ))}
              </div>
              <p className="text-[11px] text-gray-400 font-medium">Sua conta ativa atual é: <strong className="text-indigo-600 font-bold">{currentUserEmail}</strong></p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Reset Execution Panel */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-rose-50 p-6 shadow-sm space-y-6">
                <div>
                  <span className="text-[9px] uppercase font-black tracking-widest text-rose-500 bg-rose-50 px-2.5 py-1 rounded-full">Zona de Perigo</span>
                  <h4 className="text-base font-black text-gray-900 mt-2">Deseja mesmo redefinir o banco de dados?</h4>
                  <p className="text-xs text-gray-400 mt-1 font-semibold leading-relaxed">
                    Você removerá permanentemente todas as transações, parcelamentos de compromissos fixos e metas de teste.
                  </p>
                </div>

                <div className="space-y-3.5 bg-rose-50/20 p-5 rounded-2xl border border-rose-100/40">
                  <h5 className="font-black text-xs uppercase tracking-wider text-rose-955">Confirmar exclusão em massa</h5>
                  <p className="text-xs text-rose-900/80 font-medium leading-relaxed">
                    Para garantir que esta ação não está sendo clicada acidentalmente, por favor digite exatamente <strong className="text-rose-700 font-black">REDEFINIR PRODUÇÃO</strong> na caixa de texto abaixo:
                  </p>
                  
                  <input
                    type="text"
                    value={resetConfirmText}
                    onChange={(e) => setResetConfirmText(e.target.value)}
                    placeholder="Digite REDEFINIR PRODUÇÃO"
                    className="w-full px-4 py-3 rounded-xl border border-rose-200 bg-white text-rose-900 font-bold text-xs uppercase tracking-wider outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                </div>

                <button
                  disabled={resetConfirmText !== 'REDEFINIR PRODUÇÃO' || isResetting}
                  onClick={async () => {
                    if (confirm('Aviso final: Esta ação é TOTALMENTE IRREVERSÍVEL. Você realmente deseja deletar em massa toda a base de teste e movimentações de usuários?')) {
                      setIsResetting(true);
                      try {
                        await resetProductionData();
                        showToast('Banco de dados redefinido e pronto para o ambiente de Produção!', 'success');
                        setResetConfirmText('');
                        setActiveTab('audit');
                        loadUsersAndSeed();
                      } catch (err) {
                        showToast('Erro ao executar o reset de dados.', 'error');
                      } finally {
                        setIsResetting(false);
                      }
                    }
                  }}
                  className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-100 disabled:text-slate-450 text-white font-black uppercase text-xs tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-rose-600/10 active:scale-95 text-center flex items-center justify-center gap-2 cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" /> {isResetting ? 'Processando Limpeza...' : 'Executar Reset Inicial de Produção ✓'}
                </button>
              </div>

              {/* What's preserved and what's wiped list */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-emerald-50/45 border border-emerald-100/80 rounded-3xl p-5 space-y-3">
                  <h5 className="font-black text-xs text-emerald-800 uppercase tracking-wider">O que é PRESERVADO (Mantido)</h5>
                  <ul className="text-xs text-emerald-800 space-y-2 font-semibold">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">✓</span>
                      <span>Configurações globais e integrações com o faturamento Stripe</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">✓</span>
                      <span>Estrutura do banco de dados, regras RLS de segurança e permissões</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">✓</span>
                      <span>Perfis de usuários, senhas de acesso, permissões de CEO e Administrador</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600">✓</span>
                      <span>Categorias padrões do sistema e configurações de metas globais</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-rose-50/45 border border-rose-100/80 rounded-3xl p-5 space-y-3">
                  <h5 className="font-black text-xs text-rose-800 uppercase tracking-wider">O que é EXPURGADO (Deletado)</h5>
                  <ul className="text-xs text-rose-800 space-y-2 font-semibold">
                    <li className="flex items-start gap-2">
                      <span className="text-rose-600">✗</span>
                      <span>Todas as transações e lançamentos financeiros (receitas, despesas, etc.)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-rose-600">✗</span>
                      <span>Todos os compromissos fixos e cobranças recorrentes simuladas</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-rose-600">✗</span>
                      <span>Todas as metas, poupanças e conquistas simuladas</span>
                    </li>
                  </ul>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* Advanced custom edit modal */}
      {editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setEditingUser(null)} />
          <div className="bg-white rounded-3xl w-full max-w-lg relative shadow-2xl p-6 sm:p-8 overflow-hidden">
            
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
              <div className="p-2 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-xl">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Editar Assinatura Manual</h3>
                <p className="text-xs text-gray-400 font-extrabold uppercase font-mono">{editingUser.email}</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {/* Plan Choice dropdown */}
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block mb-1">Selecionar Plano</label>
                <select 
                  value={editPlan}
                  onChange={(e) => setEditPlan(e.target.value as PlanType)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                >
                  <option value="free">free (Gratuito)</option>
                  <option value="premium">premium (Premium Individual)</option>
                </select>
              </div>

              {/* Status choice dropdown */}
              <div>
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block mb-1">Status da Assinatura</label>
                <select 
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as SubscriptionStatus)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                >
                  <option value="active">active (Ativo)</option>
                  <option value="trialing">trialing (Testando / Trial)</option>
                  <option value="lifetime">lifetime (Vitalício - ignora vencimento)</option>
                  <option value="canceled">canceled (Cancelado)</option>
                  <option value="expired">expired (Expirado)</option>
                </select>
              </div>

              {/* Expiration date picker */}
              {editStatus !== 'lifetime' && editPlan !== 'free' && (
                <div>
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-pink-500" /> Data de Expiração
                  </label>
                  <input 
                    type="date" 
                    value={editExpiration}
                    onChange={(e) => setEditExpiration(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setEditingUser(null)}
                className="flex-1 py-3 border border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100 rounded-xl font-black uppercase text-xs tracking-widest transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={saveCustomEdit}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black uppercase text-xs tracking-widest transition-colors shadow-lg shadow-indigo-600/20"
              >
                Salvar Assinatura
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
