import { useState, useEffect } from 'react';
import DashboardView from './views/DashboardView';
import ChecklistView from './views/ChecklistView';
import VendorsView, { type Vendor } from './views/VendorsView';
import GuestsView, { type Guest } from './views/GuestsView';
import SeatingChartView, { type Table } from './views/SeatingChartView';
import BudgetView, { type CategoryBudget } from './views/BudgetView';
import SettingsView, { type WeddingSettings } from './views/SettingsView';
import { type CustomGroup, VENDOR_CATEGORIES, type VendorCategory } from './types/weddingConstants';
import { 
  fetchSettings, saveSettings,
  fetchVendors, saveVendors,
  fetchGuests, saveGuests,
  fetchTasks, saveTasks,
  fetchBudgetData, saveBudgetData,
  fetchExcludedCategoryIds, saveExcludedCategoryIds,
  fetchCustomGroups, saveCustomGroups,
  fetchCustomCategories, saveCustomCategories,
  fetchTables, saveTables
} from './services/weddingService';

// Diccionario de temas con la propiedad 'onPrimary' para asegurar legibilidad en botones principales
const THEME_PRESETS: Record<string, { primary: string; secondary: string; accent: string; onPrimary: string; bg: string; surface: string }> = {
  'forest-gold': {
    primary: '#0c231e',
    secondary: '#334E45',
    accent: '#d4af37',
    onPrimary: '#d4af37',
    bg: '#f9f8f6',
    surface: '#f4f1ea'
  },
  'deep-purple': {
    primary: '#4C1D95',
    secondary: '#5B4E75',
    accent: '#7C3AED',
    onPrimary: '#ffffff',
    bg: '#FAF9FF',
    surface: '#F3E8FF'
  },
  'botanic-sage': {
    primary: '#263D2B',
    secondary: '#4A5E4E',
    accent: '#8EB094',
    onPrimary: '#ffffff',
    bg: '#F3F7F4',
    surface: '#E2ECE4'
  },
  'minimal-silver': {
    primary: '#1C1917',
    secondary: '#57534E',
    accent: '#78716C',
    onPrimary: '#ffffff',
    bg: '#FAFAFA',
    surface: '#F5F5F4'
  }
};

