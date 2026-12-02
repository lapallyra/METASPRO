import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Lock, Eye, EyeOff, Check, AlertCircle, Shield } from 'lucide-react';

interface ResetPasswordViewProps {
  onNavigate: (path: string) => void;
}

export const ResetPasswordView: React.FC<ResetPasswordViewProps> = ({ onNavigate }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (password.length < 6) {
      setError('A nova senha deve ter no mínimo 6 caracteres.');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas digitadas não coincidem. Por favor, tente novamente.');
      setLoading(false);
      return;
    }

    try {
      if (!isSupabaseConfigured || !supabase) {
        // Safe simulation fallback
        await new Promise(resolve => setTimeout(resolve, 1500));
        localStorage.setItem('auth_success_msg', 'Senha alterada com sucesso.');
        setSuccess(true);
        setTimeout(() => {
          onNavigate('/');
        }, 2000);
        return;
      }

      // Oficial update action in Supabase Auth
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        throw updateError;
      }

      // Store success message to show up on Login page after page reload or redirect
      localStorage.setItem('auth_success_msg', 'Senha alterada com sucesso.');
      setSuccess(true);
      
      // Redirect to login page
      setTimeout(() => {
        onNavigate('/');
      }, 2000);

    } catch (err: any) {
      console.error('Password reset update failed:', err);
      setError(err?.message || 'Ocorreu um erro ao atualizar sua senha. Verifique os requisitos ou tente recomeçar a solicitação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4">
      {/* Decorative Glow Elements */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-pink-500/10 blur-[90px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />

      {/* Main Container Card */}
      <div className="relative w-full max-w-md bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-800 shadow-[0_20px_50px_rgba(244,63,94,0.15)] p-8 space-y-6">
        
        {/* Top Header Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-2xl shadow-lg mb-2">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-pink-400">Redefinição de Senha</span>
            <h1 className="text-2xl font-black text-white tracking-tight mt-0.5">METAS PRO</h1>
            <p className="text-xs text-slate-400 font-semibold max-w-xs mx-auto mt-1">
              Criar senha nova de forma segura. Após atualizar, sua sessão estará segura.
            </p>
          </div>
        </div>

        {/* Success message popup banners */}
        {success && (
          <div className="flex items-start gap-3 bg-emerald-950/60 border border-emerald-800/80 p-4 rounded-2xl text-emerald-300">
            <Check className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
            <div>
              <p className="text-xs font-bold leading-relaxed">
                Senha alterada com sucesso! Redirecionando para a página de login...
              </p>
            </div>
          </div>
        )}

        {/* Error message banners */}
        {error && (
          <div className="flex items-start gap-3 bg-rose-950/60 border border-rose-800/80 p-4 rounded-2xl text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <div>
              <p className="text-xs font-bold leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Form panel */}
        {!success && (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* New Password Field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nova Senha *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-10 py-3 border border-slate-800 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none font-medium text-sm text-white bg-slate-950 placeholder:text-slate-600 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password Field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confirmar Senha *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type={showConfirmPassword ? 'text' : 'password'} 
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repita a nova senha"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-10 py-3 border border-slate-800 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none font-medium text-sm text-white bg-slate-950 placeholder:text-slate-600 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-xl shadow-lg transition-all font-black text-xs uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Salvar Nova Senha'
              )}
            </button>
          </form>
        )}

      </div>

      <span className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider mt-6">
        METAS PRO • Versão 3.2.1
      </span>
    </div>
  );
};
