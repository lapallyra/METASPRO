import React, { useState, useEffect } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { MainLayout } from './components/MainLayout';
import { AuthView } from './components/views/AuthView';
import { ForgotPasswordView } from './components/views/ForgotPasswordView';
import { ResetPasswordView } from './components/views/ResetPasswordView';
import { ErrorBoundary } from './components/ErrorBoundary';

function AppContent() {
  const { user, isAuthenticating } = useFinance();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  if (isAuthenticating) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gradient-to-br from-pink-50 via-purple-50 to-rose-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-pink-500 border-t-transparent animate-spin" />
          <p className="text-xs font-black text-pink-600 tracking-widest uppercase animate-pulse">Carregando Sessão...</p>
        </div>
      </div>
    );
  }

  // Handle recovery paths for logged out / public states
  if (currentPath === '/forgot-password' || currentPath === '/forgot-password/') {
    return <ForgotPasswordView onNavigate={navigateTo} />;
  }

  if (currentPath === '/reset-password' || currentPath === '/reset-password/') {
    return <ResetPasswordView onNavigate={navigateTo} />;
  }

  if (!user) {
    return <AuthView onNavigate={navigateTo} />;
  }

  return <MainLayout />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <FinanceProvider>
        <AppContent />
      </FinanceProvider>
    </ErrorBoundary>
  );
}
