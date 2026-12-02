import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Mail, ArrowLeft, Check, AlertCircle, Shield, Sparkles } from 'lucide-react';

interface ForgotPasswordViewProps {
  onNavigate: (path: string) => void;
}

export const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    if (!email.trim()) {
      setError('Por favor, insira o seu e-mail.');
      setLoading(false);
      return;
    }

    try {
      if (!isSupabaseConfigured || !supabase) {
        // Safe simulation fallback for sandbox mode
        await new Promise(resolve => setTimeout(resolve, 1500));
        setSuccessMsg('SESSÃO DEMO: Enviamos um link de recuperação simulado para seu e-mail.');
        return;
      }

      // Production path using Supabase Auth
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) {
        throw resetError;
      }

      setSuccessMsg('Enviamos um link de recuperação para seu e-mail.');
    } catch (err: any) {
      console.error('Password reset request failed:', err);
      setError(err?.message || 'Ocorreu um erro ao enviar o e-mail de recuperação. Verifique o endereço e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-pink-500/10 blur-[90px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />

      {/* Main card */}
      <div className="relative w-full max-w-md bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-800 shadow-[0_20px_50px_rgba(244,63,94,0.15)] p-8 space-y-6">
        
        {/* Top Logo / Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-2xl shadow-lg mb-2">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-pink-400">Recuperação de Acesso</span>
            <h1 className="text-2xl font-black text-white tracking-tight mt-0.5">METAS PRO</h1>
            <p className="text-xs text-slate-400 font-semibold max-w-xs mx-auto mt-1">
              Esqueceu sua senha? Sem problemas. Insira seu e-mail para receber um link de redefinição de senha seguro.
            </p>
          </div>
        </div>

        {/* Success message banner */}
        {successMsg && (
          <div className="flex items-start gap-3 bg-emerald-950/60 border border-emerald-800/80 p-4 rounded-2xl text-emerald-300">
            <Check className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
            <div>
              <p className="text-xs font-bold leading-relaxed">{successMsg}</p>
            </div>
          </div>
        )}

        {/* Error message banner */}
        {error && (
          <div className="flex items-start gap-3 bg-rose-950/60 border border-rose-800/80 p-4 rounded-2xl text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <div>
              <p className="text-xs font-bold leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Seu E-mail *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                className="w-full pl-10 pr-4 py-3 border border-slate-800 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none font-medium text-sm text-white bg-slate-950 placeholder:text-slate-600 transition-all"
              />
            </div>
          </div>

          {/* Button Submit */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-xl shadow-lg transition-all font-black text-xs uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Enviar Link de Recuperação'
            )}
          </button>
        </form>

        {/* Back Link */}
        <div className="pt-4 border-t border-slate-800 text-center">
          <button 
            type="button" 
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white uppercase tracking-wider transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar para o Login
          </button>
        </div>

        {/* Sandbox indicator if not connected */}
        {!isSupabaseConfigured && (
          <div className="bg-amber-950/30 border border-amber-900/50 rounded-2xl p-4 text-[10px] text-amber-300 leading-normal flex items-start gap-2.5">
            <span className="text-base select-none">💡</span>
            <div>
              <p className="font-extrabold uppercase tracking-wide">Modo Sandbox Local Ativo</p>
              <p className="font-semibold text-slate-500 mt-0.5">
                O Supabase não está configurado. O envio de recuperação foi simulado localmente.
              </p>
            </div>
          </div>
        )}

      </div>

      <span className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider mt-6">
        METAS PRO • Versão 3.2.1
      </span>
    </div>
  );
};
