import React, { useState } from 'react';
import { type VendorCategory } from '../types/weddingConstants';
import { 
  MapPin, 
  Utensils, 
  Camera, 
  Scissors, 
  Sparkles, 
  Gem, 
  Music, 
  FileText, 
  Flower2, 
  Cake, 
  Car, 
  Tag, 
  Plus, 
  Edit3, 
  Trash2, 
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
  ListTodo,
  Wine,
  GlassWater,
  PartyPopper,
  Gift,
  Shirt,
  Heart
} from 'lucide-react';

export interface Vendor {
  id: string;
  name: string;
  categoryId: string;
  location: string;
  status: string; // 'Evaluando' | 'Contactado' | 'Contratado' | 'Descartado'
  overallFit: number; // 1 a 5 corazones
  rating: number; // 1 a 5 estrellas
  price: number;
  note: string;
  phone: string;
  image: string;
}

interface VendorsViewProps {
  vendors: Vendor[];
  setVendors: React.Dispatch<React.SetStateAction<Vendor[]>>;
  categories: VendorCategory[];
  excludedCategoryIds: string[];
  setExcludedCategoryIds: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function VendorsView({ 
  vendors, 
  setVendors, 
  categories,
  excludedCategoryIds,
  setExcludedCategoryIds 
}: VendorsViewProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // Estado para el modal de añadir / editar proveedor
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentVendor, setCurrentVendor] = useState<Partial<Vendor>>({
    name: '',
    categoryId: categories[0]?.id || 'venue',
    location: '',
    status: 'Evaluando',
    overallFit: 4,
    rating: 5,
    price: 0,
    note: '',
    phone: '',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80'
  });

  // Lista de estados actualizada (sin 'Cotizado')
  const VENDOR_STATUS_OPTIONS = ['Evaluando', 'Contactado', 'Contratado', 'Descartado'];

