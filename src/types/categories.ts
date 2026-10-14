// src/types/categories.ts

export const WEDDING_CATEGORIES = [
  { id: 'hospedaje', label: 'Hospedaje' },
  { id: 'presupuesto', label: 'Presupuesto' },
  { id: 'vestimenta', label: 'Vestimenta y Atuendo' },
  { id: 'compromiso', label: 'Compromiso & Anillos' },
  { id: 'invitados', label: 'Invitados' },
  { id: 'invitaciones', label: 'Invitaciones y Papelería' },
  { id: 'joyeria', label: 'Joyería' },
  { id: 'legal', label: 'Trámites Legales' },
  { id: 'planificacion', label: 'Planificación' },
  { id: 'ensayo', label: 'Ensayo' },
  { id: 'proveedores', label: 'Proveedores y Servicios' },
  { id: 'otros', label: 'Otros' }
] as const;

// Extraemos un tipo útil para TypeScript si lo necesitas luego
export type WeddingCategoryLabel = typeof WEDDING_CATEGORIES[number]['label'];