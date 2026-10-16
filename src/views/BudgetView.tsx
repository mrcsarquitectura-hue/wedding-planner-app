import React, { useState, useEffect, useMemo } from 'react';
import { type VendorCategory } from '../types/weddingConstants';
import { 
  MapPin, 
  Utensils, 
  Camera, 
  Scissors, 
  Sparkles, 
  Gem,
  Banknote,
  Music, 
  Lightbulb,
  FileText, 
  Flower2, 
  Cake, 
  Car, 
  Tag, 
  Plus, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  FileSpreadsheet,
  FileStack, 
  Printer, 
  ChevronDown, 
  ChevronUp, 
  X,
  Search,
  Heart,
  Hotel,
  Gift,
  GlassWater,
  PartyPopper,
  Wine,
  Shirt,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  Palette,
  Mic,
  Video,
  Smile,
  Crown,
  Briefcase,
  Home,
  CheckCircle2,
  HeartHandshake,
  ListTodo
} from 'lucide-react';

export interface Payment {
  id: string;
  amount: number;
  date: string;
  dueDate: string;
  payer: string;
  method: string;
  status: 'PAGADO' | 'PENDIENTE';
}

export interface ExpenseItem {
  id: string;
  name: string;
  estimatedCost: number;
  finalCost: number;
  note?: string;
  payments: Payment[];
}

export interface CategoryBudget {
  categoryId: string;
  expenses: ExpenseItem[];
}

interface BudgetViewProps {
  budgetData: CategoryBudget[];
  setBudgetData: React.Dispatch<React.SetStateAction<CategoryBudget[]>>;
  categories: VendorCategory[];
  setCategories: React.Dispatch<React.SetStateAction<VendorCategory[]>>;
  initialCategoryId?: string | null;
  groomName?: string;
  brideName?: string;
  weddingCity?: string;
}

