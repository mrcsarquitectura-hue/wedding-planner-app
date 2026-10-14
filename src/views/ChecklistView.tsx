import React, { useState } from 'react';
import { type VendorCategory } from '../types/weddingConstants';
import type { Task } from '../App';
import type { CategoryBudget, ExpenseItem } from './BudgetView';

interface ChecklistViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  budgetData: CategoryBudget[];
  setBudgetData: React.Dispatch<React.SetStateAction<CategoryBudget[]>>;
  categories: VendorCategory[]; // <-- Nueva prop unificada
  onNavigate?: (tab: string, categoryId?: string) => void;
  groomName: string;
  brideName: string;
  weddingDate: string;
}

export default function ChecklistView({ 
  tasks, 
  setTasks, 
  budgetData, 
  setBudgetData,
  categories,
  onNavigate,
  groomName,
  brideName,
  weddingDate
}: ChecklistViewProps) {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Estado para alternar la vista principal entre 'list' y 'calendar'
  const [mainViewMode, setMainViewMode] = useState<'list' | 'calendar'>('list');
  const [calendarViewMode, setCalendarViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState<Partial<Task>>({
    title: '',
    description: '',
    note: '',
    category: categories[0]?.label || 'Local',
    dueDate: new Date().toISOString().split('T')[0],
    status: 'to-do',
    expense: undefined
  });

  const [showExpenseSection, setShowExpenseSection] = useState(false);
  const [selectedCategoryForExpense, setSelectedCategoryForExpense] = useState<string>(categories[0]?.label || 'Local');
  const [selectedExpenseId, setSelectedExpenseId] = useState<string>('');
  const [newExpenseReason, setNewExpenseReason] = useState('');
  const [newExpenseCost, setNewExpenseCost] = useState('');

  const [isUnlinkModalOpen, setIsUnlinkModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const todayStr = new Date().toISOString().split('T')[0];

  const formatWeddingDateDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatMonthYear = (dateStr: string) => {
    if (!dateStr) return 'Sin fecha';
    const [year, month, day] = dateStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const monthName = date.toLocaleString('es-ES', { month: 'long' });
    const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    return `${capitalizedMonth} ${year}`;
  };

  const formatShortDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const monthName = date.toLocaleString('es-ES', { month: 'long' });
    const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    return `${capitalizedMonth} ${parseInt(day)}`;
  };

  const getExistingExpensesForCategory = (categoryLabel: string): ExpenseItem[] => {
    const catDef = categories.find(c => c.label === categoryLabel);
    if (!catDef) return [];
    const catData = budgetData.find(b => b.categoryId === catDef.id);
    return catData ? catData.expenses : [];
  };

  const getLinkedExpenseDetails = () => {
    if (!currentTask.expense) return null;
    const catDef = categories.find(c => c.label === currentTask.expense?.expenseCategory);
    if (!catDef) return null;
    const catData = budgetData.find(b => b.categoryId === catDef.id);
    if (!catData) return null;
    const matchingExpense = catData.expenses.find(
      e => (currentTask.expense?.expenseId && e.id === currentTask.expense.expenseId) || e.name === currentTask.expense?.reason
    );
    if (!matchingExpense) return null;
    const paidSum = matchingExpense.payments.reduce((acc, p) => p.status === 'PAGADO' ? acc + p.amount : acc, 0);
    const hasFinalCost = matchingExpense.finalCost > 0;
    const costToDisplay = hasFinalCost ? matchingExpense.finalCost : matchingExpense.estimatedCost;
    return {
      name: matchingExpense.name,
      cost: costToDisplay,
      hasFinalCost,
      paid: paidSum,
      categoryId: catDef.id
    };
  };

  const getExpenseFinancialsFromBudget = (task: Task) => {
    if (!task.expense) return null;
    const catDefSafe = categories.find(c => c.label === task.expense?.expenseCategory);
    if (!catDefSafe) return null;
    const catData = budgetData.find(b => b.categoryId === catDefSafe.id);
    if (!catData) return null;
    const matchingExpense = catData.expenses.find(
      e => (task.expense?.expenseId && e.id === task.expense.expenseId) || e.name === task.expense?.reason
    );
    if (!matchingExpense) return null;
    const paidSum = matchingExpense.payments.reduce((acc, p) => p.status === 'PAGADO' ? acc + p.amount : acc, 0);
    const hasFinalCost = matchingExpense.finalCost > 0;
    return {
      paid: paidSum,
      cost: hasFinalCost ? matchingExpense.finalCost : matchingExpense.estimatedCost,
      hasFinalCost
    };
  };

  const filteredTasks = tasks.filter(task => {
    const isOverdue = task.status === 'to-do' && task.dueDate < todayStr;
    
    if (selectedStatus && task.status !== selectedStatus) return false;
    
    if (selectedMonth) {
      if (selectedMonth === 'Vencidas') {
        if (!isOverdue) return false;
      } else {
        if (formatMonthYear(task.dueDate) !== selectedMonth) return false;
      }
    }
    
    if (selectedCategory && task.category !== selectedCategory) return false;
    
    return true;
  });

  const overdueTasks = filteredTasks.filter(t => t.status === 'to-do' && t.dueDate < todayStr);
  const remainingTasks = filteredTasks.filter(t => !(t.status === 'to-do' && t.dueDate < todayStr));

  const tasksByMonth: { [key: string]: Task[] } = {};
  remainingTasks.forEach(task => {
    const monthKey = formatMonthYear(task.dueDate);
    if (!tasksByMonth[monthKey]) {
      tasksByMonth[monthKey] = [];
    }
    tasksByMonth[monthKey].push(task);
  });

  const availableMonths = Array.from(new Set(tasks.map(t => formatMonthYear(t.dueDate))));

  const handleOpenNewTask = () => {
    const defaultCat = categories[0]?.label || 'Local';
    setCurrentTask({
      title: '',
      description: '',
      note: '',
      category: defaultCat,
      dueDate: todayStr,
      status: 'to-do',
      expense: undefined
    });
    setShowExpenseSection(false);
    setSelectedCategoryForExpense(defaultCat);
    setSelectedExpenseId('');
    setNewExpenseReason('');
    setNewExpenseCost('');
    setIsDrawerOpen(true);
  };

  const handleSelectTask = (task: Task) => {
    setCurrentTask({ ...task });
    const fin = getExpenseFinancialsFromBudget(task);
    if (task.expense && fin) {
      setShowExpenseSection(true);
      setSelectedCategoryForExpense(task.expense.expenseCategory || categories[0]?.label || 'Local');
      setSelectedExpenseId(task.expense.expenseId || '');
      setNewExpenseReason(task.expense.reason || '');
      setNewExpenseCost(task.expense.totalCost.toString());
    } else {
      const defaultCat = task.category || categories[0]?.label || 'Local';
      setShowExpenseSection(false);
      setSelectedCategoryForExpense(defaultCat);
      setSelectedExpenseId('');
      setNewExpenseReason('');
      setNewExpenseCost('');
    }
    setIsDrawerOpen(true);
  };

  const handleExpenseDropdownChange = (value: string) => {
    setSelectedExpenseId(value);
    if (value !== 'new' && value !== '') {
      const existingExpenses = getExistingExpensesForCategory(selectedCategoryForExpense);
      const targetExp = existingExpenses.find(e => e.id === value);
      if (targetExp) {
        const expenseObj = {
          expenseCategory: selectedCategoryForExpense,
          expenseId: targetExp.id,
          reason: targetExp.name,
          totalCost: targetExp.estimatedCost
        };
        setCurrentTask(prev => ({ ...prev, expense: expenseObj }));
      }
    } else if (value === 'new') {
      setNewExpenseReason(currentTask.title || '');
      setNewExpenseCost('');
    }
  };

  const handleSaveNewRelatedExpense = () => {
    const taskId = currentTask.id || Date.now().toString();
    const catDef = categories.find(c => c.label === selectedCategoryForExpense) || categories[0];
    const categoryId = catDef.id;

    const costVal = parseFloat(newExpenseCost) || 0;
    const reasonVal = newExpenseReason.trim() || currentTask.title || 'Nuevo Gasto';
    const newExpenseId = `task-exp-${taskId}`;

    const expenseObj = {
      expenseCategory: selectedCategoryForExpense,
      expenseId: newExpenseId,
      reason: reasonVal,
      totalCost: costVal
    };

    setBudgetData(prev => {
      let updated = prev.map(cat => ({
        ...cat,
        expenses: cat.expenses.filter(e => e.id !== newExpenseId)
      }));

      const newExpenseItem: ExpenseItem = {
        id: newExpenseId,
        name: reasonVal,
        estimatedCost: costVal,
        finalCost: 0,
        note: `Vinculado a tarea: ${currentTask.title || 'Nueva tarea'}`,
        payments: []
      };

      const targetCategoryIndex = updated.findIndex(b => b.categoryId === categoryId);
      if (targetCategoryIndex >= 0) {
        updated[targetCategoryIndex] = {
          ...updated[targetCategoryIndex],
          expenses: [...updated[targetCategoryIndex].expenses, newExpenseItem]
        };
      } else {
        updated.push({
          categoryId,
          expenses: [newExpenseItem]
        });
      }
      return updated;
    });

    setCurrentTask(prev => ({ ...prev, expense: expenseObj }));
  };

  const handleSaveTask = () => {
    if (!currentTask.title) return;
    const taskId = currentTask.id || Date.now().toString();
    const taskToSave: Task = {
      ...(currentTask as Task),
      id: taskId,
      status: currentTask.status || 'to-do',
      expense: currentTask.expense
    };

    if (currentTask.id) {
      setTasks(tasks.map(t => t.id === currentTask.id ? taskToSave : t));
    } else {
      setTasks([taskToSave, ...tasks]);
    }
    setIsDrawerOpen(false);
  };

  const handleConfirmUnlink = () => {
    setCurrentTask(prev => ({ ...prev, expense: undefined }));
    setShowExpenseSection(false);
    setSelectedExpenseId('');
    if (currentTask.id) {
      setTasks(tasks.map(t => t.id === currentTask.id ? { ...t, expense: undefined } : t));
    }
    setIsUnlinkModalOpen(false);
  };

  const handleToggleComplete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'completed' ? 'to-do' : 'completed' } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    setIsDrawerOpen(false);
  };

  const linkedDetails = getLinkedExpenseDetails();

  const renderTaskCard = (task: Task) => {
    const fin = getExpenseFinancialsFromBudget(task);
    const isOverdue = task.status === 'to-do' && task.dueDate < todayStr;
    const isCompleted = task.status === 'completed';
    const isHovered = hoveredTaskId === task.id;

    return (
      <div 
        key={task.id}
        onClick={() => handleSelectTask(task)}
        className={`bg-white p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between shadow-xs hover:shadow-md ${
          isCompleted ? 'border-emerald-200 bg-emerald-50/10 opacity-80' : 'border-(--color-surface) hover:border-(--color-primary)'
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <button 
            type="button"
            onClick={(e) => handleToggleComplete(task.id, e)}
            onMouseEnter={() => setHoveredTaskId(task.id)}
            onMouseLeave={() => setHoveredTaskId(null)}
            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 ${
              isCompleted || isHovered 
                ? 'bg-[#00b050] border-[#00b050] text-white shadow-xs' 
                : 'border-stone-300 hover:border-[#00b050]'
            }`}
            title={isCompleted ? 'Marcar como pendiente' : 'Marcar como completada'}
          >
            {(isCompleted || isHovered) && (
              <svg className="w-4 h-4 stroke-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          <div className="min-w-0">
            <h4 className={`font-medium text-base transition-all duration-200 ${
              isCompleted || isHovered ? 'line-through text-stone-500' : 'text-(--color-primary)'
            }`}>
              {task.title}
            </h4>

            <div className="flex flex-wrap items-center gap-2.5 mt-1 text-xs">
              <span className={`font-medium ${isOverdue ? 'text-rose-600 font-semibold' : 'text-stone-400'}`}>
                {formatShortDate(task.dueDate)}
              </span>

              <span className="bg-(--color-surface) px-2 py-0.5 rounded-md text-(--color-secondary) text-[11px] font-medium border border-(--color-surface)">
                {task.category}
              </span>

              {fin && (
                <div className="flex items-center gap-1.5 text-stone-500 font-serif-dynamic font-bold ml-1">
                  <svg className="w-3.5 h-3.5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>S/ {fin.cost.toLocaleString()}</span>
                  {fin.paid > 0 && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-sans font-semibold">
                      Pagado: S/ {fin.paid.toLocaleString()}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 relative pb-16">
      
      {/* 1. ENCABEZADO Y BARRA DE PROGRESO */}
      <div className="bg-white p-6 rounded-3xl border border-(--color-surface) shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-2/3">
          <h1 className="ui-title-xl mb-1">Checklist de Boda</h1>
          <p className="text-xs text-(--color-secondary) mb-3">
            {groomName} y {brideName} han completado <strong className="text-(--color-primary)">{completedTasks} de {totalTasks}</strong> tareas ({progressPercent}%)
          </p>
          <div className="w-full bg-(--color-surface) h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-(--color-primary) h-full transition-all duration-500 rounded-full" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Botón Alternar Lista / Calendario */}
          <button 
            onClick={() => setMainViewMode(mainViewMode === 'list' ? 'calendar' : 'list')} 
            className={`flex items-center gap-2 px-4 py-2.5 border text-xs font-semibold rounded-2xl transition shadow-xs cursor-pointer ${
              mainViewMode === 'calendar' ? 'bg-(--color-primary) text-(--color-on-primary) border-(--color-primary)' : 'bg-white border-(--color-surface) text-(--color-primary) hover:bg-(--color-surface)/40'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {mainViewMode === 'list' ? 'Ver Calendario' : 'Ver Lista'}
          </button>

          {/* Botón Imprimir */}
          <button 
            onClick={() => setIsPrintModalOpen(true)} 
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-(--color-surface) text-(--color-primary) text-xs font-semibold rounded-2xl hover:bg-(--color-surface)/40 transition shadow-xs cursor-pointer"
          >
            <svg className="w-4 h-4 text-(--color-primary)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Imprimir
          </button>
        </div>
      </div>

      {/* 2. CONTENIDO PRINCIPAL */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* PANEL DE FILTROS (IZQUIERDA) */}
        <div className="lg:col-span-1 space-y-6 text-sm">
          
          {(selectedStatus || selectedMonth || selectedCategory) && (
            <div className="space-y-2 pb-4 border-b border-(--color-surface)">
              <span className="text-[10px] uppercase tracking-tight text-(--color-secondary) font-bold block">Filtros Activos:</span>
              <div className="flex flex-wrap gap-2">
                {selectedStatus && (
                  <span className="inline-flex items-center gap-1.5 bg-(--color-primary) text-(--color-on-primary) text-xs px-2.5 py-1 rounded-lg font-medium">
                    {selectedStatus === 'to-do' ? 'Pendientes' : 'Completadas'}
                    <button onClick={() => setSelectedStatus(null)} className="hover:text-white font-bold cursor-pointer">×</button>
                  </span>
                )}
                {selectedMonth && (
                  <span className="inline-flex items-center gap-1.5 bg-(--color-primary) text-(--color-on-primary) text-xs px-2.5 py-1 rounded-lg font-medium">
                    {selectedMonth}
                    <button onClick={() => setSelectedMonth(null)} className="hover:text-white font-bold cursor-pointer">×</button>
                  </span>
                )}
                {selectedCategory && (
                  <span className="inline-flex items-center gap-1.5 bg-(--color-primary) text-(--color-on-primary) text-xs px-2.5 py-1 rounded-lg font-medium">
                    {selectedCategory}
                    <button onClick={() => setSelectedCategory(null)} className="hover:text-white font-bold cursor-pointer">×</button>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* ESTADO DE TAREA */}
          <div>
            <h3 className="ui-label mb-3">Estado de Tarea</h3>
            <div className="space-y-1.5">
              <button onClick={() => setSelectedStatus(null)} className={`w-full flex justify-between items-center px-2 py-1 rounded-lg transition cursor-pointer ${selectedStatus === null ? 'font-bold text-(--color-primary)' : 'text-(--color-secondary)'}`}>
                <span>Todas</span>
                <span className="text-xs text-stone-400">{tasks.length}</span>
              </button>

              <button onClick={() => setSelectedStatus('to-do')} className={`w-full flex justify-between items-center px-2 py-1 rounded-lg transition cursor-pointer ${selectedStatus === 'to-do' ? 'font-bold text-(--color-primary)' : 'text-(--color-secondary)'}`}>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span>Pendientes</span>
                </div>
                <span className="text-xs text-stone-400">{tasks.filter(t => t.status === 'to-do').length}</span>
              </button>

              <button onClick={() => setSelectedStatus('completed')} className={`w-full flex justify-between items-center px-2 py-1 rounded-lg transition cursor-pointer ${selectedStatus === 'completed' ? 'font-bold text-(--color-primary)' : 'text-(--color-secondary)'}`}>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00b050] shrink-0"></span>
                  <span>Completadas</span>
                </div>
                <span className="text-xs text-stone-400">{tasks.filter(t => t.status === 'completed').length}</span>
              </button>
            </div>
          </div>

          <hr className="border-(--color-surface)" />

          {/* POR FECHA */}
          <div>
            <h3 className="ui-label mb-3">Por Fecha</h3>
            <div className="relative pl-6 space-y-3">
              <div className="absolute left-[5.5px] top-2 bottom-2 w-px bg-stone-300"></div>

              {tasks.some(t => t.status === 'to-do' && t.dueDate < todayStr) && (
                <div className="relative flex items-center justify-between">
                  <div className={`absolute -left-5.75 w-3 h-3 rounded-full border-2 bg-white ${selectedMonth === 'Vencidas' ? 'border-(--color-primary) bg-(--color-primary)' : 'border-stone-400'}`}></div>
                  <button 
                    onClick={() => setSelectedMonth(selectedMonth === 'Vencidas' ? null : 'Vencidas')}
                    className={`text-left text-xs transition cursor-pointer flex-1 ${selectedMonth === 'Vencidas' ? 'font-bold text-rose-700' : 'text-stone-600 hover:text-(--color-primary)'}`}
                  >
                    Vencidas
                  </button>
                  <span className="text-xs text-stone-400 font-medium">
                    {tasks.filter(t => t.status === 'to-do' && t.dueDate < todayStr).length}
                  </span>
                </div>
              )}

              {availableMonths.map(month => {
                const count = tasks.filter(t => formatMonthYear(t.dueDate) === month).length;
                const isSelected = selectedMonth === month;
                return (
                  <div key={month} className="relative flex items-center justify-between">
                    <div className={`absolute -left-5.75 w-3 h-3 rounded-full border-2 bg-white ${isSelected ? 'border-(--color-primary) bg-(--color-primary)' : 'border-stone-400'}`}></div>
                    <button 
                      onClick={() => setSelectedMonth(isSelected ? null : month)}
                      className={`text-left text-xs transition cursor-pointer flex-1 capitalize ${isSelected ? 'font-bold text-(--color-primary)' : 'text-stone-600 hover:text-(--color-primary)'}`}
                    >
                      {month}
                    </button>
                    <span className="text-xs text-stone-400 font-medium">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <hr className="border-(--color-surface)" />

          {/* POR CATEGORÍA (CONSUMIENDO CATEGORÍAS UNIFICADAS) */}
          <div>
            <h3 className="ui-label mb-3">Por Categoría</h3>
            <div className="space-y-1.5">
              {categories.map(cat => {
                const count = tasks.filter(t => t.category === cat.label).length;
                const isSelected = selectedCategory === cat.label;
                return (
                  <button 
                    key={cat.id}
                    onClick={() => setSelectedCategory(isSelected ? null : cat.label)}
                    className={`w-full flex justify-between items-center px-2 py-1 rounded-lg transition text-xs cursor-pointer ${
                      isSelected ? 'font-bold text-(--color-primary) bg-(--color-surface)/60' : 'text-(--color-secondary) hover:bg-(--color-surface)/30'
                    }`}
                  >
                    <span className="truncate">{cat.label}</span>
                    <span className="text-[11px] text-stone-400 font-medium shrink-0 ml-2">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* CONTENIDO DERECHO: LISTA DE TAREAS O VISTA DE CALENDAR INTEGRADA */}
        <div className="lg:col-span-3 space-y-6">
          
          <button 
            onClick={handleOpenNewTask}
            className="w-full bg-white border-2 border-dashed border-(--color-accent)/60 hover:border-(--color-primary) p-4 rounded-2xl flex items-center justify-center gap-2 text-(--color-primary) font-medium hover:bg-(--color-surface)/30 transition cursor-pointer shadow-xs"
          >
            <span className="w-6 h-6 rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center font-bold text-sm">+</span>
            Añadir una nueva tarea
          </button>

          {mainViewMode === 'list' ? (
            /* VISTA DE LISTA */
            filteredTasks.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-(--color-surface) text-(--color-secondary)">
                <p className="font-serif-dynamic text-lg text-(--color-primary)">No hay tareas que coincidan con los filtros</p>
              </div>
            ) : (
              <div className="space-y-8">
                {overdueTasks.length > 0 && selectedMonth !== 'Vencidas' && (!selectedStatus || selectedStatus === 'to-do') && !selectedCategory && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 pb-1 border-b border-rose-200">
                      <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                      <h3 className="font-serif-dynamic font-bold text-xl text-rose-700 capitalize">
                        Vencidas ({overdueTasks.length})
                      </h3>
                    </div>
                    <div className="space-y-2.5">
                      {overdueTasks.map(task => renderTaskCard(task))}
                    </div>
                  </div>
                )}

                {Object.keys(tasksByMonth).map(monthName => {
                  const monthTasks = tasksByMonth[monthName];
                  if (monthTasks.length === 0) return null;

                  return (
                    <div key={monthName} className="space-y-3">
                      <div className="pb-1 border-b border-(--color-surface)">
                        <h3 className="font-serif-dynamic font-bold text-xl text-(--color-primary) capitalize">
                          {monthName} ({monthTasks.length})
                        </h3>
                      </div>
                      <div className="space-y-2.5">
                        {monthTasks.map(task => renderTaskCard(task))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            /* VISTA DE CALENDARIO INTEGRADA EN EL LAYOUT */
            <div className="bg-white rounded-3xl border border-(--color-surface) p-6 space-y-6 shadow-xs">
              
              {/* Controles de Navegación del Calendario */}
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-(--color-surface) pb-4">
                <div className="flex items-center gap-3">
                  <h3 className="ui-title-lg capitalize">
                    {currentCalendarDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}
                  </h3>
                  <div className="flex items-center gap-1 bg-(--color-surface) border border-(--color-surface) rounded-xl p-1 shadow-xs">
                    <button 
                      onClick={() => {
                        const d = new Date(currentCalendarDate);
                        if (calendarViewMode === 'month') d.setMonth(d.getMonth() - 1);
                        else if (calendarViewMode === 'week') d.setDate(d.getDate() - 7);
                        else d.setDate(d.getDate() - 1);
                        setCurrentCalendarDate(d);
                      }} 
                      className="px-2.5 py-1 text-xs font-bold text-(--color-primary) hover:bg-white rounded-lg cursor-pointer"
                    >
                      ◀
                    </button>
                    <button 
                      onClick={() => setCurrentCalendarDate(new Date())} 
                      className="px-3 py-1 text-xs font-semibold text-(--color-primary) hover:bg-white rounded-lg cursor-pointer"
                    >
                      Hoy
                    </button>
                    <button 
                      onClick={() => {
                        const d = new Date(currentCalendarDate);
                        if (calendarViewMode === 'month') d.setMonth(d.getMonth() + 1);
                        else if (calendarViewMode === 'week') d.setDate(d.getDate() + 7);
                        else d.setDate(d.getDate() + 1);
                        setCurrentCalendarDate(d);
                      }} 
                      className="px-2.5 py-1 text-xs font-bold text-(--color-primary) hover:bg-white rounded-lg cursor-pointer"
                    >
                      ▶
                    </button>
                  </div>
                </div>

                {/* Sub-selector Mes / Semana / Día */}
                <div className="bg-(--color-surface) p-1 rounded-xl border border-(--color-surface) flex gap-1">
                  {(['month', 'week', 'day'] as const).map(mode => (
                    <button
                      key={mode}
                      onClick={() => setCalendarViewMode(mode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer capitalize ${
                        calendarViewMode === mode ? 'bg-(--color-primary) text-(--color-on-primary)' : 'text-(--color-secondary) hover:bg-white'
                      }`}
                    >
                      {mode === 'month' ? 'Mes' : mode === 'week' ? 'Semana' : 'Día'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Renderizado de Vistas del Calendario */}
              {calendarViewMode === 'month' && (() => {
                const year = currentCalendarDate.getFullYear();
                const month = currentCalendarDate.getMonth();
                const firstDayIndex = new Date(year, month, 1).getDay();
                const totalDays = new Date(year, month + 1, 0).getDate();
                const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

                const cells = [];
                for (let i = 0; i < firstDayIndex; i++) {
                  cells.push(<div key={`empty-${i}`} className="h-28 bg-(--color-surface)/20 rounded-2xl border border-transparent"></div>);
                }

                for (let day = 1; day <= totalDays; day++) {
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayTasks = tasks.filter(t => t.dueDate === dateStr);
                  const isToday = dateStr === todayStr;

                  cells.push(
                    <div 
                      key={dateStr} 
                      className={`h-28 bg-white rounded-2xl border p-2 flex flex-col justify-between overflow-y-auto transition ${
                        isToday ? 'border-(--color-primary) bg-(--color-surface)/30 ring-1 ring-(--color-primary)' : 'border-(--color-surface)'
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className={isToday ? 'bg-(--color-primary) text-(--color-on-primary) px-1.5 py-0.5 rounded-md' : 'text-stone-600'}>
                          {day}
                        </span>
                        {dayTasks.length > 0 && (
                          <span className="text-[10px] text-stone-400">{dayTasks.length} tarea{dayTasks.length > 1 ? 's' : ''}</span>
                        )}
                      </div>

                      <div className="space-y-1 mt-1 flex-1 overflow-y-auto">
                        {dayTasks.map(task => (
                          <div 
                            key={task.id}
                            onClick={() => handleSelectTask(task)}
                            className={`text-[10px] px-2 py-1 rounded-lg truncate cursor-pointer font-medium transition ${
                              task.status === 'completed' 
                                ? 'bg-emerald-100 text-emerald-800 line-through' 
                                : 'bg-(--color-surface) text-(--color-primary) hover:bg-(--color-primary) hover:text-white'
                            }`}
                            title={task.title}
                          >
                            {task.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div>
                    <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-(--color-secondary)">
                      {daysOfWeek.map(d => <div key={d}>{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                      {cells}
                    </div>
                  </div>
                );
              })()}

              {calendarViewMode === 'week' && (() => {
                const curr = new Date(currentCalendarDate);
                const firstDayOfWeek = curr.getDate() - curr.getDay();
                const weekDays = [];

                for (let i = 0; i < 7; i++) {
                  const d = new Date(curr.setDate(firstDayOfWeek + i));
                  const dateStr = d.toISOString().split('T')[0];
                  weekDays.push({ dateStr, dayName: d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }) });
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                    {weekDays.map(({ dateStr, dayName }) => {
                      const dayTasks = tasks.filter(t => t.dueDate === dateStr);
                      const isToday = dateStr === todayStr;

                      return (
                        <div key={dateStr} className={`bg-white rounded-2xl border p-3 space-y-2 min-h-75 flex flex-col ${isToday ? 'border-(--color-primary) bg-(--color-surface)/30 ring-1 ring-(--color-primary)' : 'border-(--color-surface)'}`}>
                          <div className="text-center pb-2 border-b border-(--color-surface)">
                            <span className={`text-xs font-bold capitalize ${isToday ? 'text-(--color-primary)' : 'text-stone-700'}`}>
                              {dayName}
                            </span>
                          </div>

                          <div className="space-y-1.5 flex-1 overflow-y-auto">
                            {dayTasks.length === 0 ? (
                              <p className="text-[11px] text-stone-400 text-center italic py-4">Sin tareas</p>
                            ) : (
                              dayTasks.map(task => (
                                <div 
                                  key={task.id}
                                  onClick={() => handleSelectTask(task)}
                                  className={`text-xs p-2 rounded-xl cursor-pointer transition ${
                                    task.status === 'completed' 
                                      ? 'bg-emerald-100 text-emerald-800 line-through' 
                                      : 'bg-(--color-surface) text-(--color-primary) hover:bg-(--color-primary) hover:text-white font-medium'
                                  }`}
                                >
                                  <p className="font-bold truncate">{task.title}</p>
                                  <span className="text-[10px] opacity-75">{task.category}</span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {calendarViewMode === 'day' && (() => {
                const dateStr = currentCalendarDate.toISOString().split('T')[0];
                const dayTasks = tasks.filter(t => t.dueDate === dateStr);

                return (
                  <div className="bg-stone-50 rounded-2xl border border-(--color-surface) p-6 space-y-4">
                    <div className="flex justify-between items-center border-b border-(--color-surface) pb-3">
                      <h4 className="font-serif-dynamic text-base font-bold text-(--color-primary) capitalize">
                        {currentCalendarDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </h4>
                      <span className="text-xs text-(--color-secondary)">{dayTasks.length} tarea(s) programada(s)</span>
                    </div>

                    {dayTasks.length === 0 ? (
                      <div className="text-center py-12 text-stone-400 italic text-xs">
                        No hay tareas programadas para este día.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {dayTasks.map(task => renderTaskCard(task))}
                      </div>
                    )}
                  </div>
                );
              })()}

            </div>
          )}

        </div>

      </div>

      {/* 3. PANEL LATERAL DESLIZANTE (DRAWER) DE TAREA */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
            
            <div className="p-6 border-b border-(--color-surface) flex items-center justify-between bg-(--color-surface)">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    const newStatus = currentTask.status === 'completed' ? 'to-do' : 'completed';
                    setCurrentTask({ ...currentTask, status: newStatus });
                    if (currentTask.id) {
                      setTasks(tasks.map(t => t.id === currentTask.id ? { ...t, status: newStatus } : t));
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                    currentTask.status === 'completed' ? 'bg-(--color-primary) text-(--color-on-primary)' : 'bg-white text-(--color-primary) border-(--color-surface)'
                  }`}
                >
                  <span>{currentTask.status === 'completed' ? '✓ Completada' : 'Marcar como completada'}</span>
                </button>
              </div>

              <div className="flex items-center gap-3 text-(--color-secondary)">
                {currentTask.id && (
                  <button onClick={() => handleDeleteTask(currentTask.id!)} className="hover:text-red-600 transition p-1 cursor-pointer" title="Eliminar tarea">🗑️</button>
                )}
                <button onClick={() => setIsDrawerOpen(false)} className="hover:text-(--color-primary) transition text-xl font-bold p-1 cursor-pointer">✕</button>
              </div>
            </div>

            <div className="p-8 space-y-6 flex-1">
              
              <div>
                <input 
                  type="text"
                  value={currentTask.title || ''}
                  onChange={(e) => setCurrentTask({ ...currentTask, title: e.target.value })}
                  placeholder="Título de la tarea..."
                  className="w-full text-2xl font-serif-dynamic text-(--color-primary) border-b border-(--color-surface) focus:border-(--color-primary) outline-none pb-2 bg-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="ui-label block mb-1">Categoría</label>
                  <select 
                    value={currentTask.category || categories[0]?.label || 'Local'}
                    onChange={(e) => setCurrentTask({ ...currentTask, category: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-(--color-surface) bg-(--color-surface) text-(--color-primary) text-sm cursor-pointer"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.label}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="ui-label block mb-1">Fecha Límite</label>
                  <input 
                    type="date"
                    value={currentTask.dueDate || ''}
                    onChange={(e) => setCurrentTask({ ...currentTask, dueDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-(--color-surface) bg-(--color-surface) text-(--color-primary) text-sm"
                  />
                </div>
              </div>

              <div>
                <textarea 
                  rows={2}
                  value={currentTask.description || ''}
                  onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                  placeholder="Descripción de la tarea..."
                  className="w-full p-3 rounded-xl border border-(--color-surface) bg-(--color-surface) text-(--color-primary) text-sm resize-none"
                />
              </div>

              <div>
                <input 
                  type="text"
                  value={currentTask.note || ''}
                  onChange={(e) => setCurrentTask({ ...currentTask, note: e.target.value })}
                  placeholder="Añadir nota..."
                  className="w-full p-2.5 rounded-xl border border-(--color-surface) bg-(--color-surface) text-(--color-primary) text-sm"
                />
              </div>

              <hr className="border-(--color-surface)" />

              <div className="border border-(--color-surface) rounded-2xl p-5 bg-(--color-surface)/40 space-y-4">
                
                {!showExpenseSection && !currentTask.expense ? (
                  <button 
                    onClick={() => {
                      const defaultCat = currentTask.category || categories[0]?.label || 'Local';
                      setShowExpenseSection(true);
                      setSelectedCategoryForExpense(defaultCat);
                      setSelectedExpenseId('');
                      setNewExpenseReason(currentTask.title || '');
                      setNewExpenseCost('');
                    }}
                    className="flex items-center gap-2 text-xs font-semibold text-(--color-primary) hover:text-(--color-on-primary) transition cursor-pointer py-1"
                  >
                    <span className="w-5 h-5 rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center text-xs">+</span>
                    Agregar gasto relacionado
                  </button>
                ) : (
                  <div>
                    {currentTask.expense && linkedDetails ? (
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4 items-center">
                          <div className="w-12 h-12 rounded-2xl bg-white border border-(--color-surface) flex items-center justify-center text-(--color-secondary) shrink-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-(--color-secondary) tracking-tight block">GASTO RELACIONADO</span>
                            <p className="font-serif-dynamic font-bold text-base text-(--color-primary)">{linkedDetails.name}</p>
                            <button
                              type="button"
                              onClick={() => {
                                if (onNavigate) {
                                  onNavigate('presupuesto', linkedDetails.categoryId);
                                }
                              }}
                              className="text-xs font-bold text-(--color-secondary) hover:underline cursor-pointer block pt-0.5"
                            >
                              Editar presupuesto
                            </button>
                          </div>
                        </div>

                        <div className="flex items-start gap-6">
                          <div className="text-right">
                            <span className="font-serif-dynamic font-bold text-base text-(--color-primary) block">S/ {linkedDetails.cost.toLocaleString()}</span>
                            <span className="text-[10px] text-(--color-secondary) block">
                              {linkedDetails.hasFinalCost ? 'Costo final' : 'Costo estimado'}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="font-serif-dynamic font-bold text-base text-emerald-800 block">S/ {linkedDetails.paid.toLocaleString()}</span>
                            <span className="text-[10px] text-(--color-secondary) block">Pagado</span>
                          </div>

                          <button 
                            type="button"
                            onClick={() => setIsUnlinkModalOpen(true)}
                            className="text-stone-400 hover:text-red-600 transition p-1 cursor-pointer ml-2"
                            title="Desvincular gasto"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="ui-label">AGREGAR GASTO RELACIONADO</span>
                          <button 
                            type="button"
                            onClick={() => setShowExpenseSection(false)}
                            className="text-stone-400 hover:text-red-600 transition p-1 cursor-pointer"
                            title="Cancelar"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] uppercase text-(--color-secondary) font-semibold block mb-1">CATEGORÍA</label>
                            <select 
                              value={selectedCategoryForExpense}
                              onChange={(e) => {
                                setSelectedCategoryForExpense(e.target.value);
                                setSelectedExpenseId('');
                              }}
                              className="w-full p-2.5 rounded-xl border border-(--color-surface) bg-white text-(--color-primary) text-xs font-medium cursor-pointer"
                            >
                              {categories.map(cat => (
                                <option key={cat.id} value={cat.label}>{cat.label}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] uppercase text-(--color-secondary) font-semibold block mb-1">GASTO EN PRESUPUESTO</label>
                            <select 
                              value={selectedExpenseId}
                              onChange={(e) => handleExpenseDropdownChange(e.target.value)}
                              className="w-full p-2.5 rounded-xl border border-(--color-surface) bg-white text-(--color-primary) text-xs font-medium cursor-pointer"
                            >
                              <option value="" disabled>Selecciona un gasto...</option>
                              <option value="new" className="text-(--color-on-primary) font-bold">＋ Agregar nuevo gasto</option>
                              {getExistingExpensesForCategory(selectedCategoryForExpense).map(exp => (
                                <option key={exp.id} value={exp.id}>
                                  {exp.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {selectedExpenseId === 'new' && (
                          <div className="flex items-end justify-between gap-3 pt-3 border-t border-(--color-surface) animate-in fade-in duration-200">
                            <div className="flex-1">
                              <label className="text-[10px] uppercase text-(--color-secondary) font-semibold block mb-1">CONCEPTO DE GASTO</label>
                              <input 
                                type="text"
                                placeholder="Ej. Adelanto o separación..."
                                value={newExpenseReason}
                                onChange={(e) => setNewExpenseReason(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-(--color-surface) bg-white text-(--color-primary) text-xs"
                              />
                            </div>

                            <div className="flex-1">
                              <label className="text-[10px] uppercase text-(--color-secondary) font-semibold block mb-1">COSTO ESTIMADO (S/)</label>
                              <input 
                                type="number"
                                placeholder="0.00"
                                value={newExpenseCost}
                                onChange={(e) => setNewExpenseCost(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-(--color-surface) bg-white text-sm font-serif-dynamic font-bold text-(--color-primary)"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={handleSaveNewRelatedExpense}
                              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-(--color-secondary) text-white hover:bg-(--color-primary) transition shadow-xs cursor-pointer shrink-0"
                            >
                              Guardar
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

              </div>

            </div>

            <div className="p-6 border-t border-(--color-surface) bg-(--color-surface) flex justify-end gap-3">
              <button onClick={() => setIsDrawerOpen(false)} className="px-5 py-2.5 rounded-xl text-xs font-semibold text-(--color-secondary) hover:bg-(--color-surface) transition cursor-pointer">
                Cancelar
              </button>
              <button onClick={handleSaveTask} className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-(--color-primary) text-(--color-on-primary) hover:bg-(--color-secondary) transition shadow-md cursor-pointer">
                Guardar Tarea
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 4. MODAL DE CONFIRMACIÓN DE DESVINCULACIÓN */}
      {isUnlinkModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex justify-center items-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl border border-(--color-surface) animate-in zoom-in-95 duration-200">
            <h3 className="ui-title-lg">¿Estás seguro?</h3>
            <p className="text-xs text-(--color-secondary) leading-relaxed">
              Este gasto permanecerá en tu Presupuesto.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button 
                type="button"
                onClick={() => setIsUnlinkModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-(--color-primary) bg-white border border-(--color-surface) hover:bg-(--color-surface)/50 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button 
                type="button"
                onClick={handleConfirmUnlink}
                className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-(--color-secondary) text-white hover:bg-(--color-primary) transition shadow-md cursor-pointer"
              >
                Desvincular
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. VENTANA FLOTANTE MODAL DE IMPRESIÓN */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-center items-center p-4 print:p-0 print:bg-white print:static">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-(--color-surface) relative flex flex-col max-h-[85vh] print:max-h-none print:shadow-none print:border-none print:w-full print:static">
            
            <div className="px-8 py-6 border-b border-stone-200 flex items-center justify-between bg-(--color-surface) rounded-t-3xl shrink-0 print:hidden">
              <div className="text-center flex-1">
                <h2 className="ui-title-lg">
                  {brideName} & {groomName}
                </h2>
                <p className="text-xs font-medium text-stone-500 mt-0.5">
                  Fecha de la boda: {formatWeddingDateDisplay(weddingDate)}
                </p>
              </div>

              <button 
                onClick={() => setIsPrintModalOpen(false)}
                className="text-stone-400 hover:text-(--color-primary) transition text-xl font-bold p-2 cursor-pointer ml-4"
              >
                ✕
              </button>
            </div>

            <div className="p-8 overflow-y-auto space-y-8 flex-1 print:overflow-visible print:p-0">
              
              <div className="hidden print:block text-center space-y-1 pb-6 border-b border-stone-300 mb-6">
                <h1 className="ui-title-xl">
                  {brideName} & {groomName}
                </h1>
                <p className="text-sm text-stone-600">
                  Fecha de la boda: {formatWeddingDateDisplay(weddingDate)}
                </p>
              </div>

              {overdueTasks.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-serif-dynamic font-bold text-lg text-rose-700 border-b border-stone-200 pb-1">
                    Vencidas
                  </h3>
                  <div className="space-y-4">
                    {overdueTasks.map(t => (
                      <div key={t.id} className="flex gap-4 items-start">
                        <div className="w-5 h-5 rounded-full border-2 border-stone-300 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {t.status === 'completed' && '✓'}
                        </div>
                        <div className="space-y-0.5 flex-1">
                          <div className="flex justify-between items-baseline">
                            <span className="font-bold text-sm text-(--color-primary)">{t.title}</span>
                            <span className="text-xs text-rose-600 font-medium">{formatShortDate(t.dueDate)}</span>
                          </div>
                          {t.description && (
                            <p className="text-xs text-stone-500">{t.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {Object.keys(tasksByMonth).map(monthName => (
                <div key={monthName} className="space-y-4">
                  <h3 className="font-serif-dynamic font-bold text-lg text-(--color-primary) border-b border-stone-200 pb-1 capitalize">
                    {monthName}
                  </h3>
                  <div className="space-y-4">
                    {tasksByMonth[monthName].map(t => {
                      const isComp = t.status === 'completed';
                      return (
                        <div key={t.id} className="flex gap-4 items-start">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            isComp ? 'bg-[#00b050] border-[#00b050] text-white' : 'border-stone-300 text-transparent'
                          }`}>
                            ✓
                          </div>
                          <div className="space-y-0.5 flex-1">
                            <div className="flex justify-between items-baseline">
                              <span className={`font-bold text-sm ${isComp ? 'line-through text-stone-400' : 'text-(--color-primary)'}`}>
                                {t.title}
                              </span>
                              <span className="text-xs text-stone-500 font-medium">{formatShortDate(t.dueDate)}</span>
                            </div>
                            {t.description && (
                              <p className="text-xs text-stone-500">{t.description}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

            </div>

            <div className="p-6 border-t border-stone-200 bg-(--color-surface) rounded-b-3xl flex justify-between items-center shrink-0 print:hidden">
              <span className="text-xs text-stone-500 font-medium">
                Total de tareas: {tasks.length}
              </span>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsPrintModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-stone-600 bg-white border border-(--color-surface) hover:bg-stone-100 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-(--color-primary) text-(--color-on-primary) hover:bg-(--color-secondary) text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Imprimir
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      <style>{`
        @media print {
          body, html {
            background: white !important;
            height: auto !important;
            overflow: visible !important;
          }
          body * {
            visibility: hidden;
          }
          .print\\:static, .print\\:static * {
            visibility: visible;
          }
          .print\\:static {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
          }
          @page {
            size: auto;
            margin: 15mm;
          }
        }
      `}</style>

    </div>
  );
}