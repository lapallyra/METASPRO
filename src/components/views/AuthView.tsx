import React, { useEffect, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Shield, CloudCheck, Lock, Sparkles, RefreshCw } from 'lucide-react';
import { prewarmGoogleAuth, isGisReady } from '../../lib/googleAuth';

interface AuthViewProps {
  onNavigate?: (path: string) => void;
}

export const AuthView: React.FC<AuthViewProps> = () => {
  const { signInWithGoogle } = useFinance();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAlternativeButton, setShowAlternativeButton] = useState(false);

  useEffect(() => {
    prewarmGoogleAuth();
  }, []);

  const runGoogleSignIn = async (method: 'auto' | 'popup' | 'gis' = 'auto') => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle(method);
    } catch (err: any) {
      console.error('Google Sign-In error:', err);
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Login cancelado. Clique novamente para entrar com sua conta Google.');
      } else if (code === 'auth/popup-blocked') {
        setError(
          'O pop-up de login foi bloqueado pelo navegador. Permita pop-ups para este site e tente novamente.'
        );
      } else if (code === 'auth/cancelled-popup-request') {
        setError('Solicitação de login anterior substituída. Clique novamente para continuar.');
      } else if (code === 'auth/unauthorized-domain') {
        setError('Este endereço ainda não está autorizado no Firebase Auth para login Google.');
      } else if (code === 'auth/network-request-failed' || code === 'auth/internal-error') {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          setError('Sem conexão com a internet. Verifique sua rede e tente novamente.');
        } else {
          setShowAlternativeButton(true);
          setError(
            isGisReady()
              ? 'O navegador ou a rede bloqueou o módulo padrão do Google. Use o botão "Login Direto Google" abaixo para conectar.'
              : 'Falha de conexão ao carregar o login do Google. Verifique sua internet, desative bloqueadores de script/pop-up e tente novamente.'
          );
        }
      } else {
        setError(err?.message || 'Não foi possível concluir o login com o Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-pink-50 via-purple-50 to-rose-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-lg rounded-3xl border border-pink-100 shadow-[0_12px_40px_rgba(244,63,94,0.08)] p-8 space-y-6">
        {/* Top Logo / Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-2xl shadow-md mb-2">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-pink-600">
              Planejamento Financeiro
            </span>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight mt-0.5">METAS PRO</h1>
            <p className="text-xs text-gray-500 font-semibold max-w-xs mx-auto mt-1">
              Seus cadastros, metas e conquistas salvos com segurança na nuvem para continuar sempre de onde parou.
            </p>
          </div>
        </div>

        {/* Error message banner */}
        {error && (
          <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 p-4 rounded-2xl text-rose-800">
            <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
            <div>
              <p className="text-xs font-bold leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Google Sign-In Button */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => runGoogleSignIn('auto')}
            disabled={loading}
            className="w-full py-3.5 px-4 bg-white hover:bg-pink-50/60 border-2 border-pink-200 hover:border-pink-300 text-gray-900 rounded-2xl shadow-sm transition-all font-black text-xs uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-3 cursor-pointer"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Entrar com Google</span>
              </>
            )}
          </button>

          {showAlternativeButton && (
            <button
              type="button"
              onClick={() => runGoogleSignIn('gis')}
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-2xl shadow-sm transition-all font-black text-xs uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Login Direto Google (Alternativo)</span>
            </button>
          )}
        </div>

        {/* Cloud Persistence Info */}
        <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 text-[11px] text-emerald-900 leading-normal space-y-2">
          <div className="flex items-center gap-2 font-extrabold uppercase tracking-wide text-emerald-700">
            <CloudCheck className="w-4 h-4 shrink-0" />
            <span>Sincronização Permanente Ativa</span>
          </div>
          <p className="font-medium text-emerald-800/80">
            Todos os seus ganhos, gastos, compromissos, metas e conquistas ficam vinculados à sua conta Google e salvos automaticamente na nuvem.
          </p>
          <div className="flex items-center gap-4 pt-1 text-[10px] font-bold text-emerald-700">
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3" /> Acesso Privado
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Conquistas Preservadas
            </span>
          </div>
        </div>
      </div>

      <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-6">
        METAS PRO • Versão 3.3.0
      </span>
    </div>
  );
};
