import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  ArrowRightLeft,
  Target, 
  PieChart, 
  Bell, 
  Users, 
  Settings, 
  LogOut,
  Menu,
  X,
  Trophy,
  Shield
} from 'lucide-react';
import { cn } from '../utils';
import { useFinance } from '../context/FinanceContext';
import { isCEO } from '../config';

export type SidebarItem = 
  | 'dashboard' 
  | 'calendario' 
  | 'movimentacoes' 
  | 'planejamento' 
  | 'relatorios' 
  | 'alertas' 
  | 'configuracoes'
  | 'conquistas'
  | 'admin';

interface SidebarProps {
  activeItem: SidebarItem;
  setActiveItem: (item: SidebarItem) => void;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeItem, setActiveItem, isExpanded, setIsExpanded, isMobileOpen, setIsMobileOpen }) => {
  const { signOut, userProfile, user } = useFinance();
  const currentUserEmail = (user?.email || userProfile?.email || '').toLowerCase();
  const isAllowedAdmin = isCEO(currentUserEmail);

  const menuItems = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard },
    { id: 'calendario', label: 'Calendário', icon: Calendar },
    { id: 'movimentacoes', label: 'Movimentações', icon: ArrowRightLeft },
    { id: 'planejamento', label: 'Planejamento', icon: Target },
    { id: 'conquistas', label: 'Conquistas', icon: Trophy },
    { id: 'relatorios', label: 'Relatórios', icon: PieChart },
    { id: 'alertas', label: 'Alertas', icon: Bell },
  ];

  const bottomItems = [
    ...(isAllowedAdmin ? [{ id: 'admin', label: 'Administração', icon: Shield }] : []),
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
  ];

  const handleItemClick = (id: SidebarItem) => {
    setActiveItem(id);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Header when sidebar is closed */}
      <div className="md:hidden fixed top-0 w-full h-16 bg-white/80 backdrop-blur-md border-b border-pink-100 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-rose-400 rounded-lg flex items-center justify-center shrink-0 shadow-sm border border-pink-200">
            <div className="w-4 h-4 bg-white rounded-full shadow-inner" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-gray-900 truncate">Metas Financeiras</h1>
        </div>
        <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="p-2 -mr-2 bg-pink-50 rounded-lg text-pink-600">
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-pink-900/20 backdrop-blur-sm z-40 md:hidden" 
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={cn(
          "flex flex-col bg-white/80 backdrop-blur-xl border-r border-pink-100 h-screen transition-all duration-300 ease-in-out z-50 fixed md:sticky top-0 shrink-0",
          isExpanded ? "w-[240px]" : "w-[72px]",
          isMobileOpen ? "translate-x-0 w-[240px] shadow-[10px_0_40px_rgba(236,72,153,0.1)]" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-between md:justify-center border-b border-pink-100 shrink-0 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="flex items-center gap-3 w-full px-5">
             <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-rose-400 rounded-lg flex items-center justify-center shrink-0 shadow-sm border border-pink-200">
               <div className="w-4 h-4 bg-white rounded-full shadow-inner" />
             </div>
             {(isExpanded || isMobileOpen) && (
               <h1 className="text-lg font-bold tracking-tight text-gray-900 truncate">Metas Financeiras</h1>
             )}
          </div>
          <div className="md:hidden pr-4" onClick={(e) => { e.stopPropagation(); setIsMobileOpen(false); }}>
            <X className="w-5 h-5 text-gray-400 font-bold" />
          </div>
        </div>

        {/* Main Menu */}
        <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-1 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id as SidebarItem)}
                title={!isExpanded && !isMobileOpen ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium",
                  isActive 
                    ? "bg-gradient-to-r from-pink-400 to-fuchsia-400 text-white shadow-[0_4px_10px_rgba(236,72,153,0.2)] border border-pink-300" 
                    : "text-gray-500 hover:bg-pink-50 hover:text-pink-600"
                )}
              >
                <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-white" : "text-gray-400")} />
                {(isExpanded || isMobileOpen) && (
                  <div className="flex flex-1 items-center justify-between truncate">
                    <span className="truncate">{item.label}</span>
                    {('premium' in item && item.premium) && (
                      <span className="text-[10px] uppercase font-bold tracking-widest text-white bg-amber-400 px-1.5 py-0.5 rounded-md shadow-sm">Pró</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Menu */}
        <div className="p-3 border-t border-pink-100 flex flex-col gap-1 shrink-0">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id as SidebarItem)}
                title={!isExpanded && !isMobileOpen ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium",
                  isActive 
                    ? "bg-gradient-to-r from-pink-400 to-fuchsia-400 text-white shadow-[0_4px_10px_rgba(236,72,153,0.2)] border border-pink-300" 
                    : "text-gray-500 hover:bg-pink-50 hover:text-pink-600"
                )}
              >
                <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-white" : "text-gray-400")} />
                {(isExpanded || isMobileOpen) && (
                  <div className="flex flex-1 items-center justify-between truncate">
                    <span className="truncate">{item.label}</span>
                    {('premium' in item && item.premium) && (
                      <span className="text-[10px] uppercase font-bold tracking-widest text-white bg-amber-400 px-1.5 py-0.5 rounded-md shadow-sm">Pró</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
          <button
            onClick={() => {
              console.log("[LOGOUT_AUDIT] Botão 'Sair' pressionado no Sidebar.");
              signOut();
            }}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium text-red-400 hover:bg-red-50 hover:text-red-500 w-full mt-2"
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {(isExpanded || isMobileOpen) && <span>Sair</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
