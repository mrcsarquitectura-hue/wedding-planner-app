import { useState, useEffect } from 'react';
import type { Task } from '../App';
import type { Guest } from './GuestsView';
import type { CategoryBudget } from './BudgetView';

interface DashboardViewProps {
  tasks: Task[];
  guests: Guest[];
  budgetData: CategoryBudget[];
  onNavigate: (tab: string) => void;
  groomName?: string;
  brideName?: string;
  weddingDate?: string; // Formato 'YYYY-MM-DD'
  weddingCity?: string; // Ciudad personalizable
  weddingMotto?: string; // Frase o lema personalizable
}

export default function DashboardView({ 
  tasks, 
  guests, 
  budgetData, 
  onNavigate,
  brideName = 'Jazmine',
  groomName = 'Marcos',
  weddingDate = '2027-08-14',
  weddingCity = 'Arequipa',
  weddingMotto = 'Promesa de amor eterno'
}: DashboardViewProps) {
  
  // Generar iniciales automáticas (Novia • Novio)
  const brideInitial = brideName.trim().charAt(0).toUpperCase();
  const groomInitial = groomName.trim().charAt(0).toUpperCase();
  const initialsDisplay = `${brideInitial} • ${groomInitial}`;

  // Formateador limpio de fecha: "14 de Agosto, 2027"
  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, monthStr, dayStr] = dateStr.split('-');
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const monthIndex = parseInt(monthStr, 10) - 1;
    const day = parseInt(dayStr, 10);
    const monthName = monthNames[monthIndex] || '';

    return `${day} de ${monthName}, ${year}`;
  };

  // Calcular tiempo restante de forma inmediata
  const calculateTimeLeft = () => {
    const targetTime = new Date(`${weddingDate}T15:00:00`).getTime();
    const now = new Date().getTime();
    const difference = targetTime - now;

    if (difference > 0) {
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    }
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    const targetTime = new Date(`${weddingDate}T15:00:00`).getTime();
    
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [weddingDate]);

  // --- CÁLCULOS FINANCIEROS REALES ---
  let totalFinalBudget = 0;
  let totalPaidBudget = 0;

  budgetData.forEach(category => {
    category.expenses.forEach(expense => {
      const expenseCost = expense.finalCost > 0 ? expense.finalCost : expense.estimatedCost;
      totalFinalBudget += expenseCost;

      const expensePaid = expense.payments.reduce((sum, payment) => {
        return payment.status === 'PAGADO' ? sum + payment.amount : sum;
      }, 0);

      totalPaidBudget += expensePaid;
    });
  });

  const totalPendingBudget = Math.max(0, totalFinalBudget - totalPaidBudget);
  const budgetPaidPercent = totalFinalBudget > 0 ? Math.round((totalPaidBudget / totalFinalBudget) * 100) : 0;

  // --- CÁLCULOS DINÁMICOS DE TAREAS ---
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const taskProgressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // --- CÁLCULOS DINÁMICOS DE INVITADOS ---
  const validGuests = guests.filter(g => g.groupId !== 'Novios');
  const totalGuests = validGuests.length;
  const confirmedGuests = validGuests.filter(g => g.weddingStatus === 'Confirmado').length;
  const pendingGuests = validGuests.filter(g => g.weddingStatus === 'Pendiente').length;
  const cancelledGuests = validGuests.filter(g => g.weddingStatus === 'Cancelado').length;
  const guestProgressPercent = totalGuests > 0 ? Math.round((confirmedGuests / totalGuests) * 100) : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
        {/* 1. ENCABEZADO PRINCIPAL (HERO INDEPENDIENTE) */}
      <div 
        className="relative text-white py-20 px-6 text-center rounded-3xl shadow-2xl overflow-hidden bg-cover bg-center bg-stone-900 border border-stone-800"
        style={{ backgroundImage: `url('/pareja.jpg')` }}
      >
        {/* Capa oscura aislante para legibilidad perfecta */}
        <div className="absolute inset-0 bg-stone-950/75 backdrop-blur-[2px]"></div>

        <div className="relative z-10 animate-in zoom-in-95 duration-700 max-w-3xl mx-auto">
          
          {/* Iniciales dinámicas Novia • Novio (Responde al color de acento) */}
          <div className="flex justify-center items-center gap-3 mb-4 text-(--color-accent)">
            <span className="h-px w-12 bg-(--color-accent)/60"></span>
            <span className="text-xs uppercase tracking-[0.4em] font-serif font-bold">{initialsDisplay}</span>
            <span className="h-px w-12 bg-(--color-accent)/60"></span>
          </div>

          {/* Encabezado con Ciudad Dinámica */}
          <p className="text-[11px] uppercase tracking-[0.35em] text-stone-300 mb-3 font-medium">
            Nuestra Boda • {weddingCity}
          </p>
          
          {/* Nombres con Serif Clásica fija y signo & adaptable */}
          <h1 className="text-5xl md:text-6xl font-serif font-normal tracking-wide text-white mb-3">
            {brideName} <span className="text-(--color-accent) font-serif italic mx-1">&</span> {groomName}
          </h1>
          
          {/* Fecha limpia + Frase personalizable */}
          <p className="text-base text-stone-200 font-serif italic font-light mb-10">
            {formatDisplayDate(weddingDate)} — {weddingMotto}
          </p>

          {/* Widget de Cuenta Regresiva con Borde de Acento y Efecto Pulso */}
          <div className="relative max-w-lg mx-auto group">
            <div className="absolute -inset-0.5 bg-linear-to-r from-(--color-accent)/20 via-(--color-accent)/40 to-(--color-accent)/20 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition duration-1000 animate-pulse"></div>

            <div className="relative grid grid-cols-4 gap-3 bg-stone-900/60 p-6 rounded-2xl border border-(--color-accent)/40 shadow-2xl backdrop-blur-md">
              {[ 
                { value: timeLeft.days, label: 'Días' },
                { value: timeLeft.hours, label: 'Horas' },
                { value: timeLeft.minutes, label: 'Minutos' },
                { value: timeLeft.seconds, label: 'Segundos' }
              ].map((item, index) => (
                <div key={item.label} className={`text-center ${index > 0 ? 'border-l border-white/10' : ''}`}>
                  <span className="block text-3xl md:text-4xl font-bold font-serif text-white">
                    {item.value}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-(--color-accent) mt-1 block font-semibold">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* 2. WIDGETS DE RESUMEN EJECUTIVO */}
      <div className="space-y-5">
        <div className="flex justify-between items-center px-1">
          <h2 className="ui-title-xl">Resumen de Planificación</h2>
          <span className="text-xs bg-(--color-primary) text-white px-4 py-1.5 rounded-full font-medium flex items-center gap-1.5 shadow-xs border border-(--color-surface)">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-(--color-accent) opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-(--color-accent)"></span>
            </span>
            Estado: En marcha ✨
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Widget Financiero */}
          <div 
            onClick={() => onNavigate('presupuesto')}
            className="bg-white p-7 rounded-3xl border border-(--color-surface) shadow-xs hover:border-(--color-primary) hover:shadow-md cursor-pointer transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="ui-label">Salud Financiera</h3>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                {budgetPaidPercent}% pagado
              </span>
            </div>

            <p className="text-4xl font-serif-dynamic font-bold text-(--color-primary) mb-1.5">S/ {totalFinalBudget.toLocaleString()}</p>
            <p className="text-xs text-(--color-secondary) mb-5">Costo Total de la Boda</p>

            <div className="w-full bg-(--color-surface) h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-(--color-primary) h-full rounded-full transition-all duration-500" 
                style={{ width: `${budgetPaidPercent}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center text-xs text-(--color-secondary) mt-3 font-medium">
              <span>Pagado: <strong className="text-emerald-800">S/ {totalPaidBudget.toLocaleString()}</strong></span>
              <span>Pendiente: <strong className="text-(--color-primary)">S/ {totalPendingBudget.toLocaleString()}</strong></span>
            </div>
          </div>

          {/* Widget de Invitados */}
          <div 
            onClick={() => onNavigate('invitados')}
            className="bg-white p-7 rounded-3xl border border-(--color-surface) shadow-xs hover:border-(--color-primary) hover:shadow-md cursor-pointer transition-all duration-300 transform hover:-translate-y-1"
          >
            <h3 className="ui-label mb-3">Control de Invitados</h3>
            <p className="text-4xl font-serif-dynamic font-bold text-(--color-primary) mb-1.5">{confirmedGuests} / {totalGuests}</p>
            <p className="text-xs text-(--color-secondary) mb-5">Pases confirmados (RSVP)</p>
            
            <div className="w-full bg-(--color-surface) h-2.5 rounded-full overflow-hidden">
              <div className="bg-(--color-accent) h-full rounded-full transition-all duration-500" style={{ width: `${guestProgressPercent}%` }}></div>
            </div>

            <div className="flex justify-between items-center text-xs text-(--color-secondary) mt-3 font-medium">
              <span>Pendientes: {pendingGuests}</span>
              {cancelledGuests > 0 ? (
                <span className="text-rose-600 font-semibold">Cancelados: {cancelledGuests}</span>
              ) : (
                <span>{guestProgressPercent}% confirmados</span>
              )}
            </div>
          </div>

          {/* Widget de Checklist & Tareas */}
          <div 
            onClick={() => onNavigate('checklist')}
            className="bg-white p-7 rounded-3xl border border-(--color-surface) shadow-xs hover:border-(--color-primary) hover:shadow-md cursor-pointer transition-all duration-300 transform hover:-translate-y-1"
          >
            <h3 className="ui-label mb-3">Checklist & Tareas</h3>
            <p className="text-4xl font-serif-dynamic font-bold text-(--color-primary) mb-1.5">{completedTasks} / {totalTasks}</p>
            <p className="text-xs text-(--color-secondary) mb-5">Tareas de la boda completadas</p>
            
            <div className="w-full bg-(--color-surface) h-2.5 rounded-full overflow-hidden">
              <div className="bg-(--color-primary) h-full rounded-full transition-all duration-500" style={{ width: `${taskProgressPercent}%` }}></div>
            </div>
            
            <div className="flex justify-between text-xs text-(--color-secondary) mt-3 font-medium">
              <span>Pendientes: {totalTasks - completedTasks}</span>
              <span>{taskProgressPercent}% avance</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}