import React, { useState } from 'react';
import { Star, Shield, Zap, Home, CheckCircle2, ArrowRight, Award, HelpCircle, Sparkles, X, Wrench, AlertTriangle } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

interface UpgradeModalProps {
  onClose: () => void;
  requiredPlan: 'premium' | 'family';
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ onClose, requiredPlan }) => {
  const { userProfile } = useFinance();
  const [loading, setLoading] = useState<string | null>(null);
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');

  const PLANS_DISABLED = true;

  const handleCheckout = async (plan: 'premium' | 'family', billingCycle: 'monthly' | 'yearly' | 'lifetime') => {
    if (PLANS_DISABLED) {
      alert("Os planos e upgrades estão temporariamente indisponíveis para manutenção corretiva.");
      return;
    }
    if (!userProfile) return;
    setLoading(`${plan}-${billingCycle}`);
    try {
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planType: plan,
          billingCycle: billingCycle,
          userId: userProfile.id,
          userEmail: userProfile.email,
          userName: userProfile.name
        })
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        // Fallback simulation by navigating to settings panel with sandbox params
        window.location.href = `/settings?sandbox_payment=true&planType=${plan}&billingCycle=${billingCycle}&userId=${userProfile.id}&userEmail=${userProfile.email}&userName=${encodeURIComponent(userProfile.name)}`;
      }
    } catch (err) {
      // Offline fallback
      window.location.href = `/settings?sandbox_payment=true&planType=${plan}&billingCycle=${billingCycle}&userId=${userProfile.id}&userEmail=${userProfile.email}&userName=${encodeURIComponent(userProfile.name)}`;
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-white rounded-3xl w-full max-w-4xl relative shadow-2xl overflow-hidden flex flex-col md:flex-row border border-pink-100 max-h-[90vh] overflow-y-auto">
        
        {/* Right Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors z-10 p-1 bg-slate-100 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side (Visuals & Brand Value) */}
        <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-purple-800 p-8 md:w-5/12 flex flex-col justify-between text-white relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          
          <div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
              {requiredPlan === 'family' ? <Home className="w-8 h-8 text-pink-300" /> : <Star className="w-8 h-8 text-pink-300" />}
            </div>
            
            <span className="text-[9px] bg-pink-500/30 text-pink-200 font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border border-pink-500/20">
              {requiredPlan === 'family' ? 'Plano Multi-usuário' : 'Plano Premium'}
            </span>

            <h2 className="text-3xl font-black text-white mt-4 tracking-tight leading-8">
              Ative todo o potencial financeiro
            </h2>
            <p className="text-white/80 text-xs font-medium mt-2 leading-relaxed">
              Diga adeus aos limites. Alcance a liberdade financeira e organize seu patrimônio com simulações, inteligência artificial avançada e sincronia multi-perfil.
            </p>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <span className="text-[10px] text-indigo-200 uppercase tracking-widest font-black block mb-3">O que você ganha hoje:</span>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-xs font-medium text-white/90">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>IA Co-Piloto Financeiro (Completo)</span>
              </li>
              <li className="flex items-center gap-2 text-xs font-medium text-white/90">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Projeções Gráficas Avançadas</span>
              </li>
              <li className="flex items-center gap-2 text-xs font-medium text-white/90">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Relatórios de Diagnóstico PDF</span>
              </li>
              {requiredPlan === 'family' && (
                <li className="flex items-center gap-2 text-xs font-medium text-white/95 border-t border-white/5 pt-2">
                  <Sparkles className="w-4 h-4 text-mango shrink-0" />
                  <span>Até 5 Membros (Adulto/Criança) inclusos</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Right Side (Pricing Options) */}
        <div className="p-8 md:w-7/12 bg-zinc-50 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  {requiredPlan === 'family' ? 'Plano Família Premium' : 'Plano Premium Individual'}
                </h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">Escolha abaixo a melhor opção de cobrança:</p>
              </div>

              {/* Toggle switch */}
              <div className="flex bg-slate-200/80 p-0.5 rounded-lg shrink-0 scale-95 border">
                <button
                  onClick={() => setCycle('monthly')}
                  className={`px-3 py-1 text-[9px] font-black uppercase rounded-md transition-all ${
                    cycle === 'monthly' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-850'
                  }`}
                >
                  Mensal
                </button>
                <button
                  onClick={() => setCycle('yearly')}
                  className={`px-3 py-1 text-[9px] font-black uppercase rounded-md transition-all ${
                    cycle === 'yearly' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-850'
                  }`}
                >
                  Anual
                </button>
              </div>
            </div>

            {/* Maintenance Banner */}
            <div className="mb-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 flex items-start gap-3">
              <Wrench className="w-5 h-5 mt-0.5 shrink-0 text-amber-600 animate-pulse" />
              <div>
                <h5 className="font-bold text-[11px] uppercase tracking-wider text-amber-700">Sistema Suspenso Temporariamente</h5>
                <p className="text-[10px] text-amber-800/80 mt-1 leading-relaxed font-semibold">
                  Novas assinaturas, upgrades e faturamento Stripe estão em manutenção programada neste momento.
                </p>
              </div>
            </div>

            {/* Core Box Offer */}
            <div className="space-y-4">
              
              {/* Option A (Chosen Cycle) */}
              <div className="p-5 bg-white border-2 border-indigo-500 rounded-2xl shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[8px] bg-indigo-100 text-indigo-800 font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                    {cycle === 'yearly' ? 'Melhor Desconto' : 'Mais Flexível'}
                  </span>
                  <h4 className="text-sm font-black text-slate-800 mt-1.5 uppercase tracking-wide">
                    {requiredPlan === 'family' ? 'Plano Família' : 'Plano Premium'} • {cycle === 'yearly' ? 'Anual' : 'Mensal'}
                  </h4>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase mt-0.5 tracking-wider">
                    {cycle === 'yearly' 
                      ? (requiredPlan === 'family' ? 'Economize R$ 118,90 / ano' : 'Economize R$ 48,90 / ano') 
                      : 'Cancele a qualquer momento'}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-lg font-mono font-black text-slate-900 border-b pb-0.5">
                    {cycle === 'yearly'
                      ? (requiredPlan === 'family' ? 'R$ 359,90' : 'R$ 189,90')
                      : (requiredPlan === 'family' ? 'R$ 39,90' : 'R$ 19,90')}
                  </div>
                  <div className="text-[9px] text-zinc-400 font-extrabold uppercase mt-0.5">
                    {cycle === 'yearly' ? '/ano' : '/mês'}
                  </div>
                </div>
              </div>

              {/* Option B (Vitalício Founder Discount) */}
              <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white border border-slate-800 rounded-2xl shadow-md flex items-center justify-between">
                <div>
                  <span className="text-[8px] bg-indigo-500 text-white font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                    Oportunidade Única
                  </span>
                  <h4 className="text-sm font-black text-mango mt-1.5 uppercase tracking-wide flex items-center gap-1.5">
                    💎 Vitalício Pro Pro
                  </h4>
                  <p className="text-[10px] text-indigo-250 font-bold uppercase mt-0.5 tracking-wider">
                    Sem mensalidade • Pague uma vez e use para sempre!
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-lg font-mono font-black text-mango border-b border-white/10 pb-0.5">
                    R$ 450,00
                  </div>
                  <div className="text-[9px] text-indigo-300 font-extrabold uppercase mt-0.5">
                    Pagamento Único
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div className="mt-8 pt-6 border-t space-y-3">
            {/* Upgrade CTA Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button 
                disabled={true}
                className="py-4 bg-zinc-200 text-zinc-500 rounded-xl font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 cursor-not-allowed"
              >
                Upgrade Indisponível ⚠️
              </button>

              <button 
                disabled={true}
                className="py-4 bg-zinc-200 text-zinc-500 rounded-xl font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-1.5 cursor-not-allowed"
              >
                Vitalício Indisponível 💎
              </button>
            </div>

            <button 
              onClick={onClose} 
              className="w-full text-center text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-wider py-2 transition-colors"
            >
              Continuar com limitações no Grátis
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
