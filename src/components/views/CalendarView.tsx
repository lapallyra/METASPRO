import React, { useState, useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { cn, formatCurrency } from '../../utils';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Target, 
  Sparkles, 
  Plus, 
  X, 
  AlertTriangle,
  Info,
  CheckCircle2,
  CalendarDays
} from 'lucide-react';

import { TransactionForm } from '../TransactionForm';
import { CommitmentForm } from '../CommitmentForm';
import { GoalForm } from '../GoalForm';

type CalendarMode = 'mensal' | 'semanal' | 'agenda';
type FilterType = 'todos' | 'ganhos' | 'gastos' | 'compromissos' | 'metas';

interface CalendarEvent {
  id: string;
  type: 'income' | 'expense' | 'commitment' | 'goal';
  name: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category?: string;
  priority?: string;
  additionalInfo?: string;
}

export const CalendarView: React.FC = () => {
  const { transactions, commitments, goals } = useFinance();

  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [mode, setMode] = useState<CalendarMode>('mensal');
  const [activeFilter, setActiveFilter] = useState<FilterType>('todos');
  
  // Creation modal state
  const [openModal, setOpenModal] = useState<'ganho' | 'gasto' | 'compromisso' | 'meta' | null>(null);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);

  // Month information
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekdayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  // Convert all entities to a common CalendarEvent format
  const allEvents = useMemo<CalendarEvent[]>(() => {
    const list: CalendarEvent[] = [];

    // Transactions (Ganhos e Gastos)
    transactions.forEach(t => {
      list.push({
        id: t.id,
        type: t.type === 'income' ? 'income' : 'expense',
        name: t.description,
        amount: t.amount,
        date: t.date,
        category: t.category,
        additionalInfo: t.isRecurring ? 'Recorrente' : undefined
      });
    });

    // Commitments
    commitments.forEach(c => {
      list.push({
        id: c.id,
        type: 'commitment',
        name: c.name,
        amount: c.monthlyAmount,
        date: c.dueDate,
        additionalInfo: `Parcela ${c.installmentsPaid + 1}/${c.installments}`
      });
    });

    // Goals (Metas)
    goals.forEach(g => {
      list.push({
        id: g.id,
        type: 'goal',
        name: g.name,
        amount: g.targetAmount || 0,
        date: g.targetDate,
        priority: g.priority
      });
    });

    return list;
  }, [transactions, commitments, goals]);

  // Helper helper to format dates consistently to YYYY-MM-DD
  const formatDateString = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Pre-calculate cumulative base balance *up to* the current navigated month
  const baseBalanceBeforeMonth = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    
    // Sum transactions before firstDayOfMonth
    return transactions.reduce((acc, t) => {
      const tDate = new Date(t.date);
      if (tDate < firstDayOfMonth) {
        return acc + (t.type === 'income' ? t.amount : -t.amount);
      }
      return acc;
    }, 0);
  }, [transactions, year, month]);

  // Daily analysis map containing sums of gains, expenses, commitments for each day, as well as calculated projected balance
  const dailyBalances = useMemo(() => {
    const daysInM = new Date(year, month + 1, 0).getDate();
    const map: Record<number, { gains: number; losses: number; balance: number }> = {};
    
    let runningBalance = baseBalanceBeforeMonth;

    for (let d = 1; d <= daysInM; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      
      const dayEvents = allEvents.filter(e => e.date === dateStr);
      
      let dayGains = 0;
      let dayLosses = 0;

      dayEvents.forEach(e => {
        if (e.type === 'income') {
          dayGains += e.amount;
        } else if (e.type === 'expense' || e.type === 'commitment') {
          dayLosses += e.amount;
        }
      });

      runningBalance = runningBalance + dayGains - dayLosses;

      map[d] = {
        gains: dayGains,
        losses: dayLosses,
        balance: runningBalance
      };
    }

    return map;
  }, [allEvents, baseBalanceBeforeMonth, year, month]);

  // Get days in grid for monthly view (including padding before/after)
  const monthDaysGrid = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const grid: { date: Date; isCurrentMonth: boolean; dayNumber: number }[] = [];

    // Prior month padding
    const prevMonthTotalDays = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = prevMonthTotalDays - i;
      grid.push({
        date: new Date(year, month - 1, d),
        isCurrentMonth: false,
        dayNumber: d
      });
    }

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      grid.push({
        date: new Date(year, month, d),
        isCurrentMonth: true,
        dayNumber: d
      });
    }

    // Next month padding (to complete multiples of 7)
    const currentGridLength = grid.length;
    const remaining = (7 - (currentGridLength % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      grid.push({
        date: new Date(year, month + 1, d),
        isCurrentMonth: false,
        dayNumber: d
      });
    }

    return grid;
  }, [year, month]);

  // Get 7 days for the weekly view centered around the selectedDate/currentDate
  const weekDays = useMemo(() => {
    const selectedTime = new Date(selectedDate);
    const dayOfWeek = selectedTime.getDay();
    const startOfWeek = new Date(selectedTime);
    startOfWeek.setDate(selectedTime.getDate() - dayOfWeek);

    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      week.push(d);
    }
    return week;
  }, [selectedDate]);

  // Filters events by the active sidebar/top-bar filter
  const filterEvents = (events: CalendarEvent[]) => {
    if (activeFilter === 'todos') return events;
    if (activeFilter === 'ganhos') return events.filter(e => e.type === 'income');
    if (activeFilter === 'gastos') return events.filter(e => e.type === 'expense');
    if (activeFilter === 'compromissos') return events.filter(e => e.type === 'commitment');
    if (activeFilter === 'metas') return events.filter(e => e.type === 'goal');
    return events;
  };

  // Group events for selectedDate to display in side panel
  const selectedDateStr = formatDateString(selectedDate);
  const selectedDateEvents = useMemo(() => {
    return allEvents.filter(e => e.date === selectedDateStr);
  }, [allEvents, selectedDateStr]);

  // Navigators
  const nextMonth = () => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
  };

  const prevMonth = () => {
    const prev = new Date(currentDate);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentDate(prev);
  };

  const nextWeek = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 7);
    setSelectedDate(next);
    setCurrentDate(next);
  };

  const prevWeek = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 7);
    setSelectedDate(prev);
    setCurrentDate(prev);
  };

  // Smart Warnings inside alerts
  const smartAlerts = useMemo(() => {
    const alerts: string[] = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Find if running balance drops negative this month
    let firstNegativeDay: { day: number; balance: number } | null = null;
    for (let d = 1; d <= daysInMonth; d++) {
      const info = dailyBalances[d];
      if (info && info.balance < 0) {
        firstNegativeDay = { day: d, balance: info.balance };
        break;
      }
    }
    
    if (firstNegativeDay) {
      alerts.push(`Cuidado! No dia ${firstNegativeDay.day}, seu saldo ficará negativo em ${formatCurrency(Math.abs(firstNegativeDay.balance))}. Procure reprogramar seus gastos.`);
    }

    // High expense day alerts
    for (let d = 1; d <= daysInMonth; d++) {
      const info = dailyBalances[d];
      if (info && info.losses > 1500) {
        alerts.push(`O dia ${d} deste mês possui despesas significativas que somam ${formatCurrency(info.losses)}. Garanta saldo preventivo.`);
      }
    }

    // Check upcoming commitment due dates
    const pendingCommitmentsCount = commitments.filter(c => {
      const diff = new Date(c.dueDate).getTime() - new Date().getTime();
      return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000;
    }).length;

    if (pendingCommitmentsCount > 0) {
      alerts.push(`Você possui ${pendingCommitmentsCount} compromisso(s) financeiro(s) vencendo nos próximos 7 dias. Organize seu fluxo de caixa.`);
    }

    if (alerts.length === 0) {
      alerts.push("Parabéns! Sua saúde financeira parece equilibrada e sem riscos identificados para o período.");
    }

    return alerts;
  }, [dailyBalances, commitments]);

  // Quick summary cards
  const monthlySummary = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    let totalCommitments = 0;

    allEvents.forEach(e => {
      const eDate = new Date(e.date);
      if (eDate.getMonth() === month && eDate.getFullYear() === year) {
        if (e.type === 'income') totalIncome += e.amount;
        else if (e.type === 'expense') totalExpenses += e.amount;
        else if (e.type === 'commitment') totalCommitments += e.amount;
      }
    });

    const netResult = totalIncome - totalExpenses - totalCommitments;

    return {
      totalIncome,
      totalExpenses,
      totalCommitments,
      netResult
    };
  }, [allEvents, month, year]);

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto flex flex-col gap-6 select-none relative pb-24">
      
      {/* Header e Navegação Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <span className="text-xs font-bold text-pink-500 uppercase tracking-[0.2em] mb-1 block">Controle Completo</span>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-8 h-8 text-pink-500" />
            Calendário Financeiro
          </h2>
        </div>

        {/* Abas de Visualização (Mensal, Semanal, Agenda) */}
        <div className="flex bg-pink-100/30 p-1 rounded-xl border border-pink-200/50 backdrop-blur-md self-start md:self-center">
          <button
            onClick={() => setMode('mensal')}
            className={cn(
              "px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all",
              mode === 'mensal' ? "bg-pink-500 text-white shadow-sm" : "text-pink-600 hover:text-pink-800"
            )}
          >
            Mensal
          </button>
          <button
            onClick={() => setMode('semanal')}
            className={cn(
              "px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all",
              mode === 'semanal' ? "bg-pink-500 text-white shadow-sm" : "text-pink-600 hover:text-pink-800"
            )}
          >
            Semanal
          </button>
          <button
            onClick={() => setMode('agenda')}
            className={cn(
              "px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all",
              mode === 'agenda' ? "bg-pink-500 text-white shadow-sm" : "text-pink-600 hover:text-pink-800"
            )}
          >
            Agenda
          </button>
        </div>
      </div>

      {/* Resumo Rápido do Mês de Navegação */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-xl border border-pink-100/80 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">Receita Prevista</p>
            <p className="text-xl font-black text-gray-900 mt-1">{formatCurrency(monthlySummary.totalIncome)}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center text-pink-600">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-pink-100/80 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">Despesas Registradas</p>
            <p className="text-xl font-black text-gray-900 mt-1">{formatCurrency(monthlySummary.totalExpenses)}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-pink-100/80 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">Compromissos do Mês</p>
            <p className="text-xl font-black text-gray-900 mt-1">{formatCurrency(monthlySummary.totalCommitments)}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className={cn(
          "p-4 rounded-xl border flex items-center justify-between shadow-sm",
          monthlySummary.netResult >= 0 ? "bg-pink-50/70 border-pink-200" : "bg-red-50/70 border-red-200"
        )}>
          <div>
            <p className="text-[10px] font-bold text-pink-500 uppercase tracking-widest">Resultado Simulado</p>
            <p className={cn(
              "text-xl font-black mt-1",
              monthlySummary.netResult >= 0 ? "text-pink-700" : "text-red-700"
            )}>
              {formatCurrency(monthlySummary.netResult)}
            </p>
          </div>
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs uppercase",
            monthlySummary.netResult >= 0 ? "bg-pink-100 text-pink-600" : "bg-red-100 text-red-600"
          )}>
            {monthlySummary.netResult >= 0 ? "+" : "-"}
          </div>
        </div>
      </div>

      {/* Controles de Navegação e Filtros */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-center bg-white/40 border border-pink-100/50 p-4 rounded-2xl backdrop-blur-md">
        
        {/* Controles Temporais (Janeiro 2026, Prev/Next) */}
        <div className="flex items-center gap-4">
          <button 
            onClick={mode === 'semanal' ? prevWeek : prevMonth}
            className="p-2 border border-pink-100 hover:bg-pink-50/80 text-pink-600 rounded-xl transition-all shadow-sm bg-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <h3 className="text-lg font-black font-sans text-gray-900 tracking-tight text-center min-w-[160px]">
            {mode === 'semanal' 
              ? `Semana de ${selectedDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}` 
              : `${monthNames[month]} ${year}`
            }
          </h3>

          <button 
            onClick={mode === 'semanal' ? nextWeek : nextMonth}
            className="p-2 border border-pink-100 hover:bg-pink-50/80 text-pink-600 rounded-xl transition-all shadow-sm bg-white"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              const today = new Date();
              setCurrentDate(today);
              setSelectedDate(today);
            }}
            className="text-xs tracking-widest uppercase font-black text-pink-600 hover:text-pink-800 transition-colors ml-2 border-b border-pink-300"
          >
            Hoje
          </button>
        </div>

        {/* Filtros de Eventos - Horizontal Scrollable on Mobile */}
        <div className="flex gap-2 max-w-full overflow-x-auto pb-1 sm:pb-0 scrollbar-none shrink-0">
          {(['todos', 'ganhos', 'gastos', 'compromissos', 'metas'] as FilterType[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                "px-3 py-1.5 rounded-full border text-xs font-black uppercase tracking-widest transition-all shadow-sm",
                activeFilter === filter 
                  ? "bg-pink-500 text-white border-pink-500" 
                  : "bg-white border-pink-100 text-pink-600 hover:bg-pink-50"
              )}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Conteúdo Principal do Calendário */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Lado Esquerdo/Centro: O Calendário/Semana/Agenda em Si */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* MENSAL */}
          {mode === 'mensal' && (
            <div className="glass-card rounded-2xl overflow-hidden border border-pink-100/80 shadow-md">
              <div className="grid grid-cols-7 border-b border-pink-100/50 bg-pink-50/40 text-center font-bold text-xs uppercase text-pink-500 tracking-wider py-3">
                {weekdayNames.map(day => <div key={day}>{day}</div>)}
              </div>
              
              <div className="grid grid-cols-7 bg-white/20 divide-x divide-y divide-pink-100/40 border-l border-t border-pink-100/30">
                {monthDaysGrid.map(({ date, isCurrentMonth, dayNumber }, idx) => {
                  const dateStr = formatDateString(date);
                  const isSelected = selectedDateStr === dateStr;
                  const isToday = formatDateString(new Date()) === dateStr;

                  // Events on this day
                  const dayEvents = filterEvents(allEvents.filter(e => e.date === dateStr));
                  const balanceInfo = dailyBalances[dayNumber];

                  return (
                    <div
                      key={`${dateStr}-${idx}`}
                      onClick={() => setSelectedDate(date)}
                      className={cn(
                        "min-h-[96px] sm:min-h-[110px] p-2 flex flex-col justify-between cursor-pointer transition-all hover:bg-pink-50/30 relative",
                        !isCurrentMonth && "bg-gray-50/40 text-gray-300 pointer-events-none opacity-40",
                        isCurrentMonth && "text-gray-900 bg-white/20",
                        isSelected && "ring-2 ring-pink-500 bg-pink-50/30 z-10",
                        isToday && "bg-gradient-to-br from-pink-500/10 step to-rose-500/5"
                      )}
                    >
                      {/* Day Number / Highlight */}
                      <div className="flex justify-between items-center">
                        {isToday ? (
                          <span className="w-6 h-6 flex items-center justify-center bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-full text-xs font-black">
                            {dayNumber}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-gray-500 ml-1">{dayNumber}</span>
                        )}

                        {/* Balance projection of the day */}
                        {isCurrentMonth && balanceInfo && (
                          <span className={cn(
                            "text-[9px] font-black font-mono tracking-tight",
                            balanceInfo.balance >= 0 ? "text-pink-600" : "text-red-500"
                          )}>
                            {balanceInfo.balance > 0 ? `R$ ${(balanceInfo.balance / 1000).toFixed(1)}k` : balanceInfo.balance < 0 ? `-R$ ${Math.abs(balanceInfo.balance / 1000).toFixed(1)}k` : "R$ 0"}
                          </span>
                        )}
                      </div>

                      {/* Day events badges */}
                      <div className="flex flex-col gap-1 mt-2 flex-grow overflow-hidden max-h-[50px] sm:max-h-[64px]">
                        {dayEvents.slice(0, 3).map((e) => {
                          let colorClass = "bg-pink-100 text-pink-600";
                          if (e.type === 'expense') colorClass = "bg-orange-100 text-orange-600";
                          if (e.type === 'commitment') colorClass = "bg-indigo-100 text-indigo-600";
                          if (e.type === 'goal') colorClass = "bg-purple-100 text-purple-600";

                          return (
                            <div 
                              key={e.id} 
                              className={cn("text-[9px] px-1.5 py-0.5 rounded font-bold truncate tracking-tight uppercase max-w-full", colorClass)}
                            >
                              {e.name}
                            </div>
                          );
                        })}
                        {dayEvents.length > 3 && (
                          <p className="text-[8px] font-black text-pink-400 uppercase text-center mt-0.5 font-mono">+{dayEvents.length - 3} mais</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SEMANAL */}
          {mode === 'semanal' && (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
              {weekDays.map((date) => {
                const dateStr = formatDateString(date);
                const isSelected = selectedDateStr === dateStr;
                const isToday = formatDateString(new Date()) === dateStr;
                const dayEvents = filterEvents(allEvents.filter(e => e.date === dateStr));
                
                const dNum = date.getDate();
                const mNum = date.getMonth();
                const dName = weekdayNames[date.getDay()];

                // Fetch day balance from lookup
                const balanceInfo = dailyBalances[dNum] || { balance: 0 };

                return (
                  <div
                    key={dateStr}
                    onClick={() => setSelectedDate(date)}
                    className={cn(
                      "glass-card p-4 rounded-xl border flex flex-col justify-between min-h-[200px] cursor-pointer transition-all hover:shadow-md",
                      isSelected ? "border-pink-500 shadow-[0_4px_15px_rgba(236,72,153,0.15)] ring-1 ring-pink-300" : "border-pink-100 hover:border-pink-300",
                      isToday && "bg-pink-50/45 border-pink-300"
                    )}
                  >
                    <div>
                      <div className="flex justify-between items-center border-b border-pink-100/30 pb-2 mb-3">
                        <span className="text-xs font-black text-pink-500 uppercase tracking-widest">{dName}</span>
                        <span className={cn(
                          "text-sm font-black w-6 h-6 flex items-center justify-center rounded-full",
                          isToday ? "bg-pink-500 text-white" : "text-gray-900"
                        )}>
                          {dNum}
                        </span>
                      </div>

                      {/* Balance info */}
                      <div className="mb-3 bg-pink-100/10 p-1.5 rounded-lg border border-pink-200/20 text-center">
                        <p className="text-[8px] font-bold text-pink-400 uppercase tracking-widest">Saldo Diário</p>
                        <p className={cn(
                          "text-xs font-bold font-mono tracking-tight mt-0.5",
                          balanceInfo.balance >= 0 ? "text-pink-600" : "text-red-500"
                        )}>
                          {formatCurrency(balanceInfo.balance)}
                        </p>
                      </div>

                      {/* Micro Cards */}
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-none">
                        {dayEvents.map(e => {
                          let typeColor = "border-l-pink-500 text-pink-600 bg-pink-50/50";
                          if (e.type === 'expense') typeColor = "border-l-orange-500 text-orange-600 bg-orange-50/50";
                          if (e.type === 'commitment') typeColor = "border-l-indigo-500 text-indigo-600 bg-indigo-50/50";
                          if (e.type === 'goal') typeColor = "border-l-purple-500 text-purple-600 bg-purple-50/50";

                          return (
                            <div 
                              key={e.id}
                              className={cn("text-[9px] font-bold p-1 border-l-2 rounded-r uppercase tracking-tight truncate", typeColor)}
                            >
                              {e.name}
                            </div>
                          );
                        })}
                        {dayEvents.length === 0 && (
                          <p className="text-[10px] text-gray-400 italic text-center py-4">Sem eventos</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* AGENDA */}
          {mode === 'agenda' && (
            <div className="glass-card rounded-2xl border border-pink-100/80 p-6 shadow-md flex flex-col gap-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-pink-500" />
                Linha do Tempo - Próximos Compromissos e Despesa
              </h3>
              
              <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-none pr-2">
                {allEvents
                  .filter(e => {
                    const eD = new Date(e.date);
                    return eD.getMonth() === month && eD.getFullYear() === year;
                  })
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .map(e => {
                    const eventDate = new Date(e.date);
                    const isToday = formatDateString(new Date()) === e.date;

                    return (
                      <div 
                        key={e.id} 
                        onClick={() => setSelectedDate(eventDate)}
                        className={cn(
                          "flex items-center gap-4 p-4 rounded-xl border border-white/60 bg-white/40 shadow-sm transition-all cursor-pointer hover:bg-pink-50/20 hover:scale-[1.01]",
                          selectedDateStr === e.date && "ring-2 ring-pink-400 bg-pink-100/10"
                        )}
                      >
                        <div className="flex flex-col items-center justify-center min-w-[50px] border-r border-pink-100/80 pr-4">
                          <span className="text-[10px] font-black text-pink-500 uppercase tracking-widest">
                            {weekdayNames[eventDate.getDay()]}
                          </span>
                          <span className="text-xl font-black text-gray-900">
                            {eventDate.getDate()}
                          </span>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={cn(
                              "text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                              e.type === 'income' ? "bg-pink-100 text-pink-600" :
                              e.type === 'expense' ? "bg-orange-100 text-orange-600" :
                              e.type === 'commitment' ? "bg-indigo-100 text-indigo-600" :
                              "bg-purple-100 text-purple-600"
                            )}>
                              {e.type === 'income' ? 'Ganho' : e.type === 'expense' ? 'Gasto' : e.type === 'commitment' ? 'Compromisso' : 'Meta'}
                            </span>
                            {isToday && <span className="text-[8px] uppercase tracking-widest font-black text-white bg-pink-500 px-1.5 py-0.5 rounded">Hoje</span>}
                          </div>
                          <h4 className="font-extrabold text-sm text-gray-900 truncate uppercase tracking-tight">{e.name}</h4>
                          {e.additionalInfo && <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">{e.additionalInfo}</p>}
                        </div>

                        <div className="text-right">
                          <p className="font-black text-sm text-gray-900 font-mono tracking-tight">
                            {formatCurrency(e.amount)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </div>
          )}

          {/* Painel de Alertas Inteligentes Integrado no Calendário */}
          <div className="glass-card p-6 rounded-2xl border border-pink-100/85">
            <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-pink-500" />
              Notificações e Alertas Inteligentes do Período
            </h4>
            <div className="space-y-3">
              {smartAlerts.map((alert, idx) => (
                <div key={idx} className="flex gap-3 items-start p-4 bg-white/40 rounded-xl border border-pink-100/40 text-sm font-medium text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </div>
                  <p className="leading-relaxed">{alert}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Lado Direito: PAINEL LATERAL DE DETALHES COMPLETOS DO DIA SELECIONADO */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="glass-card p-6 rounded-2xl border border-pink-100/80 shadow-md sticky top-6">
            <div className="border-b border-pink-100/60 pb-4 mb-4">
              <span className="text-[10px] font-bold text-pink-500 uppercase tracking-[0.2em]">Detalhes da Data</span>
              <h3 className="text-lg font-black text-gray-900 tracking-tight mt-1 uppercase">
                {selectedDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h3>
            </div>

            {/* Saldo Esperado do Dia */}
            <div className="bg-pink-500/10 border border-pink-500/20 rounded-xl p-4 mb-6 hover:bg-pink-500/15 transition-colors">
              <p className="text-[9px] font-bold text-pink-500 uppercase tracking-widest">Saldo Diário Previsto</p>
              <p className={cn(
                "text-2xl font-black font-mono tracking-tight mt-1",
                (dailyBalances[selectedDate.getDate()]?.balance || 0) >= 0 ? "text-pink-600" : "text-red-500"
              )}>
                {formatCurrency(dailyBalances[selectedDate.getDate()]?.balance || 0)}
              </p>
            </div>

            {/* Lista dos Eventos Filtrados para este Dia */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Eventos para este dia ({selectedDateEvents.length})</h4>
              
              {selectedDateEvents.length === 0 ? (
                <div className="py-8 flex flex-col items-center justify-center text-center text-pink-400">
                  <Info className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-xs font-extrabold uppercase">Folga Financeira</p>
                  <p className="text-[10px] text-gray-400 font-medium mt-1">Nenhum evento registrado nesta data.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto scrollbar-none pr-1">
                  {selectedDateEvents.map((e) => {
                    let containerBorder = "border-pink-200/60 bg-pink-50/15";
                    let iconColor = "text-pink-600";
                    let eventLabelValue = "+";

                    if (e.type === 'expense') {
                      containerBorder = "border-orange-200/60 bg-orange-50/15";
                      iconColor = "text-orange-500";
                      eventLabelValue = "-";
                    } else if (e.type === 'commitment') {
                      containerBorder = "border-indigo-200/60 bg-indigo-50/15";
                      iconColor = "text-indigo-500";
                      eventLabelValue = "-";
                    } else if (e.type === 'goal') {
                      containerBorder = "border-purple-200/60 bg-purple-50/15";
                      iconColor = "text-purple-500";
                      eventLabelValue = "🎯";
                    }

                    return (
                      <div 
                        key={e.id}
                        className={cn(
                          "p-4 rounded-xl border flex flex-col justify-between shadow-sm hover:scale-[1.02] transition-transform",
                          containerBorder
                        )}
                      >
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <span className={cn(
                            "text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                            e.type === 'income' ? "bg-pink-100 text-pink-600" :
                            e.type === 'expense' ? "bg-orange-100 text-orange-600" :
                            e.type === 'commitment' ? "bg-indigo-100 text-indigo-600" :
                            "bg-purple-100 text-purple-600"
                          )}>
                            {e.type.toUpperCase()}
                          </span>
                          {e.priority && (
                            <span className="text-[8px] font-bold bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded uppercase">
                              {e.priority} PR
                            </span>
                          )}
                        </div>

                        <h5 className="font-extrabold text-sm text-gray-900 tracking-tight uppercase truncate">{e.name}</h5>
                        
                        {e.category && <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">Cat: {e.category}</p>}
                        {e.additionalInfo && <p className="text-[10px] text-gray-400 font-medium mt-0.5">{e.additionalInfo}</p>}

                        <div className="flex justify-between items-center mt-3 border-t border-dashed border-gray-200/60 pt-2">
                          <span className="text-[10px] uppercase font-bold text-gray-500">Valor</span>
                          <span className={cn(
                            "font-black text-sm font-mono tracking-tight",
                            e.type === 'income' ? "text-pink-600" : "text-gray-900"
                          )}>
                            {eventLabelValue !== "🎯" && eventLabelValue} {formatCurrency(e.amount)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Criação Rápida a partir do Dia Selecionado */}
            <div className="mt-8 border-t border-dashed border-pink-100 pt-6">
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-3 text-center">Criar Registro p/ este dia</p>
              <div className="grid grid-cols-2 gap-2 text-center">
                <button 
                  onClick={() => { setOpenModal('ganho'); }}
                  className="px-3 py-2 text-[10px] font-black uppercase tracking-wider bg-white border border-pink-100/90 text-pink-600 hover:bg-pink-50/50 rounded-lg shadow-sm transition-all"
                >
                  Ganho
                </button>
                <button 
                  onClick={() => { setOpenModal('gasto'); }}
                  className="px-3 py-2 text-[10px] font-black uppercase tracking-wider bg-white border border-pink-100/90 text-orange-600 hover:bg-orange-50/50 rounded-lg shadow-sm transition-all"
                >
                  Gasto
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Botão flutuante para criação rápida de registros */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3 lg:hidden">
        {quickMenuOpen && (
          <div className="flex flex-col gap-2 items-end mb-2">
            <button 
              onClick={() => { setOpenModal('ganho'); setQuickMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-pink-50/80 text-pink-600 font-bold text-sm tracking-wide transition-colors"
            >
              Ganho <TrendingUp className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { setOpenModal('gasto'); setQuickMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-orange-50/80 text-orange-600 font-bold text-sm tracking-wide transition-colors"
            >
              Gasto <TrendingDown className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { setOpenModal('compromisso'); setQuickMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-indigo-50/80 text-indigo-600 font-bold text-sm tracking-wide transition-colors"
            >
              Compromisso <Clock className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { setOpenModal('meta'); setQuickMenuOpen(false); }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-full glass-card hover:bg-purple-50/80 text-purple-600 font-bold text-sm tracking-wide transition-colors"
            >
              Meta <Target className="w-4 h-4" />
            </button>
          </div>
        )}
        <button 
          onClick={() => setQuickMenuOpen(!quickMenuOpen)}
          className="w-14 h-14 glass-button-primary rounded-full shadow-[0_8px_20px_rgba(236,72,153,0.4)] flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        >
          <Plus className={cn("w-6 h-6 transition-transform duration-300", quickMenuOpen && "rotate-45")} />
        </button>
      </div>

      {/* Modals para criação rápida de itens, compartilhando com as views */}
      {openModal === 'ganho' && <TransactionForm onClose={() => setOpenModal(null)} initialType="income" />}
      {openModal === 'gasto' && <TransactionForm onClose={() => setOpenModal(null)} initialType="expense" />}
      {openModal === 'compromisso' && <CommitmentForm onClose={() => setOpenModal(null)} />}
      {openModal === 'meta' && <GoalForm onClose={() => setOpenModal(null)} />}

    </div>
  );
};