export default function BudgetView({ 
  budgetData, 
  setBudgetData, 
  categories,
  setCategories,
  initialCategoryId,
  groomName = 'Marcos',
  brideName = 'Jazmine',
  weddingCity = 'Arequipa'
}: BudgetViewProps) {
    
  const [activeTab, setActiveTab] = useState<'budget' | 'payments'>('budget');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(initialCategoryId || 'overview');

  const [isPrintViewOpen, setIsPrintViewOpen] = useState(false);

  // Modales de Categorías
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('MapPin');

  const [editingCategory, setEditingCategory] = useState<VendorCategory | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('MapPin');

  const [deletingCategory, setDeletingCategory] = useState<VendorCategory | null>(null);

  // Buscador de Iconos dentro del Modal
  const [iconSearchQuery, setIconSearchQuery] = useState('');

  // Menú de 3 puntos en el detalle de categoría
  const [activeCategoryMenuId, setActiveCategoryMenuId] = useState<string | null>(null);

  const [isCreatingExpense, setIsCreatingExpense] = useState(false);
  const [newExpenseName, setNewExpenseName] = useState('');
  const [newExpenseEstimated, setNewExpenseEstimated] = useState('0');
  const [newExpenseFinal, setNewExpenseFinal] = useState('0');

  const [editingField, setEditingField] = useState<{ expenseId: string; field: 'name' | 'estimatedCost' | 'finalCost' } | null>(null);

  const [expandedExpenseId, setExpandedExpenseId] = useState<string | null>(null);
  const [addingPaymentExpenseId, setAddingPaymentExpenseId] = useState<string | null>(null);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [activeMenuExpenseId, setActiveMenuExpenseId] = useState<string | null>(null);
  const [activeNoteModalExpenseId, setActiveNoteModalExpenseId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const [payAmount, setPayAmount] = useState('');
  const [isPaidChecked, setIsPaidChecked] = useState(true);
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0]);
  const [payDueDate, setPayDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [payPayer, setPayPayer] = useState('Nombre del pagador');
  const [payMethod, setPayMethod] = useState('Efectivo');

  const [paymentFilter, setPaymentFilter] = useState<'TODOS' | 'PAGADO' | 'PENDIENTE'>('TODOS');
  const [paymentSortBy, setPaymentSortBy] = useState<'date' | 'payer' | 'category' | 'amount' | 'method'>('date');
  const [isPaymentSortOpen, setIsPaymentSortOpen] = useState(false);

  // Catálogo Curado de Iconos para Bodas con Tags en Español
  const WEDDING_ICONS_CATALOG = useMemo(() => [
    { id: 'MapPin', label: 'Local / Hacienda', tags: ['local', 'lugar', 'venue', 'hacienda', 'ubicacion', 'salon'], icon: MapPin },
    { id: 'Building2', label: 'Hotel / Salón', tags: ['hotel', 'salon', 'edificio', 'recepcion'], icon: Building2 },
    { id: 'Home', label: 'Casa / Residencia', tags: ['casa', 'hogar', 'jardin', 'quinta'], icon: Home },
    { id: 'Utensils', label: 'Catering & Banquete', tags: ['comida', 'catering', 'banquete', 'menu', 'plato', 'cena'], icon: Utensils },
    { id: 'Wine', label: 'Bar & Bebidas', tags: ['vino', 'copas', 'bar', 'coctel', 'brindis', 'licor', 'bebidas'], icon: Wine },
    { id: 'GlassWater', label: 'Bebidas & Brindis', tags: ['brindis', 'copa', 'agua', 'tragos'], icon: GlassWater },
    { id: 'Cake', label: 'Torta & Repostería', tags: ['torta', 'pastel', 'dulces', 'postres', 'cake', 'reposteria'], icon: Cake },
    { id: 'Camera', label: 'Fotografía', tags: ['foto', 'fotografia', 'camara', 'sesion', 'recuerdo'], icon: Camera },
    { id: 'Video', label: 'Videografía & Dron', tags: ['video', 'grabacion', 'dron', 'filmacion', 'pelicula'], icon: Video },
    { id: 'Music', label: 'Música & Dj', tags: ['musica', 'dj', 'banda', 'orquesta', 'sonido', 'fiesta'], icon: Music },
    { id: 'Lightbulb', label: 'Iluminación & Ambiente', tags: ['iluminacion', 'ambiente', 'atmosfera', 'luz'], icon: Lightbulb },
    { id: 'Mic', label: 'Maestro de Ceremonia / Canto', tags: ['microfono', 'canto', 'animador', 'mc', 'locutor'], icon: Mic },
    { id: 'PartyPopper', label: 'Hora Loca & Show', tags: ['fiesta', 'show', 'hora loca', 'cotillon', 'animacion'], icon: PartyPopper },
    { id: 'Flower2', label: 'Flores & Arreglos', tags: ['flores', 'ramo', 'floreria', 'centros de mesa', 'botanica'], icon: Flower2 },
    { id: 'Sparkles', label: 'Decoración & Luces', tags: ['decoracion', 'luces', 'ambientacion', 'brillo', 'estilo'], icon: Sparkles },
    { id: 'Palette', label: 'Diseño & Estilo', tags: ['diseño', 'color', 'tematica', 'arte'], icon: Palette },
    { id: 'Scissors', label: 'Vestido de Novia', tags: ['vestido', 'novia', 'corte', 'costura', 'traje'], icon: Scissors },
    { id: 'Shirt', label: 'Traje de Novio', tags: ['traje', 'novio', 'saco', 'camisa', 'esmoquin'], icon: Shirt },
    { id: 'Crown', label: 'Accesorios & Corona', tags: ['corona', 'tiara', 'accesorios', 'velo', 'joya'], icon: Crown },
    { id: 'Gem', label: 'Anillos & Joyería', tags: ['anillos', 'joyeria', 'aros', 'matrimonio', 'oro', 'plata'], icon: Gem },
    { id: 'FileText', label: 'Invitaciones & Papelería', tags: ['invitaciones', 'papeleria', 'tarjetas', 'recuerdos', 'sobre'], icon: FileText },
    { id: 'FileStack', label: 'Papelería', tags: ['papeleria', 'documentos', 'archivos'], icon: FileStack },
    { id: 'Gift', label: 'Recuerdos & Regalos', tags: ['regalos', 'recuerdos', 'detalles', 'partes'], icon: Gift },
    { id: 'Heart', label: 'Amor & Boda', tags: ['amor', 'corazon', 'boda', 'pareja'], icon: Heart },
    { id: 'Hotel', label: 'Hotel', tags: ['hotel', 'casa', 'hospedaje', 'casero'], icon: Hotel },
    { id: 'Car', label: 'Transporte & Movilidad', tags: ['auto', 'carro', 'transporte', 'movilidad', 'limusina'], icon: Car },
    { id: 'Calendar', label: 'Fechas & Agenda', tags: ['agenda', 'fecha', 'calendario', 'tiempo'], icon: Calendar },
    { id: 'Clock', label: 'Horarios & Tiempos', tags: ['hora', 'reloj', 'cronograma'], icon: Clock },
    { id: 'DollarSign', label: 'Pagos & Finanzas', tags: ['dinero', 'presupuesto', 'pago', 'costo', 'finanzas'], icon: DollarSign },
    { id: 'Briefcase', label: 'Coordinador / Planner', tags: ['wedding planner', 'coordinador', 'organizador', 'empresa'], icon: Briefcase },
    { id: 'Smile', label: 'Fotocabina / Photobooth', tags: ['fotocabina', 'photobooth', 'diversion', 'fotos'], icon: Smile },
    { id: 'CheckCircle2', label: 'Checklist / Tareas', tags: ['tareas', 'checklist', 'verificacion'], icon: CheckCircle2 },
    { id: 'HeartHandshake', label: 'Wedding Planner', tags: ['wedding', 'saludo', 'amor'], icon: HeartHandshake },
    { id: 'ListTodo', label: 'Lista de Pendientes', tags: ['lista', 'pendientes', 'notas'], icon: ListTodo },
    { id: 'Tag', label: 'Otro / General', tags: ['etiqueta', 'general', 'otros', 'varios'], icon: Tag }
  ], []);

  // Mapeo Inteligente de Nombres/IDs a Iconos de Lucide
  const renderLucideIcon = (iconOrCatId: string, className: string = "w-4 h-4") => {
    // 1. Mapeo explícito para IDs por defecto
    const defaultCategoryMapping: { [key: string]: any } = {
      'venue': MapPin,
      'catering': Utensils,
      'photo-video': Camera,
      'photography': Camera,
      'videography': Video,
      'music': Music,
      'band': Music,
      'dj': Music,
      'attire': Scissors,
      'makeup': Sparkles,
      'jewelry': Gem,
      'invitations': FileText,
      'flowers': Flower2,
      'cake': Cake,
      'transportation': Car,
      'officiant': FileStack,
      'luna-miel': Heart,
      'hospedaje': Hotel,
      'planning': HeartHandshake,
      'lighting': Lightbulb
    };

    if (defaultCategoryMapping[iconOrCatId]) {
      const MappedIcon = defaultCategoryMapping[iconOrCatId];
      return <MappedIcon className={className} />;
    }

    // 2. Búsqueda en el catálogo de iconos de Lucide
    const found = WEDDING_ICONS_CATALOG.find(i => i.id === iconOrCatId);
    if (found) {
      const IconComponent = found.icon;
      return <IconComponent className={className} />;
    }

    // 3. Fallback genérico
    return <Tag className={className} />;
  };

  // Filtrado de Iconos por Buscador
  const filteredIconsCatalog = useMemo(() => {
    if (!iconSearchQuery.trim()) return WEDDING_ICONS_CATALOG;
    const q = iconSearchQuery.toLowerCase().trim();
    return WEDDING_ICONS_CATALOG.filter(item => 
      item.label.toLowerCase().includes(q) || 
      item.tags.some(t => t.toLowerCase().includes(q))
    );
  }, [iconSearchQuery, WEDDING_ICONS_CATALOG]);

  useEffect(() => {
    const handleClickOutside = () => {
      setActiveMenuExpenseId(null);
      setActiveCategoryMenuId(null);
      setIsPaymentSortOpen(false);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const currentCategoryDef = categories.find(c => c.id === selectedCategoryId);
  const currentCategoryData = budgetData.find(b => b.categoryId === selectedCategoryId) || { categoryId: selectedCategoryId, expenses: [] };

  // --- CÁLCULOS GLOBALES ---
  let totalEstimatedOverall = 0;
  let totalFinalOverall = 0;
  let totalSpentOverall = 0;
  const categoryEstimatedTotals: { [key: string]: number } = {};
  const categoryFinalTotals: { [key: string]: number } = {};
  const categoryHasFinal: { [key: string]: boolean } = {};

  categories.forEach(cat => {
    const catData = budgetData.find(b => b.categoryId === cat.id);
    let catEstSum = 0;
    let catFinSum = 0;
    let hasFin = false;
    let catPaidSum = 0;

    if (catData) {
      catData.expenses.forEach(exp => {
        catEstSum += exp.estimatedCost;
        const finalVal = exp.finalCost > 0 ? exp.finalCost : exp.estimatedCost;
        if (exp.finalCost > 0) hasFin = true;
        catFinSum += finalVal;

        exp.payments.forEach(p => {
          if (p.status === 'PAGADO') catPaidSum += p.amount;
        });
      });
    }

    categoryEstimatedTotals[cat.id] = catEstSum;
    categoryFinalTotals[cat.id] = catFinSum;
    categoryHasFinal[cat.id] = hasFin;

    totalEstimatedOverall += catEstSum;
    totalFinalOverall += catFinSum;
    totalSpentOverall += catPaidSum;
  });

  const totalRemainingOverall = Math.max(0, totalFinalOverall - totalSpentOverall);

  const catEstimated = currentCategoryData.expenses.reduce((acc, e) => acc + e.estimatedCost, 0);
  const catFinal = currentCategoryData.expenses.reduce((acc, e) => acc + (e.finalCost > 0 ? e.finalCost : e.estimatedCost), 0);
  const catPaid = currentCategoryData.expenses.reduce((acc, e) => acc + e.payments.reduce((pAcc, p) => p.status === 'PAGADO' ? pAcc + p.amount : pAcc, 0), 0);
  const catProgressPercent = catFinal > 0 ? Math.min(100, Math.round((catPaid / catFinal) * 100)) : 0;

// --- CÁLCULOS Y LISTA DE PAGOS FILTRADA POR CATEGORÍAS VÁLIDAS ---
  const validCategoryIds = new Set(categories.map(c => c.id));

  const allPaymentsList: { payment: Payment; expenseName: string; categoryName: string }[] = [];
  budgetData.forEach(b => {
    // Si la categoría del presupuesto ya fue eliminada de la lista de categorías, la ignoramos por completo
    if (!validCategoryIds.has(b.categoryId)) return;

    const catInfo = categories.find(c => c.id === b.categoryId);
    b.expenses.forEach(exp => {
      exp.payments.forEach(p => {
        allPaymentsList.push({
          payment: p,
          expenseName: exp.name,
          categoryName: catInfo?.label || 'General'
        });
      });
    });
  });

  const filteredPayments = allPaymentsList.filter(item => {
    if (paymentFilter === 'TODOS') return true;
    return item.payment.status === paymentFilter;
  }).sort((a, b) => {
    if (paymentSortBy === 'date') {
      return (b.payment.date || '').localeCompare(a.payment.date || '');
    } else if (paymentSortBy === 'payer') {
      return (a.payment.payer || '').localeCompare(b.payment.payer || '');
    } else if (paymentSortBy === 'category') {
      return a.categoryName.localeCompare(b.categoryName);
    } else if (paymentSortBy === 'amount') {
      return b.payment.amount - a.payment.amount;
    } else if (paymentSortBy === 'method') {
      return (a.payment.method || '').localeCompare(b.payment.method || '');
    }
    return 0;
  });

  const chartColors = [
    '#2c4a43', '#d4af37', '#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#6b705c', 
    '#cb997e', '#a5a58d', '#b7b7a4', '#ddbea9', '#ffe8d6', '#6b9080', '#a4c3b2',
    '#c4fff9', '#90e0ef', '#00b4d8', '#e76f51', '#2a9d8f', '#f4a261'
  ];

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newId = `custom-${Date.now()}`;
    const newCategory: VendorCategory = {
      id: newId,
      label: newCatName.trim(),
      icon: newCatIcon,
      isSystem: false
    };

    setCategories([...categories, newCategory]);
    setNewCatName('');
    setIsNewCategoryModalOpen(false);
    setIconSearchQuery('');
    setSelectedCategoryId(newId);
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editCatName.trim()) return;

    setCategories(categories.map(c => c.id === editingCategory.id ? { ...c, label: editCatName.trim(), icon: editCatIcon } : c));
    setEditingCategory(null);
    setIconSearchQuery('');
  };

  const handleDeleteCategory = () => {
    if (!deletingCategory) return;

    setCategories(categories.filter(c => c.id !== deletingCategory.id));
    setBudgetData(budgetData.filter(b => b.categoryId !== deletingCategory.id));

    if (selectedCategoryId === deletingCategory.id) {
      setSelectedCategoryId('overview');
    }
    setDeletingCategory(null);
  };

  const handleExportXLS = () => {
    let csvContent = "sep=,\n" + "Categoria,Concepto,Costo estimado,Costo Total,Pagado,Pendiente\n";

    categories.forEach(cat => {
      const catData = budgetData.find(b => b.categoryId === cat.id);
      if (catData && catData.expenses.length > 0) {
        catData.expenses.forEach(exp => {
          const paid = exp.payments.reduce((acc, p) => p.status === 'PAGADO' ? acc + p.amount : acc, 0);
          const finalVal = exp.finalCost > 0 ? exp.finalCost : exp.estimatedCost;
          const pending = Math.max(0, finalVal - paid);
          
          const cleanName = exp.name.replace(/"/g, '""');
          csvContent += `"${cat.label}","${cleanName}",${exp.estimatedCost},${finalVal},${paid},${pending}\n`;
        });
      }
    });

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Presupuesto_Boda_${groomName}_${brideName}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateExpenseInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpenseName.trim()) return;

    const newExp: ExpenseItem = {
      id: Date.now().toString(),
      name: newExpenseName,
      estimatedCost: parseFloat(newExpenseEstimated) || 0,
      finalCost: parseFloat(newExpenseFinal) || 0,
      payments: []
    };

    setBudgetData(prev => {
      const exists = prev.find(b => b.categoryId === selectedCategoryId);
      if (exists) {
        return prev.map(b => b.categoryId === selectedCategoryId ? { ...b, expenses: [...b.expenses, newExp] } : b);
      } else {
        return [...prev, { categoryId: selectedCategoryId, expenses: [newExp] }];
      }
    });

    setNewExpenseName('');
    setNewExpenseEstimated('0');
    setNewExpenseFinal('0');
    setIsCreatingExpense(false);
  };

  const handleUpdateExpenseField = (expenseId: string, field: 'name' | 'estimatedCost' | 'finalCost', value: string) => {
    setBudgetData(prev => prev.map(b => {
      if (b.categoryId === selectedCategoryId) {
        return {
          ...b,
          expenses: b.expenses.map(exp => {
            if (exp.id === expenseId) {
              return {
                ...exp,
                [field]: field === 'name' ? value : parseFloat(value) || 0
              };
            }
            return exp;
          })
        };
      }
      return b;
    }));
    setEditingField(null);
  };

  const handleDeleteExpense = (expenseId: string) => {
    setBudgetData(prev => prev.map(b => {
      if (b.categoryId === selectedCategoryId) {
        return { ...b, expenses: b.expenses.filter(e => e.id !== expenseId) };
      }
      return b;
    }));
    setActiveMenuExpenseId(null);
  };

  const handleSaveNote = (expenseId: string) => {
    setBudgetData(prev => prev.map(b => {
      if (b.categoryId === selectedCategoryId) {
        return {
          ...b,
          expenses: b.expenses.map(exp => exp.id === expenseId ? { ...exp, note: noteText } : exp)
        };
      }
      return b;
    }));
    setActiveNoteModalExpenseId(null);
    setActiveMenuExpenseId(null);
  };

  const handleSavePaymentSubmit = (e: React.FormEvent, expenseId: string) => {
    e.preventDefault();
    if (!payAmount) return;

    const paymentData: Payment = {
      id: editingPaymentId || Date.now().toString(),
      amount: parseFloat(payAmount) || 0,
      date: isPaidChecked ? payDate : '-',
      dueDate: payDueDate,
      payer: payPayer,
      method: payMethod,
      status: isPaidChecked ? 'PAGADO' : 'PENDIENTE'
    };

    setBudgetData(prev => prev.map(b => {
      if (b.categoryId === selectedCategoryId) {
        return {
          ...b,
          expenses: b.expenses.map(exp => {
            if (exp.id === expenseId) {
              if (editingPaymentId) {
                return {
                  ...exp,
                  payments: exp.payments.map(p => p.id === editingPaymentId ? paymentData : p)
                };
              } else {
                return { ...exp, payments: [...exp.payments, paymentData] };
              }
            }
            return exp;
          })
        };
      }
      return b;
    }));

    setPayAmount('');
    setEditingPaymentId(null);
    setAddingPaymentExpenseId(null);
  };

  const handleDeletePayment = (expenseId: string, paymentId: string) => {
    setBudgetData(prev => prev.map(b => {
      if (b.categoryId === selectedCategoryId) {
        return {
          ...b,
          expenses: b.expenses.map(exp => {
            if (exp.id === expenseId) {
              return { ...exp, payments: exp.payments.filter(p => p.id !== paymentId) };
            }
            return exp;
          })
        };
      }
      return b;
    }));
  };

  const renderDonutChart = () => {
    if (totalFinalOverall === 0) {
      return (
        <svg viewBox="0 0 100 100" className="w-64 h-64 mx-auto transform -rotate-90">
          <circle cx="50" cy="50" r="38" fill="transparent" stroke="var(--color-surface)" strokeWidth="12" />
        </svg>
      );
    }

    let accumulatedPercent = 0;
    const radius = 38;
    const circumference = 2 * Math.PI * radius;

    return (
      <svg viewBox="0 0 100 100" className="w-64 h-64 mx-auto transform -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="transparent" stroke="var(--color-surface)" strokeWidth="12" />
        {categories.map((cat, idx) => {
          const val = categoryFinalTotals[cat.id] || 0;
          if (val === 0) return null;

          const strokeDasharray = `${(val / totalFinalOverall) * circumference} ${circumference}`;
          const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
          accumulatedPercent += (val / totalFinalOverall) * 100;

          return (
            <circle
              key={cat.id}
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke={chartColors[idx % chartColors.length]}
              strokeWidth="12"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 hover:opacity-80 cursor-pointer"
            >
              <title>{`${cat.label}: S/ ${val.toLocaleString()} (${((val / totalFinalOverall) * 100).toFixed(1)}%)`}</title>
            </circle>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="space-y-6 pb-16">
        
      {/* TÍTULO Y MENÚ ESTANDARIZADOS */}
      <div className="bg-white rounded-3xl border border-(--color-surface) p-6 md:p-8 shadow-xs flex flex-col md:flex-row justify-between items-center gap-4 print:hidden">
        <div>
          <h1 className="ui-title-xl mb-1">Presupuesto & Pagos</h1>
          <p className="text-xs text-(--color-secondary)">
            Gestión financiera completa para la boda de {groomName} & {brideName}.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="bg-(--color-surface)/60 p-1.5 rounded-2xl border border-(--color-surface) flex items-center gap-1 shadow-xs">
            <button 
              onClick={() => setActiveTab('budget')}
              className={`px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'budget' ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs' : 'text-(--color-secondary) hover:bg-white'
              }`}
            >
              Presupuesto
            </button>
            <button 
              onClick={() => setActiveTab('payments')}
              className={`px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'payments' ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs' : 'text-(--color-secondary) hover:bg-white'
              }`}
            >
              Pagos
            </button>
          </div>

          <button 
            onClick={handleExportXLS}
            className="w-10 h-10 bg-white hover:bg-(--color-surface)/60 text-(--color-primary) rounded-2xl border border-(--color-surface) flex items-center justify-center transition cursor-pointer shrink-0 shadow-xs"
            title="Descargar Excel / CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-(--color-primary)" />
          </button>

          <button 
            onClick={() => setIsPrintViewOpen(true)}
            className="w-10 h-10 bg-white hover:bg-(--color-surface)/60 text-(--color-primary) rounded-2xl border border-(--color-surface) flex items-center justify-center transition cursor-pointer shrink-0 shadow-xs"
            title="Imprimir presupuesto"
          >
            <Printer className="w-4 h-4 text-(--color-primary)" />
          </button>
        </div>
      </div>

      {/* VISTA 1: PRESUPUESTO */}
      {activeTab === 'budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:block">
          
          {/* PANEL IZQUIERDO: CATEGORÍAS */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-(--color-surface) p-6 shadow-xs space-y-4 print:hidden">
            
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--color-primary)">Categorías</h3>
              <button
                onClick={() => setSelectedCategoryId('overview')}
                className={`text-xs font-semibold transition cursor-pointer ${
                  selectedCategoryId === 'overview' 
                    ? 'text-(--color-primary) underline font-bold' 
                    : 'text-(--color-secondary) hover:text-(--color-primary)'
                }`}
              >
                Ver Resumen
              </button>
            </div>

            <hr className="border-(--color-surface) my-2" />

            <div>
              <button 
                onClick={() => {
                  setIconSearchQuery('');
                  setNewCatIcon('MapPin');
                  setIsNewCategoryModalOpen(true);
                }}
                className="w-full py-3 px-4 bg-(--color-surface)/50 hover:bg-(--color-surface) text-(--color-primary) rounded-2xl border border-dashed border-(--color-accent) font-semibold text-xs flex items-center justify-between transition cursor-pointer"
              >
                <span>Nueva Categoría</span>
                <span className="w-5 h-5 rounded-full bg-(--color-primary) text-white flex items-center justify-center font-bold text-xs">
                  <Plus className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>

            <div className="space-y-1.5 pt-1">
              {categories.map(cat => {
                const isSelected = selectedCategoryId === cat.id;
                const hasFinal = categoryHasFinal[cat.id];
                const displayVal = hasFinal ? categoryFinalTotals[cat.id] : categoryEstimatedTotals[cat.id];

                return (
                  <div
                    key={cat.id}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`p-3.5 rounded-2xl transition flex items-center justify-between cursor-pointer border relative ${
                      isSelected 
                        ? 'bg-(--color-primary) text-white border-(--color-primary) shadow-md' 
                        : 'bg-(--color-surface)/40 hover:bg-(--color-surface) border-(--color-surface) text-(--color-primary)'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${isSelected ? 'border-white/20 bg-white/10 text-white' : 'border-(--color-surface) bg-white text-(--color-primary)'}`}>
                        {renderLucideIcon(cat.icon || cat.id, "w-4 h-4")}
                      </div>
                      <span className={`text-xs font-semibold truncate ${isSelected ? 'text-white' : 'text-(--color-primary)'}`}>
                        {cat.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs ${
                        isSelected 
                          ? 'text-(--color-on-primary) font-bold' 
                          : hasFinal 
                            ? 'text-(--color-primary) font-bold' 
                            : 'text-stone-400 font-normal'
                      }`}>
                        S/ {displayVal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* PANEL DERECHO: DETALLE/RESUMEN */}
          <div className="lg:col-span-8 space-y-6">
            
            {selectedCategoryId === 'overview' ? (
              <div className="space-y-6">
                
                <div className="bg-white rounded-3xl border border-(--color-surface) p-8 shadow-xs grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-(--color-surface) gap-6 md:gap-0">
                  <div className="flex flex-col items-center justify-between text-center md:pr-8 space-y-3 pt-2 md:pt-0">
                    <div className="w-12 h-12 rounded-full bg-(--color-surface) border border-(--color-surface) flex items-center justify-center text-(--color-primary)">
                      <Banknote className="w-6 h-6" />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-(--color-secondary)">Costo Estimado</span>
                      <p className="font-serif-dynamic text-3xl font-bold text-(--color-primary)">S/ {totalEstimatedOverall.toLocaleString()}</p>
                    </div>

                    <span className="text-[11px] text-stone-400 font-medium">Suma de presupuestos iniciales</span>
                  </div>

                  <div className="flex flex-col items-center justify-between text-center md:pl-8 space-y-3 pt-6 md:pt-0">
                    <div className="w-12 h-12 rounded-full bg-(--color-surface) border border-(--color-surface) flex items-center justify-center text-(--color-primary)">
                      <DollarSign className="w-6 h-6" />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-(--color-secondary)">Costo Total</span>
                      <p className="font-serif-dynamic text-3xl font-bold text-(--color-primary)">S/ {totalFinalOverall.toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-6 text-xs pt-1">
                      <div>
                        <span className="text-[10px] text-(--color-secondary) font-semibold">Pagado: </span>
                        <span className="font-bold text-emerald-800">S/ {totalSpentOverall.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-(--color-secondary) font-semibold">Pendiente: </span>
                        <span className="font-bold text-rose-700">S/ {totalRemainingOverall.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-(--color-surface) p-8 shadow-xs space-y-8">
                  <div className="border-b border-(--color-surface) pb-4 text-center md:text-left">
                    <h3 className="font-serif-dynamic text-xl font-bold text-(--color-primary)">Desglose de Presupuesto por Categorías</h3>
                    <p className="text-xs text-(--color-secondary)">Coloca el cursor sobre las porciones del gráfico para ver detalles.</p>
                  </div>

                  <div className="relative flex justify-center items-center py-6">
                    {renderDonutChart()}
                    <div className="absolute text-center space-y-0.5 pointer-events-none">
                      <span className="text-[10px] font-bold text-(--color-secondary) uppercase tracking-wider block">Costo Total</span>
                      <p className="font-serif-dynamic font-bold text-xl text-(--color-primary)">S/ {totalFinalOverall.toLocaleString()}</p>
                      <span className="text-[10px] font-bold text-emerald-800 block">Pagado: S/ {totalSpentOverall.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-(--color-surface)">
                    {categories.map((cat, idx) => {
                      const val = categoryFinalTotals[cat.id] || 0;
                      const pct = totalFinalOverall > 0 ? ((val / totalFinalOverall) * 100).toFixed(1) : '0';

                      return (
                        <div 
                          key={cat.id} 
                          onClick={() => setSelectedCategoryId(cat.id)}
                          className="flex items-center justify-between p-3 rounded-2xl bg-(--color-surface)/40 hover:bg-(--color-surface) transition cursor-pointer text-xs border border-(--color-surface)"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: chartColors[idx % chartColors.length] }}></span>
                            <span className="font-semibold text-(--color-primary) truncate">{cat.label}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-stone-400 font-medium">{pct}%</span>
                            <span className="font-bold text-(--color-secondary)">S/ {val.toLocaleString()}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            ) : (
              
              <div className="bg-white rounded-3xl border border-(--color-surface) p-8 shadow-xs space-y-6 relative">
                
                {currentCategoryDef && !currentCategoryDef.isSystem && (
                  <div className="absolute top-6 right-6 z-10">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveCategoryMenuId(activeCategoryMenuId === currentCategoryDef.id ? null : currentCategoryDef.id);
                      }}
                      className="w-8 h-8 rounded-full hover:bg-(--color-surface) flex items-center justify-center text-stone-500 font-bold transition cursor-pointer"
                      title="Opciones de categoría"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {activeCategoryMenuId === currentCategoryDef.id && (
                      <div 
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-0 top-10 w-36 bg-white rounded-2xl shadow-xl border border-(--color-surface) py-1.5 z-50 text-left"
                      >
                        <button
                          onClick={() => {
                            setEditingCategory(currentCategoryDef);
                            setEditCatName(currentCategoryDef.label);
                            setEditCatIcon(currentCategoryDef.icon || currentCategoryDef.id);
                            setIconSearchQuery('');
                            setActiveCategoryMenuId(null);
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs text-(--color-primary) hover:bg-(--color-surface) transition flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        <button
                          onClick={() => {
                            setDeletingCategory(currentCategoryDef);
                            setActiveCategoryMenuId(null);
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 transition flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="text-center space-y-4 border-b border-(--color-surface) pb-6">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-(--color-primary) text-(--color-on-primary) border border-(--color-primary) flex items-center justify-center shadow-md">
                    {renderLucideIcon(currentCategoryDef?.icon || selectedCategoryId, "w-7 h-7")}
                  </div>

                  <div>
                    <h3 className="font-serif-dynamic text-2xl font-bold text-(--color-primary)">{currentCategoryDef?.label}</h3>
                    <p className="text-xs text-(--color-secondary) mt-1 font-medium">
                      Costo estimado: <strong className="text-(--color-primary)">S/ {catEstimated.toLocaleString()}</strong>{' '}
                      • Costo final: <strong className="text-(--color-secondary)">S/ {catFinal.toLocaleString()}</strong>
                    </p>
                  </div>

                  <div className="max-w-md mx-auto space-y-1.5 pt-1">
                    <div className="w-full bg-(--color-surface) h-3.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${catProgressPercent}%` }}></div>
                    </div>
                    <div className="flex justify-between text-[11px] text-(--color-secondary) font-medium">
                      <span>Pagado: S/ {catPaid.toLocaleString()}</span>
                      <span>{catProgressPercent}% completado</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-(--color-surface) text-[11px] uppercase tracking-wider text-(--color-secondary) bg-(--color-surface)/50">
                          <th className="py-3 px-4 font-bold w-[35%]">CONCEPTO</th>
                          <th className="py-3 px-4 font-bold text-right w-[20%]">COSTO ESTIMADO</th>
                          <th className="py-3 px-4 font-bold text-right w-[20%]">COSTO FINAL</th>
                          <th className="py-3 px-4 font-bold text-right w-[15%]">PAGADO</th>
                          <th className="py-3 px-4 font-bold text-right w-[10%]"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-(--color-surface)/60 text-xs text-(--color-primary)">
                        
                        {isCreatingExpense && (
                          <tr className="bg-(--color-surface)/70">
                            <td className="py-3 px-4">
                              <input 
                                type="text" 
                                placeholder="Concepto del gasto..." 
                                value={newExpenseName}
                                onChange={(e) => setNewExpenseName(e.target.value)}
                                className="w-full p-2 bg-white rounded-xl border border-(--color-surface) text-xs outline-none font-medium"
                                autoFocus
                              />
                            </td>
                            <td className="py-3 px-4 text-right">
                              <input 
                                type="number" 
                                value={newExpenseEstimated}
                                onChange={(e) => setNewExpenseEstimated(e.target.value)}
                                className="w-24 p-2 bg-white rounded-xl border border-(--color-surface) text-xs text-right outline-none"
                              />
                            </td>
                            <td className="py-3 px-4 text-right">
                              <input 
                                type="number" 
                                value={newExpenseFinal}
                                onChange={(e) => setNewExpenseFinal(e.target.value)}
                                className="w-24 p-2 bg-white rounded-xl border border-(--color-surface) text-xs text-right outline-none font-bold"
                              />
                            </td>
                            <td className="py-3 px-4 text-right text-stone-400">S/ 0</td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button onClick={handleCreateExpenseInline} className="px-3 py-1 bg-(--color-primary) text-(--color-on-primary) rounded-xl text-xs font-bold cursor-pointer">Guardar</button>
                                <button onClick={() => setIsCreatingExpense(false)} className="p-1 text-stone-500 hover:text-stone-800 text-xs cursor-pointer">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}

                        {currentCategoryData.expenses.length === 0 && !isCreatingExpense ? (
                          <tr>
                            <td colSpan={5} className="text-center py-10 text-stone-400 italic">
                              No hay gastos registrados en esta categoría.
                            </td>
                          </tr>
                        ) : (
                          currentCategoryData.expenses.map(exp => {
                            const totalPaidExp = exp.payments.reduce((acc, p) => p.status === 'PAGADO' ? acc + p.amount : acc, 0);
                            const isExpanded = expandedExpenseId === exp.id;
                            const isAddingOrEditingPayment = addingPaymentExpenseId === exp.id;

                            return (
                              <React.Fragment key={exp.id}>
                                <tr className="hover:bg-(--color-surface)/30 transition">
                                  <td className="py-4 px-4 font-bold text-(--color-primary)">
                                    {editingField?.expenseId === exp.id && editingField.field === 'name' ? (
                                      <input 
                                        type="text" 
                                        defaultValue={exp.name}
                                        onBlur={(e) => handleUpdateExpenseField(exp.id, 'name', e.target.value)}
                                        onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateExpenseField(exp.id, 'name', e.currentTarget.value); }}
                                        className="p-1 bg-white border border-(--color-primary) rounded-lg text-xs outline-none font-bold w-full"
                                        autoFocus
                                      />
                                    ) : (
                                      <div onClick={() => setEditingField({ expenseId: exp.id, field: 'name' })} className="cursor-pointer group flex flex-col">
                                        <span className="group-hover:text-(--color-secondary) transition">{exp.name}</span>
                                        {exp.note && <span className="text-[10px] text-(--color-secondary) italic font-normal">Nota: {exp.note}</span>}
                                      </div>
                                    )}
                                  </td>

                                  <td className="py-4 px-4 text-right">
                                    {editingField?.expenseId === exp.id && editingField.field === 'estimatedCost' ? (
                                      <input 
                                        type="number" 
                                        defaultValue={exp.estimatedCost}
                                        onBlur={(e) => handleUpdateExpenseField(exp.id, 'estimatedCost', e.target.value)}
                                        onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateExpenseField(exp.id, 'estimatedCost', e.currentTarget.value); }}
                                        className="p-1 bg-white border border-(--color-primary) rounded-lg text-xs text-right outline-none w-24"
                                        autoFocus
                                      />
                                    ) : (
                                      <span onClick={() => setEditingField({ expenseId: exp.id, field: 'estimatedCost' })} className="cursor-pointer hover:bg-(--color-surface) px-2 py-1 rounded-lg transition">
                                        S/ {exp.estimatedCost.toLocaleString()}
                                      </span>
                                    )}
                                  </td>

                                  <td className="py-4 px-4 text-right font-bold text-(--color-secondary)">
                                    {editingField?.expenseId === exp.id && editingField.field === 'finalCost' ? (
                                      <input 
                                        type="number" 
                                        defaultValue={exp.finalCost}
                                        onBlur={(e) => handleUpdateExpenseField(exp.id, 'finalCost', e.target.value)}
                                        onKeyDown={(e) => { if (e.key === 'Enter') handleUpdateExpenseField(exp.id, 'finalCost', e.currentTarget.value); }}
                                        className="p-1 bg-white border border-(--color-primary) rounded-lg text-xs text-right outline-none w-24 font-bold"
                                        autoFocus
                                      />
                                    ) : (
                                      <span onClick={() => setEditingField({ expenseId: exp.id, field: 'finalCost' })} className="cursor-pointer hover:bg-(--color-surface) px-2 py-1 rounded-lg transition">
                                        S/ {exp.finalCost.toLocaleString()}
                                      </span>
                                    )}
                                  </td>

                                  <td className="py-4 px-4 text-right font-bold text-emerald-800 cursor-pointer hover:underline flex items-center justify-end gap-1" onClick={() => setExpandedExpenseId(isExpanded ? null : exp.id)}>
                                    <span>S/ {totalPaidExp.toLocaleString()}</span>
                                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                  </td>

                                  <td className="py-4 px-4 text-right relative">
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); setActiveMenuExpenseId(activeMenuExpenseId === exp.id ? null : exp.id); }}
                                      className="w-8 h-8 rounded-full hover:bg-(--color-surface)/60 flex items-center justify-center text-stone-600 font-bold text-base transition cursor-pointer ml-auto"
                                    >
                                      <MoreVertical className="w-4 h-4" />
                                    </button>

                                    {activeMenuExpenseId === exp.id && (
                                      <div className="absolute right-4 top-12 w-44 bg-white rounded-2xl shadow-xl border border-(--color-surface) py-2 z-50 text-left">
                                        <button 
                                          onClick={() => { setActiveNoteModalExpenseId(exp.id); setNoteText(exp.note || ''); setActiveMenuExpenseId(null); }}
                                          className="w-full text-left px-4 py-2 text-xs text-(--color-primary) hover:bg-(--color-surface) transition flex items-center gap-2 cursor-pointer font-medium"
                                        >
                                          <Edit3 className="w-3.5 h-3.5" />
                                          <span>Agregar nota</span>
                                        </button>
                                        <button 
                                          onClick={() => handleDeleteExpense(exp.id)}
                                          className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition flex items-center gap-2 cursor-pointer font-medium"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                          <span>Eliminar gasto</span>
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                </tr>

                                {activeNoteModalExpenseId === exp.id && (
                                  <tr>
                                    <td colSpan={5} className="bg-(--color-surface)/50 p-4 border-b border-(--color-surface)">
                                      <div className="bg-white rounded-2xl border border-(--color-surface) p-4 space-y-3">
                                        <h5 className="text-xs font-bold text-(--color-primary)">Nota para {exp.name}</h5>
                                        <textarea 
                                          rows={2} 
                                          value={noteText}
                                          onChange={(e) => setNoteText(e.target.value)}
                                          placeholder="Escribe una nota o recordatorio..."
                                          className="w-full p-2.5 bg-(--color-surface) rounded-xl border border-(--color-surface) text-xs outline-none"
                                        />
                                        <div className="flex justify-end gap-2">
                                          <button onClick={() => setActiveNoteModalExpenseId(null)} className="px-3 py-1.5 text-xs text-stone-500 cursor-pointer">Cancelar</button>
                                          <button onClick={() => handleSaveNote(exp.id)} className="px-4 py-1.5 bg-(--color-primary) text-(--color-on-primary) rounded-xl text-xs font-semibold cursor-pointer">Guardar Nota</button>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                )}

                                {isExpanded && (
                                  <tr>
                                    <td colSpan={5} className="bg-(--color-surface)/50 p-4 border-b border-(--color-surface)">
                                      <div className="bg-white rounded-2xl border border-(--color-surface) p-5 space-y-4">
                                        <div className="flex justify-between items-center border-b border-(--color-surface) pb-2">
                                          <h5 className="text-[11px] uppercase font-bold text-(--color-primary) tracking-wider">Detalle de Pagos — {exp.name}</h5>
                                          <button onClick={() => setExpandedExpenseId(null)} className="p-1 text-stone-400 hover:text-stone-600 cursor-pointer">
                                            <X className="w-4 h-4" />
                                          </button>
                                        </div>

                                        {exp.payments.length === 0 ? (
                                          <p className="text-xs text-stone-400 italic py-2">No hay pagos registrados para este concepto.</p>
                                        ) : (
                                          <div className="space-y-2">
                                            {exp.payments.map((pay, pIdx) => (
                                              <div key={pay.id} className="flex items-center justify-between bg-(--color-surface)/40 px-3.5 py-2.5 rounded-xl text-xs">
                                                <div className="flex items-center gap-3 min-w-0">
                                                  <span className="font-bold text-(--color-primary) shrink-0">#{pIdx + 1}</span>
                                                  <span className="font-bold text-(--color-secondary) shrink-0">S/ {pay.amount.toLocaleString()}</span>
                                                  <span className="text-stone-500 truncate">
                                                    {pay.status === 'PAGADO' ? `Pagado el ${pay.date}` : `Vence el: ${pay.dueDate}`} • Pagador: {pay.payer} ({pay.method})
                                                  </span>
                                                  <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] shrink-0 ${pay.status === 'PAGADO' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                                    {pay.status}
                                                  </span>
                                                </div>
                                                
                                                <div className="flex items-center gap-1 shrink-0">
                                                  <button 
                                                    onClick={() => {
                                                      setEditingPaymentId(pay.id);
                                                      setPayAmount(pay.amount.toString());
                                                      setIsPaidChecked(pay.status === 'PAGADO');
                                                      setPayDate(pay.date !== '-' ? pay.date : new Date().toISOString().split('T')[0]);
                                                      setPayDueDate(pay.dueDate || new Date().toISOString().split('T')[0]);
                                                      setPayPayer(pay.payer || 'Nombre del pagador');
                                                      setPayMethod(pay.method || 'Efectivo');
                                                      setAddingPaymentExpenseId(exp.id);
                                                    }}
                                                    className="p-1.5 text-stone-500 hover:text-(--color-primary) rounded-lg hover:bg-white transition cursor-pointer"
                                                    title="Editar pago"
                                                  >
                                                    <Edit3 className="w-3.5 h-3.5" />
                                                  </button>
                                                  <button 
                                                    onClick={() => handleDeletePayment(exp.id, pay.id)}
                                                    className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-white transition cursor-pointer"
                                                    title="Eliminar pago"
                                                  >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                  </button>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        )}

                                        {!isAddingOrEditingPayment ? (
                                          <button 
                                            onClick={() => {
                                              setEditingPaymentId(null);
                                              setPayAmount('');
                                              setIsPaidChecked(true);
                                              setPayDate(new Date().toISOString().split('T')[0]);
                                              setPayDueDate(new Date().toISOString().split('T')[0]);
                                              setPayPayer('');
                                              setPayMethod('Efectivo');
                                              setAddingPaymentExpenseId(exp.id);
                                            }}
                                            className="text-xs font-bold text-(--color-secondary) hover:text-(--color-primary) flex items-center gap-1.5 pt-2 cursor-pointer"
                                          >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Agregar pago</span>
                                          </button>
                                        ) : (
                                          <form onSubmit={(e) => handleSavePaymentSubmit(e, exp.id)} className="bg-(--color-surface)/60 p-4 rounded-xl border border-(--color-surface) space-y-3 pt-3 mt-2">
                                            <div className="flex justify-between items-center mb-1">
                                              <span className="text-xs font-bold text-(--color-primary)">
                                                {editingPaymentId ? 'Editar Pago' : `Nuevo pago para ${exp.name}`}
                                              </span>
                                              <button type="button" onClick={() => setAddingPaymentExpenseId(null)} className="p-1 text-stone-400 hover:text-stone-600">
                                                <X className="w-3.5 h-3.5" />
                                              </button>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                                              <div>
                                                <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Monto</label>
                                                <input 
                                                  type="number" 
                                                  placeholder="S/ 0" 
                                                  value={payAmount}
                                                  onChange={(e) => setPayAmount(e.target.value)}
                                                  className="w-full p-2.5 bg-white rounded-xl border border-(--color-surface) text-xs outline-none"
                                                  required
                                                />
                                              </div>

                                              {isPaidChecked ? (
                                                <div>
                                                  <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Fecha de pago</label>
                                                  <input 
                                                    type="date" 
                                                    value={payDate}
                                                    onChange={(e) => setPayDate(e.target.value)}
                                                    className="w-full p-2.5 bg-white rounded-xl border border-(--color-surface) text-xs outline-none"
                                                  />
                                                </div>
                                              ) : (
                                                <div>
                                                  <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Fecha límite</label>
                                                  <input 
                                                    type="date" 
                                                    value={payDueDate}
                                                    onChange={(e) => setPayDueDate(e.target.value)}
                                                    className="w-full p-2.5 bg-white rounded-xl border border-(--color-surface) text-xs outline-none"
                                                  />
                                                </div>
                                              )}

                                              <div>
                                                <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Pagador</label>
                                                <input 
                                                  type="text" 
                                                  placeholder="Quien pago..." 
                                                  value={payPayer}
                                                  onChange={(e) => setPayPayer(e.target.value)}
                                                  className="w-full p-2.5 bg-white rounded-xl border border-(--color-surface) text-xs outline-none"
                                                />
                                              </div>

                                              <div>
                                                <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Método</label>
                                                <select 
                                                  value={payMethod}
                                                  onChange={(e) => setPayMethod(e.target.value)}
                                                  className="w-full p-2.5 bg-white rounded-xl border border-(--color-surface) text-xs outline-none text-(--color-primary)"
                                                >
                                                  <option value="Efectivo">Efectivo</option>
                                                  <option value="Depósito">Depósito</option>
                                                  <option value="Yape/Plin">Yape/Plin</option>
                                                </select>
                                              </div>

                                              <div className="flex items-center h-10 gap-2">
                                                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-(--color-primary)">
                                                  <input 
                                                    type="checkbox" 
                                                    checked={isPaidChecked}
                                                    onChange={(e) => setIsPaidChecked(e.target.checked)}
                                                    className="w-4 h-4 rounded border-(--color-surface) text-(--color-primary) focus:ring-0 cursor-pointer"
                                                  />
                                                  Pagado
                                                </label>
                                              </div>
                                            </div>

                                            <div className="flex justify-end gap-2 pt-2">
                                              <button type="button" onClick={() => setAddingPaymentExpenseId(null)} className="px-3 py-1.5 text-xs text-stone-500 cursor-pointer">Cancelar</button>
                                              <button type="submit" className="px-4 py-1.5 bg-(--color-primary) text-(--color-on-primary) rounded-xl text-xs font-semibold cursor-pointer">
                                                {editingPaymentId ? 'Actualizar Pago' : 'Guardar Pago'}
                                              </button>
                                            </div>
                                          </form>
                                        )}

                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {!isCreatingExpense && (
                    <button 
                      onClick={() => setIsCreatingExpense(true)}
                      className="w-full py-3.5 bg-(--color-surface) hover:bg-(--color-surface)/70 text-(--color-primary) text-xs font-bold rounded-2xl border border-dashed border-(--color-accent) transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Agregar nuevo gasto</span>
                    </button>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t border-(--color-surface) font-serif-dynamic font-bold text-sm px-2">
                    <span>Total:</span>
                    <div className="flex gap-8">
                      <span>Estimado: S/ {catEstimated.toLocaleString()}</span>
                      <span className="text-(--color-secondary)">Final: S/ {catFinal.toLocaleString()}</span>
                      <span className="text-emerald-800">Pagado: S/ {catPaid.toLocaleString()}</span>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>
      )}

      {/* VISTA 2: PAGOS */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl border border-(--color-surface) p-8 shadow-xs space-y-6 print:hidden">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-(--color-surface) pb-5">
            <div>
              <h2 className="ui-title-lg">Historial Global de Pagos</h2>
              <p className="text-xs text-(--color-secondary)">Filtra y revisa todos los desembolsos y compromisos de la boda.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-(--color-surface) p-1.5 rounded-xl border border-(--color-surface)">
                {(['TODOS', 'PAGADO', 'PENDIENTE'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setPaymentFilter(f)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      paymentFilter === f ? 'bg-(--color-primary) text-(--color-on-primary)' : 'text-(--color-secondary) hover:bg-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-500 font-medium">Ordenar por:</span>
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPaymentSortOpen(!isPaymentSortOpen);
                    }}
                    className="px-4 py-2 bg-(--color-surface) hover:bg-(--color-surface)/70 text-(--color-primary) rounded-xl border border-(--color-surface) text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
                  >
                    <span>{
                      paymentSortBy === 'date' ? 'Fecha de pago' :
                      paymentSortBy === 'payer' ? 'Pagado por' :
                      paymentSortBy === 'category' ? 'Categoría' :
                      paymentSortBy === 'amount' ? 'Monto' : 'Método de pago'
                    }</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {isPaymentSortOpen && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-11 w-48 bg-white rounded-2xl shadow-xl border border-(--color-surface) py-1.5 z-50 text-left text-xs"
                    >
                      {[
                        { id: 'date', label: 'Fecha de pago' },
                        { id: 'payer', label: 'Pagado por' },
                        { id: 'category', label: 'Categoría' },
                        { id: 'amount', label: 'Monto' },
                        { id: 'method', label: 'Método de pago' },
                      ].map(sortOpt => (
                        <button
                          key={sortOpt.id}
                          onClick={() => {
                            setPaymentSortBy(sortOpt.id as any);
                            setIsPaymentSortOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2 hover:bg-(--color-surface) transition font-medium cursor-pointer ${
                            paymentSortBy === sortOpt.id ? 'text-(--color-primary) font-bold bg-(--color-surface)/50' : 'text-stone-600'
                          }`}
                        >
                          {sortOpt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {filteredPayments.length === 0 ? (
            <div className="text-center py-16 text-stone-400 italic text-xs">
              No hay pagos registrados.
            </div>
          ) : (
            <div className="space-y-6">
              {(() => {
                const groupedData: { [key: string]: typeof filteredPayments } = {};

                filteredPayments.forEach(item => {
                  let groupKey = 'General';
                  if (paymentSortBy === 'payer') {
                    groupKey = item.payment.payer?.trim() || 'Sin especificar';
                  } else if (paymentSortBy === 'category') {
                    groupKey = item.categoryName;
                  } else if (paymentSortBy === 'method') {
                    groupKey = item.payment.method || 'Efectivo';
                  } else if (paymentSortBy === 'amount') {
                    groupKey = 'Todos los montos';
                  } else {
                    groupKey = 'Por fecha';
                  }

                  if (!groupedData[groupKey]) groupedData[groupKey] = [];
                  groupedData[groupKey].push(item);
                });

                return Object.entries(groupedData).map(([groupName, items]) => (
                  <div key={groupName} className="space-y-2">
                    {paymentSortBy !== 'date' && paymentSortBy !== 'amount' && (
                      <div className="bg-(--color-surface)/60 px-4 py-2 rounded-xl text-xs font-bold text-(--color-primary) uppercase tracking-wider">
                        {paymentSortBy === 'payer' ? 'Pagado por: ' : paymentSortBy === 'category' ? 'Categoría: ' : 'Método: '} {groupName}
                      </div>
                    )}
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-(--color-surface) text-[11px] uppercase tracking-wider text-(--color-secondary) bg-(--color-surface)/30">
                            <th className="py-3 px-4 font-bold">Estado</th>
                            <th className="py-3 px-4 font-bold">Concepto / Categoría</th>
                            <th className="py-3 px-4 font-bold">Detalles</th>
                            <th className="py-3 px-4 font-bold text-right">Monto</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-(--color-surface)/60 text-xs text-(--color-primary)">
                          {items.map(({ payment, expenseName, categoryName }) => (
                            <tr key={payment.id} className="hover:bg-(--color-surface)/30 transition">
                              <td className="py-4 px-4 font-bold">
                                <span className={`px-2.5 py-1 rounded-md text-[10px] ${
                                  payment.status === 'PAGADO' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {payment.status}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <p className="font-bold text-(--color-primary)">{expenseName}</p>
                                <p className="text-[11px] text-(--color-secondary)">{categoryName}</p>
                              </td>
                              <td className="py-4 px-4 text-stone-500">
                                {payment.status === 'PAGADO' ? `Pagado el ${payment.date}` : `Vence el: ${payment.dueDate}`} • Pagador: {payment.payer} ({payment.method})
                              </td>
                              <td className="py-4 px-4 text-right font-serif-dynamic font-bold text-sm text-(--color-primary)">
                                S/ {payment.amount.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      )}

      {/* MODAL CREAR NUEVA CATEGORÍA CON BUSCADOR Y GRILLA DE SOLO ICONOS */}
      {isNewCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-(--color-surface) pb-3">
              <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary)">Nueva Categoría</h3>
              <button 
                onClick={() => {
                  setIsNewCategoryModalOpen(false);
                  setIconSearchQuery('');
                }}
                className="w-8 h-8 rounded-full hover:bg-(--color-surface) flex items-center justify-center text-stone-500 font-bold transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Nombre de la categoría</label>
                <input 
                  type="text" 
                  placeholder="Ej. Torta y Dulces, Recuerdos, Photobooth, etc."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full p-3 rounded-2xl border border-(--color-surface) bg-(--color-surface)/30 text-xs text-(--color-primary) font-medium outline-none"
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Selecciona un icono</label>
                
                {/* BUSCADOR DE ICONOS */}
                <div className="relative mb-2.5">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400" />
                  <input 
                    type="text" 
                    placeholder="Buscar icono (ej: foto, flores, musica, comida...)" 
                    value={iconSearchQuery}
                    onChange={(e) => setIconSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-(--color-surface)/50 border border-(--color-surface) rounded-xl text-xs text-(--color-primary) outline-none"
                  />
                  {iconSearchQuery && (
                    <button 
                      type="button" 
                      onClick={() => setIconSearchQuery('')}
                      className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* GRILLA LIMPIA DE SOLO ICONOS CON TOOLTIP Y SCROLL DECORADO */}
                <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1.5 bg-(--color-surface)/20 rounded-2xl border border-(--color-surface)">
                  {filteredIconsCatalog.length === 0 ? (
                    <div className="col-span-6 text-center py-6 text-xs text-stone-400 italic">
                      No se encontraron iconos para "{iconSearchQuery}"
                    </div>
                  ) : (
                    filteredIconsCatalog.map(iconObj => {
                      const isSelected = newCatIcon === iconObj.id;
                      const IconComponent = iconObj.icon;
                      return (
                        <button
                          key={iconObj.id}
                          type="button"
                          onClick={() => setNewCatIcon(iconObj.id)}
                          title={iconObj.label}
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition cursor-pointer mx-auto ${
                            isSelected 
                              ? 'bg-(--color-primary) text-white border-(--color-primary) shadow-md scale-105' 
                              : 'bg-white hover:bg-(--color-surface) border-(--color-surface) text-(--color-primary)'
                          }`}
                        >
                          <IconComponent className="w-5 h-5" />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    setIsNewCategoryModalOpen(false);
                    setIconSearchQuery('');
                  }}
                  className="px-4 py-2.5 text-xs text-stone-500 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-(--color-primary) text-(--color-on-primary) rounded-xl text-xs font-semibold hover:bg-(--color-secondary) transition shadow-md cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR CATEGORÍA CON BUSCADOR Y GRILLA DE SOLO ICONOS */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-(--color-surface) pb-3">
              <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary)">Editar Categoría</h3>
              <button 
                onClick={() => {
                  setEditingCategory(null);
                  setIconSearchQuery('');
                }}
                className="w-8 h-8 rounded-full hover:bg-(--color-surface) flex items-center justify-center text-stone-500 font-bold transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateCategory} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Nombre de la categoría</label>
                <input 
                  type="text" 
                  value={editCatName}
                  onChange={(e) => setEditCatName(e.target.value)}
                  className="w-full p-3 rounded-2xl border border-(--color-surface) bg-(--color-surface)/30 text-xs text-(--color-primary) font-medium outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Selecciona un icono</label>
                
                {/* BUSCADOR DE ICONOS */}
                <div className="relative mb-2.5">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400" />
                  <input 
                    type="text" 
                    placeholder="Buscar icono (ej: foto, flores, musica, comida...)" 
                    value={iconSearchQuery}
                    onChange={(e) => setIconSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-(--color-surface)/50 border border-(--color-surface) rounded-xl text-xs text-(--color-primary) outline-none"
                  />
                  {iconSearchQuery && (
                    <button 
                      type="button" 
                      onClick={() => setIconSearchQuery('')}
                      className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* GRILLA LIMPIA DE SOLO ICONOS CON TOOLTIP */}
                <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1.5 bg-(--color-surface)/20 rounded-2xl border border-(--color-surface)">
                  {filteredIconsCatalog.length === 0 ? (
                    <div className="col-span-6 text-center py-6 text-xs text-stone-400 italic">
                      No se encontraron iconos para "{iconSearchQuery}"
                    </div>
                  ) : (
                    filteredIconsCatalog.map(iconObj => {
                      const isSelected = editCatIcon === iconObj.id;
                      const IconComponent = iconObj.icon;
                      return (
                        <button
                          key={iconObj.id}
                          type="button"
                          onClick={() => setEditCatIcon(iconObj.id)}
                          title={iconObj.label}
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition cursor-pointer mx-auto ${
                            isSelected 
                              ? 'bg-(--color-primary) text-white border-(--color-primary) shadow-md scale-105' 
                              : 'bg-white hover:bg-(--color-surface) border-(--color-surface) text-(--color-primary)'
                          }`}
                        >
                          <IconComponent className="w-5 h-5" />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    setEditingCategory(null);
                    setIconSearchQuery('');
                  }}
                  className="px-4 py-2.5 text-xs text-stone-500 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-(--color-primary) text-(--color-on-primary) rounded-xl text-xs font-semibold hover:bg-(--color-secondary) transition shadow-md cursor-pointer"
                >
                  Actualizar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center font-bold text-xl">
              ⚠️
            </div>

            <div className="space-y-1">
              <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary)">¿Eliminar categoría?</h3>
              <p className="text-xs text-(--color-secondary)">
                Esta acción eliminará la categoría <strong className="text-stone-800">"{deletingCategory.label}"</strong> y <span className="text-rose-600 font-bold">todos sus registros de gastos y pagos asociados</span>.
              </p>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button 
                onClick={() => setDeletingCategory(null)}
                className="px-4 py-2 bg-(--color-surface) hover:bg-(--color-surface)/70 text-(--color-primary) rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button 
                onClick={handleDeleteCategory}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition shadow-sm cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VISTA PREVIA DE IMPRESIÓN */}
      {isPrintViewOpen && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex justify-center items-start overflow-y-auto p-4 md:p-10 print:p-0 print:bg-white print:fixed print:inset-0 print:z-9999">
          
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              html, body {
                height: auto !important;
                overflow: visible !important;
                background: white !important;
              }
              body * {
                visibility: hidden !important;
              }
              #printable-budget-report, #printable-budget-report * {
                visibility: visible !important;
              }
              #printable-budget-report {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                margin: 0 !important;
                padding: 1cm !important;
                background: white !important;
                box-shadow: none !important;
                border: none !important;
              }
              .printable-section {
                break-inside: avoid;
                page-break-inside: avoid;
                margin-bottom: 20px;
              }
              .print\\:hidden {
                display: none !important;
              }
            }
          `}} />

          <div id="printable-budget-report" className="bg-white rounded-3xl w-full max-w-4xl p-8 md:p-12 shadow-2xl space-y-8 relative my-auto print:p-0 print:shadow-none print:w-full print:my-0">
            
            <div className="flex justify-between items-center border-b border-(--color-surface) pb-4 print:hidden">
              <span className="text-xs font-bold text-(--color-primary) uppercase tracking-wider">Vista Previa de Impresión</span>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => window.print()} 
                  className="px-5 py-2 bg-(--color-primary) text-(--color-on-primary) text-xs font-bold rounded-xl hover:bg-(--color-secondary) transition cursor-pointer flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>IMPRIMIR</span>
                </button>
                <button 
                  onClick={() => setIsPrintViewOpen(false)} 
                  className="p-2 text-stone-500 hover:text-stone-800 transition cursor-pointer rounded-xl hover:bg-(--color-surface)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="text-center space-y-2 printable-section">
              <h1 className="ui-title-xl">
                {groomName} <span className="text-(--color-primary) font-serif italic mx-1">&</span> {brideName}
              </h1>
              <p className="text-xs text-(--color-secondary) font-medium">
                Presupuesto General de Boda • {weddingCity}
              </p>
            </div>

            <div className="bg-(--color-surface)/60 rounded-2xl p-6 border border-(--color-surface) grid grid-cols-2 md:grid-cols-4 gap-4 text-center printable-section">
              <div>
                <span className="text-[10px] font-bold text-(--color-secondary) uppercase block">COSTO ESTIMADO</span>
                <span className="font-serif-dynamic text-lg font-bold text-(--color-primary)">S/ {totalEstimatedOverall.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-(--color-secondary) uppercase block">COSTO FINAL</span>
                <span className="font-serif-dynamic text-lg font-bold text-(--color-secondary)">S/ {totalFinalOverall.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-(--color-secondary) uppercase block">PAGADO</span>
                <span className="font-serif-dynamic text-lg font-bold text-emerald-800">S/ {totalSpentOverall.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-(--color-secondary) uppercase block">PENDIENTE</span>
                <span className="font-serif-dynamic text-lg font-bold text-amber-800">S/ {totalRemainingOverall.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-8">
              {categories.map(cat => {
                const catData = budgetData.find(b => b.categoryId === cat.id);
                if (!catData || catData.expenses.length === 0) return null;

                const catEst = catData.expenses.reduce((a, e) => a + e.estimatedCost, 0);
                const catFin = catData.expenses.reduce((a, e) => a + (e.finalCost > 0 ? e.finalCost : e.estimatedCost), 0);
                const catPaidSum = catData.expenses.reduce((a, e) => a + e.payments.reduce((pa, p) => p.status === 'PAGADO' ? pa + p.amount : pa, 0), 0);
                const catPendSum = Math.max(0, catFin - catPaidSum);

                return (
                  <div key={cat.id} className="space-y-3 printable-section">
                    <h3 className="font-serif-dynamic text-base font-bold text-(--color-primary) border-b border-(--color-primary) pb-1">{cat.label}</h3>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-(--color-secondary) border-b border-(--color-surface)">
                          <th className="py-1 px-2 font-bold">Concepto</th>
                          <th className="py-1 px-2 font-bold text-right">Costo Estimado</th>
                          <th className="py-1 px-2 font-bold text-right">Costo Total</th>
                          <th className="py-1 px-2 font-bold text-right">Pagado</th>
                          <th className="py-1 px-2 font-bold text-right">Pendiente</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-(--color-surface)/40">
                        {catData.expenses.map(exp => {
                          const expPaid = exp.payments.reduce((a, p) => p.status === 'PAGADO' ? a + p.amount : a, 0);
                          const expFinal = exp.finalCost > 0 ? exp.finalCost : exp.estimatedCost;
                          const expPend = Math.max(0, expFinal - expPaid);

                          return (
                            <tr key={exp.id}>
                              <td className="py-2 px-2 font-medium text-(--color-primary)">{exp.name}</td>
                              <td className="py-2 px-2 text-right">S/ {exp.estimatedCost.toLocaleString()}</td>
                              <td className="py-2 px-2 text-right font-bold text-(--color-primary)">S/ {expFinal.toLocaleString()}</td>
                              <td className="py-2 px-2 text-right text-emerald-800">S/ {expPaid.toLocaleString()}</td>
                              <td className="py-2 px-2 text-right text-amber-800">S/ {expPend.toLocaleString()}</td>
                            </tr>
                          );
                        })}
                        <tr className="font-bold border-t border-(--color-primary) bg-(--color-surface)/30">
                          <td className="py-2 px-2 text-(--color-primary)">Subtotal {cat.label}</td>
                          <td className="py-2 px-2 text-right">S/ {catEst.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right text-(--color-primary)">S/ {catFin.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right text-emerald-800">S/ {catPaidSum.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right text-amber-800">S/ {catPendSum.toLocaleString()}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}