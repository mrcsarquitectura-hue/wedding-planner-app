export type ExpenseCategory = 
  | 'Ceremonia y Legal' 
  | 'Vestimenta' 
  | 'DIY (Manualidad)' 
  | 'Música y Permisos' 
  | 'Servicio Adicional' 
  | 'Local y Banquete';

export type PaymentStatus = 'Pendiente' | 'Pagado Parcial' | 'Pagado Total';

export type DiyProgress = 'Idea' | 'Comprado' | 'En proceso' | 'Terminado';

export interface BudgetItem {
  id: string;
  category: ExpenseCategory;
  itemName: string;
  vendorName: string;
  cost: number;
  paidAmount: number;
  dueDate: string;
  status: PaymentStatus;
  diyDetails?: {
    materials: string[];
    hoursSpent: number;
    progress: DiyProgress;
  };
}

export interface Guest {
  id: string;
  fullName: string;
  groupType: 'Familia' | 'Amigos' | 'Trabajo';
  rsvpStatus: 'Pendiente' | 'Confirmado' | 'Cancelado';
  passesCount: number;
  tableAssigned?: string;
  dietaryRestrictions?: string;
}