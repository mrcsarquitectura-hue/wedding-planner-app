import { supabase } from '../supabaseClient';
import type { Task } from '../App';
import type { Vendor } from '../views/VendorsView';
import type { Guest } from '../views/GuestsView';
import type { CategoryBudget } from '../views/BudgetView';
import type { WeddingSettings } from '../views/SettingsView';
import type { Table } from '../views/SeatingChartView';
import type { CustomGroup, VendorCategory } from '../types/weddingConstants';

// --- CONFIGURACIÓN ---
export async function fetchSettings(): Promise<WeddingSettings | null> {
  const { data, error } = await supabase.from('wedding_settings').select('*').limit(1).single();
  if (error || !data) return null;
  return {
    brideName: data.bride_name || '',
    groomName: data.groom_name || '',
    weddingDate: data.wedding_date || '',
    weddingCity: data.wedding_city || '',
    weddingMotto: data.wedding_motto || '',
    currency: data.currency || 'S/',
    theme: data.theme || 'deep-purple',
    fontStyle: data.font_style || 'sans-modern',
    heroImageUrl: '/pareja.jpg'
  };
}

export async function saveSettings(settings: WeddingSettings) {
  const { data: existing } = await supabase.from('wedding_settings').select('id').limit(1).single();
  const payload = {
    bride_name: settings.brideName,
    groom_name: settings.groomName,
    wedding_date: settings.weddingDate,
    wedding_city: settings.weddingCity,
    wedding_motto: settings.weddingMotto,
    currency: settings.currency,
    theme: settings.theme,
    font_style: settings.fontStyle
  };

  if (existing?.id) {
    await supabase.from('wedding_settings').update(payload).eq('id', existing.id);
  } else {
    await supabase.from('wedding_settings').insert([payload]);
  }
}

// --- PROVEEDORES ---
export async function fetchVendors(): Promise<Vendor[]> {
  const { data, error } = await supabase.from('vendors').select('*');
  if (error) {
    console.error('Error al obtener proveedores de Supabase:', error);
    return [];
  }
  if (!data) return [];
  
  return data.map(v => ({
    id: String(v.id),
    name: v.name || '',
    categoryId: v.category_id || 'venue',
    location: v.location || '',
    district: v.district || '',
    status: v.status || 'Evaluando',
    overallFit: v.overall_fit ?? 4,
    rating: v.rating ?? 5,
    price: Number(v.price) || 0,
    note: v.note || '',
    phone: v.phone || '',
    instagram: v.instagram || '',
    facebook: v.facebook || '',
    image: v.image || ''
  }));
}

export async function saveVendors(vendors: Vendor[]) {
  const payload = vendors.map(v => ({
    id: String(v.id),
    name: v.name,
    category_id: v.categoryId,
    location: v.location || '',
    district: v.district || '',
    status: v.status || 'Evaluando',
    overall_fit: v.overallFit ?? 4,
    rating: v.rating ?? 5,
    price: Number(v.price) || 0,
    note: v.note || '',
    phone: v.phone || '',
    instagram: v.instagram || '',
    facebook: v.facebook || '',
    image: v.image || ''
  }));

  if (payload.length > 0) {
    const { error } = await supabase.from('vendors').upsert(payload);
    if (error) {
      console.error('Error al guardar proveedores en Supabase:', error);
    }
  }

  // Sincronización de borrados para proveedores
  const currentIds = vendors.map(v => String(v.id));
  if (currentIds.length > 0) {
    await supabase.from('vendors').delete().not('id', 'in', `(${currentIds.join(',')})`);
  } else {
    await supabase.from('vendors').delete().neq('id', '0');
  }
}

// --- INVITADOS ---
export async function fetchGuests(): Promise<Guest[]> {
  const { data, error } = await supabase.from('guests').select('*');
  if (error || !data) return [];
  return data.map(g => ({
    id: String(g.id),
    firstName: g.first_name,
    lastName: g.last_name || '',
    groupId: g.group_id,
    ageType: g.age_type || 'Adulto',
    weddingStatus: g.wedding_status || 'Pendiente',
    tableAssignment: g.table_assignment || 'Sin asignar',
    phone: g.phone || '',
    note: g.note || '',
    mainGuestId: g.main_guest_id ? String(g.main_guest_id) : undefined,
    mainGuestName: g.main_guest_name || undefined
  }));
}

export async function saveGuests(guests: Guest[]) {
  const payload = guests.map(g => ({
    id: String(g.id),
    first_name: g.firstName,
    last_name: g.lastName,
    group_id: g.groupId,
    age_type: g.ageType,
    wedding_status: g.weddingStatus,
    table_assignment: g.tableAssignment,
    phone: g.phone,
    note: g.note,
    main_guest_id: g.mainGuestId || null,
    main_guest_name: g.mainGuestName || null
  }));

  if (payload.length > 0) {
    await supabase.from('guests').upsert(payload);
  }

  // Sincronización limpia para eliminar invitados borrados en Supabase
  const currentIds = guests.map(g => String(g.id));
  if (currentIds.length > 0) {
    await supabase.from('guests').delete().not('id', 'in', `(${currentIds.join(',')})`);
  } else {
    await supabase.from('guests').delete().neq('id', '0');
  }
}

// --- TAREAS ---
export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase.from('tasks').select('*');
  if (error || !data) return [];
  return data.map(t => ({
    id: String(t.id),
    title: t.title,
    description: t.description || '',
    note: t.note || '',
    category: t.category || '',
    dueDate: t.due_date || '',
    status: t.status || 'to-do',
    expense: t.expense || undefined
  }));
}