  // Helper para asignar colores distintivos a cada estado (estilo insignia / píldora)
  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Contratado':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Contactado':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'Evaluando':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Descartado':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-stone-100 text-stone-800 border-stone-300';
    }
  };

  const WEDDING_ICONS_CATALOG = [
    { id: 'MapPin', icon: MapPin },
    { id: 'Building2', icon: Building2 },
    { id: 'Home', icon: Home },
    { id: 'Utensils', icon: Utensils },
    { id: 'Wine', icon: Wine },
    { id: 'GlassWater', icon: GlassWater },
    { id: 'Cake', icon: Cake },
    { id: 'Camera', icon: Camera },
    { id: 'Video', icon: Video },
    { id: 'Music', icon: Music },
    { id: 'Mic', icon: Mic },
    { id: 'PartyPopper', icon: PartyPopper },
    { id: 'Flower2', icon: Flower2 },
    { id: 'Sparkles', icon: Sparkles },
    { id: 'Palette', icon: Palette },
    { id: 'Scissors', icon: Scissors },
    { id: 'Shirt', icon: Shirt },
    { id: 'Crown', icon: Crown },
    { id: 'Gem', icon: Gem },
    { id: 'FileText', icon: FileText },
    { id: 'Gift', icon: Gift },
    { id: 'Heart', icon: Heart },
    { id: 'Car', icon: Car },
    { id: 'Calendar', icon: Calendar },
    { id: 'Clock', icon: Clock },
    { id: 'DollarSign', icon: DollarSign },
    { id: 'Briefcase', icon: Briefcase },
    { id: 'Smile', icon: Smile },
    { id: 'CheckCircle2', icon: CheckCircle2 },
    { id: 'ListTodo', icon: ListTodo },
    { id: 'Tag', icon: Tag }
  ];

  const renderLucideIcon = (iconOrCatId: string, className: string = "w-4 h-4") => {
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
      'luna-miel': Heart
    };

    if (defaultCategoryMapping[iconOrCatId]) {
      const MappedIcon = defaultCategoryMapping[iconOrCatId];
      return <MappedIcon className={className} />;
    }

    const found = WEDDING_ICONS_CATALOG.find(i => i.id === iconOrCatId);
    if (found) {
      const IconComponent = found.icon;
      return <IconComponent className={className} />;
    }

    return <Tag className={className} />;
  };

  const selectedCategoryDef = categories.find(c => c.id === selectedCategoryId);

  const filteredVendors = selectedCategoryId 
    ? vendors.filter(v => v.categoryId === selectedCategoryId)
    : vendors;

  const activeCategories = categories.filter(cat => !excludedCategoryIds.includes(cat.id));
  const totalActiveCount = activeCategories.length;
  
  const categoriesWithBookedVendor = activeCategories.filter(cat => 
    vendors.some(v => v.categoryId === cat.id && v.status === 'Contratado')
  ).length;

  const progressPercent = totalActiveCount > 0 ? Math.round((categoriesWithBookedVendor / totalActiveCount) * 100) : 0;

  const handleToggleCategoryRequired = (catId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (excludedCategoryIds.includes(catId)) {
      setExcludedCategoryIds(excludedCategoryIds.filter(id => id !== catId));
    } else {
      setExcludedCategoryIds([...excludedCategoryIds, catId]);
    }
  };

  const handleOpenAddModal = (catId?: string) => {
    setCurrentVendor({
      id: undefined,
      name: '',
      categoryId: catId || selectedCategoryId || categories[0]?.id || 'venue',
      location: '',
      status: 'Evaluando',
      overallFit: 4,
      rating: 5,
      price: 0,
      note: '',
      phone: '',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80'
    });
    setIsModalOpen(true);
  };

  const handleEditVendor = (vendor: Vendor) => {
    setCurrentVendor({ ...vendor });
    setIsModalOpen(true);
  };

  const handleUpdateFit = (vendorId: string, newFit: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = vendors.map(v => v.id === vendorId ? { ...v, overallFit: newFit } : v);
    setVendors(updated);
  };

  const handleSaveVendor = () => {
    if (!currentVendor.name) return;

    const vendorToSave: Vendor = {
      ...(currentVendor as Vendor),
      id: currentVendor.id || Date.now().toString(),
      categoryId: currentVendor.categoryId || categories[0]?.id || 'venue'
    };

    if (currentVendor.id) {
      setVendors(vendors.map(v => v.id === currentVendor.id ? vendorToSave : v));
    } else {
      setVendors([vendorToSave, ...vendors]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteVendor = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setVendors(vendors.filter(v => v.id !== id));
  };

  const getMapsUrl = (locationValue: string, vendorName: string) => {
    if (!locationValue) return '#';
    if (locationValue.startsWith('http://') || locationValue.startsWith('https://')) {
      return locationValue;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vendorName + ' ' + locationValue)}`;
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* 1. ENCABEZADO Y BARRA DE PROGRESO */}
      <div className="bg-white p-6 rounded-3xl border border-(--color-surface) shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-2/3">
          {selectedCategoryId ? (
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSelectedCategoryId(null)}
                className="w-10 h-10 rounded-2xl bg-(--color-surface) border border-(--color-surface) text-(--color-primary) font-bold flex items-center justify-center hover:bg-(--color-surface)/70 transition cursor-pointer shadow-xs text-lg"
                title="Volver a Categorías"
              >
                ‹
              </button>
              <h1 className="ui-title-xl">{selectedCategoryDef?.label}</h1>
            </div>
          ) : (
            <div>
              <h1 className="ui-title-xl mb-1">Directorio de Proveedores</h1>
              <p className="text-xs text-(--color-secondary) mb-3">
                Categorías requeridas contratadas: <strong className="text-(--color-primary)">{categoriesWithBookedVendor} de {totalActiveCount}</strong> ({progressPercent}%) 
                <span className="text-stone-400 ml-1">({categories.length - totalActiveCount} omitidas para esta boda)</span>
              </p>
              <div className="w-full bg-(--color-surface) h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-(--color-primary) h-full transition-all duration-500 rounded-full" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {selectedCategoryId && (
          <button 
            onClick={() => handleOpenAddModal(selectedCategoryId)}
            className="px-5 py-3 bg-(--color-primary) text-(--color-on-primary) text-xs font-semibold rounded-2xl hover:bg-(--color-secondary) transition shadow-md cursor-pointer flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar proveedor</span>
          </button>
        )}
      </div>

      {/* 2. VISTA 1: CUADRÍCULA DE CATEGORÍAS */}
      {!selectedCategoryId ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {categories.map(cat => {
            const count = vendors.filter(v => v.categoryId === cat.id).length;
            const hasBooked = vendors.some(v => v.categoryId === cat.id && v.status === 'Contratado');
            const isExcluded = excludedCategoryIds.includes(cat.id);

            return (
              <div 
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`bg-white p-6 rounded-3xl border transition-all cursor-pointer flex flex-col items-center text-center justify-between group relative shadow-xs hover:shadow-md ${
                  isExcluded ? 'opacity-50 bg-stone-50 border-stone-200' : hasBooked ? 'border-emerald-300 bg-emerald-50/10' : 'border-(--color-surface) hover:border-(--color-primary)'
                }`}
              >
                <div className="absolute top-4 left-4 z-10" title={isExcluded ? 'Incluir esta categoría en mi boda' : 'Omitir esta categoría (no la contrataremos)'}>
                  <button
                    onClick={(e) => handleToggleCategoryRequired(cat.id, e)}
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center text-[10px] font-bold transition ${
                      isExcluded ? 'bg-stone-200 border-stone-300 text-stone-500' : 'bg-emerald-100 border-emerald-300 text-emerald-800'
                    }`}
                  >
                    {isExcluded ? '✕' : '✓'}
                  </button>
                </div>

                <span className="absolute top-4 right-4 text-xs bg-(--color-surface) text-(--color-primary) px-2.5 py-0.5 rounded-full font-semibold border border-(--color-surface)">
                  {count}
                </span>

                <div className="my-4 p-4 bg-(--color-surface)/60 rounded-2xl group-hover:scale-110 transition duration-300 border border-(--color-surface) text-(--color-primary)">
                  {renderLucideIcon(cat.icon || cat.id, "w-7 h-7")}
                </div>

                <div className="w-full">
                  <h3 className="font-serif-dynamic text-base font-bold text-(--color-primary)">{cat.label}</h3>
                  <span className="text-xs text-(--color-secondary) mt-1.5 block group-hover:text-(--color-primary) transition">
                    {isExcluded ? 'No requerido para esta boda' : count === 0 ? 'Sin proveedores' : `${count} registrado${count > 1 ? 's' : ''}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* 3. VISTA 2: LISTADO DE PROVEEDORES */
        <div className="space-y-6">
          {filteredVendors.length === 0 ? (
            <div className="bg-white p-16 text-center rounded-3xl border border-(--color-surface)">
              <p className="font-serif-dynamic text-2xl text-(--color-primary) mb-2">No hay proveedores en {selectedCategoryDef?.label}</p>
              <p className="text-xs text-(--color-secondary) mb-6">Comienza añadiendo tu primera opción para evaluar.</p>
              <button 
                onClick={() => handleOpenAddModal(selectedCategoryId)}
                className="px-6 py-3 bg-(--color-primary) text-(--color-on-primary) text-xs font-semibold rounded-2xl hover:bg-(--color-secondary) transition shadow-md cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar proveedor</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVendors.map(vendor => (
                <div key={vendor.id} className="bg-white rounded-3xl border border-(--color-surface) shadow-xs overflow-hidden flex flex-col justify-between group">
                  
                  <div className="relative h-52 bg-stone-200">
                    <img src={vendor.image} alt={vendor.name} className="w-full h-full object-cover" />
                    
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <button 
                        onClick={() => handleEditVendor(vendor)}
                        className="bg-black/60 hover:bg-(--color-primary) text-white w-9 h-9 rounded-full flex items-center justify-center transition text-sm cursor-pointer shadow-sm"
                        title="Editar proveedor"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={(e) => handleDeleteVendor(vendor.id, e)}
                        className="bg-black/60 hover:bg-rose-600 text-white w-9 h-9 rounded-full flex items-center justify-center transition text-sm cursor-pointer shadow-sm"
                        title="Eliminar proveedor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-3 bg-(--color-primary)/90 text-(--color-on-primary) px-3.5 py-1.5 rounded-xl text-xs font-serif-dynamic backdrop-blur-xs">
                      ⭐ {vendor.rating}
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="text-xl font-serif-dynamic font-bold text-(--color-primary)">{vendor.name}</h3>
                        <a 
                          href={getMapsUrl(vendor.location, vendor.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-(--color-secondary) hover:text-(--color-primary) bg-(--color-surface) hover:bg-(--color-surface)/70 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1 shadow-xs shrink-0"
                          title="Abrir ubicación en Google Maps"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Mapa</span>
                        </a>
                      </div>
                      <p className="text-xs text-(--color-secondary) mt-1 truncate" title={vendor.location}>
                        {vendor.location.startsWith('http') ? 'Ver pin en Google Maps' : (vendor.location || 'Ubicación no especificada')}
                      </p>
                    </div>

                    <div>
                      <select 
                        value={vendor.status}
                        onChange={(e) => {
                          const updated = vendors.map(v => v.id === vendor.id ? { ...v, status: e.target.value } : v);
                          setVendors(updated);
                        }}
                        className={`w-full p-3 rounded-xl border text-xs font-semibold outline-none cursor-pointer transition ${getStatusBadgeStyle(vendor.status)}`}
                      >
                        {VENDOR_STATUS_OPTIONS.map(s => (
                          <option key={s} value={s} className="bg-white text-stone-800">{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-(--color-surface) text-xs">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-(--color-secondary) font-semibold mb-1">Compatibilidad</span>
                        <div className="flex gap-1 cursor-pointer text-rose-600 text-lg">
                          {[1, 2, 3, 4, 5].map((starIndex) => (
                            <span 
                              key={starIndex}
                              onClick={(e) => handleUpdateFit(vendor.id, starIndex, e)}
                              title={`Calificar con ${starIndex} corazones`}
                              className="hover:scale-125 transition-transform"
                            >
                              {starIndex <= vendor.overallFit ? '♥' : '♡'}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] uppercase tracking-wider text-(--color-secondary) font-semibold mb-1">Precio Estimado</span>
                        <span className="font-serif-dynamic font-bold text-(--color-primary) text-base">S/ {vendor.price.toLocaleString()}</span>
                      </div>
                    </div>

                    {vendor.note && (
                      <div className="bg-(--color-surface)/50 p-3 rounded-2xl border border-(--color-surface) text-xs text-(--color-secondary) italic">
                        "{vendor.note}"
                      </div>
                    )}

                    <div className="pt-3 border-t border-(--color-surface) flex items-center justify-between text-xs text-(--color-secondary)">
                      <span>📞 Teléfono:</span>
                      <strong className="text-(--color-primary) font-medium">{vendor.phone || 'No registrado'}</strong>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. MODAL PARA AÑADIR / EDITAR PROVEEDOR */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="p-6 bg-(--color-surface)/60 border-b border-(--color-surface) flex justify-between items-center">
              <h3 className="ui-title-lg">
                {currentVendor.id ? 'Editar Proveedor' : 'Añadir Nuevo Proveedor'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-xl font-bold text-(--color-secondary) hover:text-(--color-primary) cursor-pointer">✕</button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              
              <div>
                <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">Nombre del Proveedor / Empresa</label>
                <input 
                  type="text"
                  placeholder="Ej. Hacienda San José..."
                  value={currentVendor.name || ''}
                  onChange={(e) => setCurrentVendor({ ...currentVendor, name: e.target.value })}
                  className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">Categoría</label>
                  <select 
                    value={currentVendor.categoryId || selectedCategoryId || categories[0]?.id}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, categoryId: e.target.value })}
                    className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) outline-none cursor-pointer"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">Ubicación o URL de Google Maps</label>
                  <input 
                    type="text"
                    placeholder="Pega el enlace de Google Maps..."
                    value={currentVendor.location || ''}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, location: e.target.value })}
                    className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">Precio Estimado (S/)</label>
                  <input 
                    type="number"
                    placeholder="0.00"
                    value={currentVendor.price || ''}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, price: parseFloat(e.target.value) || 0 })}
                    className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm font-serif-dynamic text-(--color-primary) outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">Compatibilidad</label>
                  <select 
                    value={currentVendor.overallFit || 4}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, overallFit: parseInt(e.target.value) || 4 })}
                    className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) outline-none cursor-pointer"
                  >
                    <option value={5}>❤❤❤❤❤ (Perfecto)</option>
                    <option value={4}>❤❤❤❤ (Muy bueno)</option>
                    <option value={3}>❤❤❤ (Regular)</option>
                    <option value={2}>❤❤ (Poco adecuado)</option>
                    <option value={1}>♥ (No recomendado)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">Teléfono de Contacto</label>
                <input 
                  type="text"
                  placeholder="+51 987 654 321"
                  value={currentVendor.phone || ''}
                  onChange={(e) => setCurrentVendor({ ...currentVendor, phone: e.target.value })}
                  className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">URL de la Imagen</label>
                <input 
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={currentVendor.image || ''}
                  onChange={(e) => setCurrentVendor({ ...currentVendor, image: e.target.value })}
                  className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider font-bold text-(--color-secondary) block mb-1">Nota personal o impresión</label>
                <textarea 
                  rows={2}
                  placeholder="Ej. Incluye toldo arquitectónico y mesas redondas..."
                  value={currentVendor.note || ''}
                  onChange={(e) => setCurrentVendor({ ...currentVendor, note: e.target.value })}
                  className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) outline-none resize-none"
                />
              </div>

            </div>

            <div className="p-6 bg-(--color-surface)/60 border-t border-(--color-surface) flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-3 rounded-xl text-xs font-semibold text-(--color-secondary) hover:bg-(--color-surface) transition cursor-pointer">
                Cancelar
              </button>
              <button onClick={handleSaveVendor} className="px-6 py-3 rounded-xl text-xs font-semibold bg-(--color-primary) text-(--color-on-primary) hover:bg-(--color-secondary) transition shadow-md cursor-pointer">
                {currentVendor.id ? 'Actualizar Proveedor' : 'Guardar Proveedor'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}