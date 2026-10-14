import React from 'react';

export interface WeddingSettings {
  brideName: string;
  groomName: string;
  weddingDate: string; // 'YYYY-MM-DD'
  weddingCity: string;
  weddingMotto: string;
  currency: 'S/' | '$' | '€';
  theme: 'forest-gold' | 'deep-purple' | 'botanic-sage' | 'minimal-silver';
  fontStyle: 'serif-classic' | 'serif-contemporary' | 'sans-modern';
  heroImageUrl: string;
}

interface SettingsViewProps {
  settings: WeddingSettings;
  setSettings: React.Dispatch<React.SetStateAction<WeddingSettings>>;
}

export default function SettingsView({ settings, setSettings }: SettingsViewProps) {

  const handleChange = (field: keyof WeddingSettings, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-200 max-w-4xl mx-auto">
      
      {/* ENCABEZADO DE LA SECCIÓN */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-(--color-surface) shadow-xs">
        <h1 className="ui-title-xl mb-1">Configuración de la Boda</h1>
        <p className="text-xs text-(--color-secondary)">
          Personaliza la identidad visual global, paletas de colores de alto contraste y tipografías optimizadas para lectura.
        </p>
      </div>

      {/* FORMULARIO DE CONFIGURACIÓN */}
      <div className="space-y-6">

        {/* 1. DATOS PRINCIPALES */}
        <div className="bg-white p-8 rounded-3xl border border-(--color-surface) shadow-xs space-y-6">
          <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary) border-b border-(--color-surface) pb-3">
            1. Información de los Novios y Ubicación
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Nombre de la Novia</label>
              <input 
                type="text"
                value={settings.brideName}
                onChange={(e) => handleChange('brideName', e.target.value)}
                placeholder="Ej. Nombre Novia"
                className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none focus:border-(--color-primary) transition"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Nombre del Novio</label>
              <input 
                type="text"
                value={settings.groomName}
                onChange={(e) => handleChange('groomName', e.target.value)}
                placeholder="Ej. Nombre Novio"
                className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none focus:border-(--color-primary) transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Fecha de la Boda</label>
              <input 
                type="date"
                value={settings.weddingDate}
                onChange={(e) => handleChange('weddingDate', e.target.value)}
                className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none focus:border-(--color-primary) transition cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Ciudad</label>
              <input 
                type="text"
                value={settings.weddingCity}
                onChange={(e) => handleChange('weddingCity', e.target.value)}
                placeholder="Ej. Ciudad"
                className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none focus:border-(--color-primary) transition"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Moneda</label>
              <select
                value={settings.currency}
                onChange={(e) => handleChange('currency', e.target.value as any)}
                className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-semibold outline-none focus:border-(--color-primary) transition cursor-pointer"
              >
                <option value="S/">Soles (S/)</option>
                <option value="$">Dólares ($)</option>
                <option value="€">Euros (€)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1.5">Lema o Frase de la Boda</label>
            <input 
              type="text"
              value={settings.weddingMotto}
              onChange={(e) => handleChange('weddingMotto', e.target.value)}
              placeholder="Ej. Nuestra historia de amor..."
              className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none focus:border-(--color-primary) transition"
            />
          </div>
        </div>

        {/* 2. IDENTIDAD VISUAL */}
        <div className="bg-white p-8 rounded-3xl border border-(--color-surface) shadow-xs space-y-6">
          <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary) border-b border-(--color-surface) pb-3">
            2. Identidad Visual y Paletas Globales
          </h3>

          {/* Selección de Paletas de Color */}
          <div>
            <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-3">Paleta de Colores de la App</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { 
                  id: 'forest-gold', 
                  name: 'Verde Bosque & Oro', 
                  desc: 'Clásico & Elegante', 
                  bg: 'bg-[#0c231e]', 
                  accent: 'bg-[#d4af37]' 
                },
                { 
                  id: 'deep-purple', 
                  name: 'Deep Purple Modern', 
                  desc: 'Estilo app de lujo', 
                  bg: 'bg-[#5624DB]', 
                  accent: 'bg-[#EAE4FB]' 
                },
                { 
                  id: 'botanic-sage', 
                  name: 'Salvia Botánico', 
                  desc: 'Alto contraste y calma', 
                  bg: 'bg-[#4A6B52]', 
                  accent: 'bg-[#8EB094]' 
                },
                { 
                  id: 'minimal-silver', 
                  name: 'Blanco & Platino', 
                  desc: 'Minimalista neutro', 
                  bg: 'bg-stone-800', 
                  accent: 'bg-stone-400' 
                },
              ].map(t => (
                <div 
                  key={t.id}
                  onClick={() => handleChange('theme', t.id)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col items-center gap-2.5 text-center ${
                    settings.theme === t.id ? 'border-(--color-primary) bg-(--color-surface)/60 shadow-xs' : 'border-(--color-surface) hover:border-(--color-primary)/50'
                  }`}
                >
                  <div className="flex gap-1.5">
                    <span className={`w-6 h-6 rounded-full ${t.bg} shadow-xs`}></span>
                    <span className={`w-6 h-6 rounded-full ${t.accent} shadow-xs border border-stone-300`}></span>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-(--color-primary) block">{t.name}</span>
                    <span className="text-[10px] text-(--color-secondary) block mt-0.5">{t.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selección de Tipografía */}
          <div>
            <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-3">Estilo Tipográfico Global</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'serif-classic', name: 'Serif Clásica', desc: 'Tradicional y elegante' },
                { id: 'serif-contemporary', name: 'Serif Contemporánea', desc: 'Lectura impecable y suave (Lora)' },
                { id: 'sans-modern', name: 'Sans-Serif Geométrica', desc: 'Limpia, moderna y amigable (DM Sans)' },
              ].map(f => (
                <div 
                  key={f.id}
                  onClick={() => handleChange('fontStyle', f.id)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition space-y-1 ${
                    settings.fontStyle === f.id ? 'border-(--color-primary) bg-(--color-surface)/60 shadow-xs' : 'border-(--color-surface) hover:border-(--color-primary)/50'
                  }`}
                >
                  <h4 className="font-bold text-xs text-(--color-primary)">
                    {f.name}
                  </h4>
                  <p className="text-[11px] text-(--color-secondary)">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}