export async function saveTasks(tasks: Task[]) {
  const payload = tasks.map(t => ({
    id: String(t.id),
    title: t.title,
    description: t.description,
    note: t.note,
    category: t.category,
    due_date: t.dueDate,
    status: t.status,
    expense: t.expense || null
  }));

  if (payload.length > 0) {
    await supabase.from('tasks').upsert(payload);
  }

  // Sincronización limpia para eliminar tareas borradas en Supabase
  const currentIds = tasks.map(t => String(t.id));
  if (currentIds.length > 0) {
    await supabase.from('tasks').delete().not('id', 'in', `(${currentIds.join(',')})`);
  } else {
    await supabase.from('tasks').delete().neq('id', '0');
  }
}

// --- PRESUPUESTO Y CATEGORÍAS ---
export async function fetchBudgetData(): Promise<CategoryBudget[]> {
  const { data, error } = await supabase.from('budget_categories').select('*');
  if (error || !data) return [];
  return data.map(b => ({
    categoryId: b.category_id,
    expenses: b.expenses || []
  }));
}

export async function saveBudgetData(budgetData: CategoryBudget[]) {
  if (!budgetData || budgetData.length === 0) return;
  const payload = budgetData.map(b => ({
    category_id: b.categoryId,
    expenses: b.expenses
  }));
  await supabase.from('budget_categories').upsert(payload, { onConflict: 'category_id' });
}

// --- CATEGORÍAS PERSONALIZADAS ---
export async function fetchCustomCategories(defaultCategories: VendorCategory[]): Promise<VendorCategory[]> {
  const { data, error } = await supabase.from('wedding_preferences').select('custom_categories').limit(1).single();
  if (error || !data || !data.custom_categories) return defaultCategories;
  return data.custom_categories;
}

export async function saveCustomCategories(categories: VendorCategory[]) {
  const { data: existing } = await supabase.from('wedding_preferences').select('id').limit(1).single();
  const payload = { custom_categories: categories };

  if (existing?.id) {
    await supabase.from('wedding_preferences').update(payload).eq('id', existing.id);
  } else {
    await supabase.from('wedding_preferences').insert([payload]);
  }
}

// --- CATEGORÍAS EXCLUIDAS ---
export async function fetchExcludedCategoryIds(): Promise<string[]> {
  const { data, error } = await supabase.from('wedding_preferences').select('excluded_category_ids').limit(1).single();
  if (error || !data) return [];
  return data.excluded_category_ids || [];
}

export async function saveExcludedCategoryIds(excludedCategoryIds: string[]) {
  const { data: existing } = await supabase.from('wedding_preferences').select('id').limit(1).single();
  if (existing?.id) {
    await supabase.from('wedding_preferences').update({ excluded_category_ids: excludedCategoryIds }).eq('id', existing.id);
  } else {
    await supabase.from('wedding_preferences').insert([{ excluded_category_ids: excludedCategoryIds }]);
  }
}

// --- GRUPOS PERSONALIZADOS (CORREGIDO) ---
export async function fetchCustomGroups(): Promise<CustomGroup[]> {
  const { data, error } = await supabase.from('custom_groups').select('*');
  if (error || !data) return [];
  return data.map(g => ({ id: String(g.id), label: g.label }));
}

export async function saveCustomGroups(customGroups: CustomGroup[]) {
  const payload = customGroups.map(g => ({
    id: String(g.id),
    label: g.label
  }));

  if (payload.length > 0) {
    const { error } = await supabase.from('custom_groups').upsert(payload);
    if (error) {
      console.error('Error al guardar grupos personalizados en Supabase:', error);
    }
  }

  // Sincronización limpia para eliminar grupos borrados en Supabase
  const currentIds = customGroups.map(g => String(g.id));
  if (currentIds.length > 0) {
    await supabase.from('custom_groups').delete().not('id', 'in', `(${currentIds.join(',')})`);
  } else {
    await supabase.from('custom_groups').delete().neq('id', '0');
  }
}

// --- MESAS Y SALÓN ---
export async function fetchTables(): Promise<Table[]> {
  const { data, error } = await supabase.from('tables').select('*');
  if (error || !data) return [];
  return data.map(t => ({
    id: String(t.id),
    name: t.name,
    type: t.type,
    capacity: t.capacity,
    width: t.width || 140,
    height: t.height || 140,
    isVertical: t.is_vertical || false,
    x: Number(t.x) || 0,
    y: Number(t.y) || 0,
    assignedGuestIds: t.assigned_guest_ids || []
  }));
}

export async function saveTables(tables: Table[]) {
  const payload = tables.map(t => ({
    id: String(t.id),
    name: t.name,
    type: t.type,
    capacity: t.capacity,
    width: t.width,
    height: t.height,
    is_vertical: t.isVertical || false,
    x: t.x,
    y: t.y,
    assigned_guest_ids: t.assignedGuestIds
  }));

  if (payload.length > 0) {
    await supabase.from('tables').upsert(payload);
  }

  const currentIds = tables.map(t => String(t.id));
  if (currentIds.length > 0) {
    await supabase.from('tables').delete().not('id', 'in', `(${currentIds.join(',')})`);
  } else {
    await supabase.from('tables').delete().neq('id', '0');
  }
}