export interface Task {
  id: string;
  title: string;
  description: string;
  note: string;
  category: string;
  dueDate: string;
  status: 'to-do' | 'completed';
  expense?: {
    expenseId?: string;
    expenseCategory: string;
    reason: string;
    totalCost: number;
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('mi-boda');
  const [initialBudgetCategory, setInitialBudgetCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Estados de la aplicación
  const [settings, setSettings] = useState<WeddingSettings>({
    brideName: '',
    groomName: '',
    weddingDate: '',
    weddingCity: '',
    weddingMotto: 'Promesa de amor eterno',
    currency: 'S/',
    theme: 'deep-purple',
    fontStyle: 'sans-modern',
    heroImageUrl: '/pareja.jpg'
  });

  const [tasks, setTasks] = useState<Task[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [customUserGroups, setCustomUserGroups] = useState<CustomGroup[]>([]);
  const [budgetData, setBudgetData] = useState<CategoryBudget[]>([]);
  const [categories, setCategories] = useState<VendorCategory[]>(VENDOR_CATEGORIES as unknown as VendorCategory[]);
  const [excludedCategoryIds, setExcludedCategoryIds] = useState<string[]>([]);
  const [tables, setTables] = useState<Table[]>([]);

  // 1. CARGA INICIAL DESDE SUPABASE
  useEffect(() => {
    async function loadDataFromSupabase() {
      try {
        setIsLoading(true);
        const [
          dbSettings,
          dbVendors,
          dbGuests,
          dbTasks,
          dbBudget,
          dbExcluded,
          dbTables,
          dbGroups,
          dbCategories
        ] = await Promise.all([
          fetchSettings(),
          fetchVendors(),
          fetchGuests(),
          fetchTasks(),
          fetchBudgetData(),
          fetchExcludedCategoryIds(),
          fetchTables(),
          fetchCustomGroups(),
          fetchCustomCategories(VENDOR_CATEGORIES as unknown as VendorCategory[])
        ]);

        if (dbSettings) setSettings(dbSettings);
        if (dbVendors.length > 0) setVendors(dbVendors);
        if (dbGuests.length > 0) setGuests(dbGuests);
        if (dbTasks.length > 0) setTasks(dbTasks);
        if (dbBudget.length > 0) setBudgetData(dbBudget);
        if (dbExcluded.length > 0) setExcludedCategoryIds(dbExcluded);
        if (dbTables.length > 0) setTables(dbTables);
        if (dbGroups.length > 0) setCustomUserGroups(dbGroups);
        if (dbCategories.length > 0) setCategories(dbCategories);
      } catch (error) {
        console.error('Error al cargar datos desde Supabase:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadDataFromSupabase();
  }, []);

  // 2. GUARDA AUTOMÁTICO DE CAMBIOS EN SUPABASE (Protegido contra borrados iniciales)
  useEffect(() => { if (!isLoading) saveSettings(settings); }, [settings, isLoading]);
  useEffect(() => { if (!isLoading) saveVendors(vendors); }, [vendors, isLoading]);
  useEffect(() => { if (!isLoading) saveGuests(guests); }, [guests, isLoading]);
  useEffect(() => { if (!isLoading) saveTasks(tasks); }, [tasks, isLoading]);
  useEffect(() => { if (!isLoading) saveBudgetData(budgetData); }, [budgetData, isLoading]);
  useEffect(() => { if (!isLoading) saveExcludedCategoryIds(excludedCategoryIds); }, [excludedCategoryIds, isLoading]);
  useEffect(() => { if (!isLoading) saveTables(tables); }, [tables, isLoading]);
  useEffect(() => { if (!isLoading) saveCustomGroups(customUserGroups); }, [customUserGroups, isLoading]);
  useEffect(() => { if (!isLoading) saveCustomCategories(categories); }, [categories, isLoading]);

  const navLinks = [
    { 
      id: 'mi-boda', 
      label: 'Mi Boda', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /> 
    },
    { 
      id: 'checklist', 
      label: 'Checklist', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012-2m-6 9l2 2 4-4" /> 
    },
    { 
      id: 'proveedores', 
      label: 'Proveedores', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 v5m-4 0h4" /> 
    },
    { 
      id: 'invitados', 
      label: 'Invitados', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /> 
    },
    { 
      id: 'mesas', 
      label: 'Distribución', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /> 
    },
    { 
      id: 'presupuesto', 
      label: 'Presupuesto', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /> 
    },
    { 
      id: 'configuracion', 
      label: 'Configuración', 
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" /> 
    }
  ];

  const currentTheme = THEME_PRESETS[settings.theme] || THEME_PRESETS['forest-gold'];
  
  const getFontFamilyStyle = () => {
    switch (settings.fontStyle) {
      case 'sans-modern':
        return "'DM Sans', 'Inter', system-ui, sans-serif";
      case 'serif-contemporary':
        return "'Lora', Georgia, serif";
      case 'serif-classic':
      default:
        return "'Playfair Display', Georgia, serif";
    }
  };

  // PANTALLA DE CARGA
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9FF] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-purple-900 tracking-wide">Cargando la información de tu boda desde la nube...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      style={{
        '--color-primary': currentTheme.primary,
        '--color-secondary': currentTheme.secondary,
        '--color-accent': currentTheme.accent,
        '--color-on-primary': currentTheme.onPrimary,
        '--color-bg-light': currentTheme.bg,
        '--color-surface': currentTheme.surface,
        '--font-family-serif': getFontFamilyStyle(),
        '--font-family-sans': "'DM Sans', 'Inter', system-ui, sans-serif"
      } as React.CSSProperties}
      className="min-h-screen bg-(--color-bg-light) text-(--color-primary) font-serif-dynamic transition-colors duration-300"
    >
      
      {/* BARRA DE NAVEGACIÓN SUPERIOR */}
      <nav className="bg-(--color-surface)/95 border-b border-(--color-surface) sticky top-0 z-50 backdrop-blur-md shadow-xs">
        <div className="max-w-7xl mx-auto px-4 flex justify-start md:justify-center overflow-x-auto py-2 scrollbar-hide">
          <div className="flex space-x-2 md:space-x-6">
            {navLinks.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id !== 'presupuesto') {
                      setInitialBudgetCategory(null);
                    }
                    setActiveTab(tab.id);
                  }}
                  className={`flex flex-col items-center py-2 px-3 rounded-2xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                      : 'text-(--color-secondary) hover:text-(--color-primary) hover:bg-(--color-surface)/80'
                  }`}
                >
                  <svg className="w-5 h-5 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {tab.icon}
                  </svg>
                  <span className={`text-[11px] md:text-xs font-medium tracking-wide ${isActive ? 'text-(--color-on-primary)' : 'text-(--color-secondary)'}`}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-6xl mx-auto p-6 md:p-8">
        {activeTab === 'mi-boda' && (
          <DashboardView 
            tasks={tasks} 
            guests={guests} 
            budgetData={budgetData} 
            onNavigate={(tab) => setActiveTab(tab)} 
            groomName={settings.groomName} 
            brideName={settings.brideName} 
            weddingDate={settings.weddingDate}
            weddingCity={settings.weddingCity}
            weddingMotto={settings.weddingMotto}
          />
        )}
        
        {activeTab === 'checklist' && (
          <ChecklistView 
            tasks={tasks} 
            setTasks={setTasks} 
            budgetData={budgetData} 
            setBudgetData={setBudgetData} 
            categories={categories}
            onNavigate={(tab, categoryId) => {
              if (categoryId) setInitialBudgetCategory(categoryId);
              setActiveTab(tab);
            }}
            groomName={settings.groomName}
            brideName={settings.brideName}
            weddingDate={settings.weddingDate}
          />
        )}

        {activeTab === 'proveedores' && (
          <VendorsView 
            vendors={vendors} 
            setVendors={setVendors} 
            categories={categories}
            excludedCategoryIds={excludedCategoryIds}
            setExcludedCategoryIds={setExcludedCategoryIds}
          />
        )}

        {activeTab === 'invitados' && (
          <GuestsView 
            guests={guests} 
            setGuests={setGuests} 
            customUserGroups={customUserGroups}
            setCustomUserGroups={setCustomUserGroups}
            groomName={settings.groomName}
            brideName={settings.brideName}
          />
        )}

        {activeTab === 'mesas' && (
          <SeatingChartView 
            guests={guests} 
            setGuests={setGuests} 
            tables={tables} 
            setTables={setTables} 
            customUserGroups={customUserGroups}
            groomName={settings.groomName}
            brideName={settings.brideName}
          />
        )}

        {activeTab === 'presupuesto' && (
          <BudgetView 
            budgetData={budgetData} 
            setBudgetData={setBudgetData} 
            categories={categories}
            setCategories={setCategories}
            initialCategoryId={initialBudgetCategory}
            groomName={settings.groomName}
            brideName={settings.brideName}
            weddingCity={settings.weddingCity}
          />
        )}

        {activeTab === 'configuracion' && (
          <SettingsView settings={settings} setSettings={setSettings} />
        )}

      </main>
    </div>
  );
}