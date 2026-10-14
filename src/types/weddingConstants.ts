export interface VendorCategory {
  id: string;
  label: string;
  icon?: string;
  isSystem?: boolean; // Define si es una categoría principal no editable/eliminable
}

export const VENDOR_CATEGORIES: VendorCategory[] = [
  // --- CATEGORÍAS PRINCIPALES (Protegidas del sistema) ---
  { id: 'venue', label: 'Local', isSystem: true },
  { id: 'catering', label: 'Catering y Banquete', isSystem: true },
  { id: 'photo-video', label: 'Fotografía y Video', isSystem: true },
  { id: 'attire', label: 'Vestido y Traje', isSystem: true },
  { id: 'makeup', label: 'Maquillaje y Peinado', isSystem: true },
  { id: 'jewelry', label: 'Joyería y Anillos', isSystem: true },
  { id: 'music', label: 'Música y Entretenimiento', isSystem: true },

  // --- CATEGORÍAS SECUNDARIAS (Modificables / Eliminables) ---
  { id: 'invitations', label: 'Invitaciones y Papelería', isSystem: false },
  { id: 'flowers', label: 'Flores y Decoración', isSystem: false },
  { id: 'lighting', label: 'Iluminación y Ambiente', isSystem: false },
  { id: 'planning', label: 'Wedding Planner', isSystem: false },
  { id: 'cake', label: 'Torta de Bodas', isSystem: false },
  { id: 'officiant', label: 'Oficiante y Trámites Legales', isSystem: false },
  { id: 'transportation', label: 'Transporte', isSystem: false },
  { id: 'hospedaje', label: 'Hospedaje', isSystem: false },
  { id: 'luna-miel', label: 'Luna de Miel', isSystem: false },
  { id: 'otros', label: 'Otros Gastos', isSystem: false }
];

// WEDDING_CATEGORIES utiliza exactamente la misma lista maestra para las tareas
export const WEDDING_CATEGORIES = VENDOR_CATEGORIES;

export const VENDOR_STATUSES = [
  { id: 'evaluating', label: 'Evaluando' },
  { id: 'contacted', label: 'Contactado' },
  { id: 'booked', label: 'Contratado' },
  { id: 'rejected', label: 'Descartado' }
] as const;

export interface CustomGroup {
  id: string;
  label: string;
}

export const getGuestGroups = (
  groomName = 'Novio', 
  brideName = 'Novia', 
  userGroups: CustomGroup[] = []
) => [
  { id: 'novios', label: 'Novios', isSystem: true },
  { id: 'fam-novio', label: `Familia ${groomName || 'Novio'}`, isSystem: true },
  { id: 'fam-novia', label: `Familia ${brideName || 'Novia'}`, isSystem: true },
  { id: 'amigos-novio', label: `Amigos de ${groomName || 'Novio'}`, isSystem: true },
  { id: 'amigos-novia', label: `Amigos de ${brideName || 'Novia'}`, isSystem: true },
  { id: 'amigos-comunes', label: 'Amigos en Común', isSystem: true },
  { id: 'trabajo', label: 'Trabajo / Colegas', isSystem: true },
  ...userGroups.map(g => ({ ...g, isSystem: false })), // Grupos personalizados del usuario
  { id: 'sin-categoria', label: 'Sin Categoría', isSystem: true }
];