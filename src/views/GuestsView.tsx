import React, { useState, useEffect } from 'react';
import { getGuestGroups, type CustomGroup } from '../types/weddingConstants';

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  groupId: string;            
  ageType: 'Adulto' | 'Niño' | 'Bebé';
  weddingStatus: 'Confirmado' | 'Pendiente' | 'Cancelado';
  tableAssignment: string;    
  phone: string;
  note: string;
  mainGuestId?: string;       
  mainGuestName?: string;     
}

interface GuestsViewProps {
  guests: Guest[];
  setGuests: React.Dispatch<React.SetStateAction<Guest[]>>;
  customUserGroups: CustomGroup[];
  setCustomUserGroups: React.Dispatch<React.SetStateAction<CustomGroup[]>>;
  groomName: string;
  brideName: string;
}

export default function GuestsView({ 
  guests, 
  setGuests, 
  customUserGroups,
  setCustomUserGroups,
  groomName,
  brideName 
}: GuestsViewProps) {

  const guestGroups = getGuestGroups(groomName, brideName, customUserGroups);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Confirmado' | 'Pendiente' | 'Cancelado'>('Todos');
  
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [selectedGuestIds, setSelectedGuestIds] = useState<string[]>([]);

  // Modales masivos
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [targetMoveGroupId, setTargetMoveGroupId] = useState<string>('');
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);

  // Menús flotantes
  const [activeGuestMenuId, setActiveGuestMenuId] = useState<string | null>(null);
  const [activeGroupMenu, setActiveGroupMenu] = useState<string | null>(null);

  // Drawer (Panel Lateral)
  const [drawerType, setDrawerType] = useState<'guest' | 'group' | null>(null);
  const [currentGuest, setCurrentGuest] = useState<Partial<Guest>>({});
  const [editingGroup, setEditingGroup] = useState<{ id?: string; label: string }>({ label: '' });
  const [, setIsAddingPlusOne] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (activeGuestMenuId && !target.closest('.guest-menu-container')) {
        setActiveGuestMenuId(null);
      }
      if (activeGroupMenu && !target.closest('.group-menu-container')) {
        setActiveGroupMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeGuestMenuId, activeGroupMenu]);

  const toggleGroupCollapse = (groupId: string) => {
    setCollapsedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const filteredGuests = guests.filter(g => {
    const groupObj = guestGroups.find(gg => gg.id === g.groupId);
    const groupName = groupObj ? groupObj.label : '';

    const matchesSearch = 
      `${g.firstName} ${g.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      groupName.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === 'Todos') return matchesSearch;
    return matchesSearch && g.weddingStatus === statusFilter;
  });

  const validGuests = guests.filter(g => g.groupId !== 'novios');
  const totalGuests = validGuests.length;
  const confirmedGuests = validGuests.filter(g => g.weddingStatus === 'Confirmado').length;
  const pendingGuests = validGuests.filter(g => g.weddingStatus === 'Pendiente').length;
  const cancelledGuests = validGuests.filter(g => g.weddingStatus === 'Cancelado').length;

  // --- MANEJO DE INVITADOS ---
  const handleOpenNewGuest = () => {
    setIsAddingPlusOne(false);
    setCurrentGuest({
      firstName: '',
      lastName: '',
      groupId: guestGroups[1]?.id || 'fam-novio',
      ageType: 'Adulto',
      weddingStatus: 'Pendiente',
      tableAssignment: 'Sin asignar',
      phone: '',
      note: ''
    });
    setDrawerType('guest');
  };

  const handleOpenAddPlusOne = (mainGuest: Guest) => {
    setIsAddingPlusOne(true);
    setActiveGuestMenuId(null);
    setCurrentGuest({
      firstName: '',
      lastName: '',
      groupId: mainGuest.groupId,
      ageType: 'Adulto',
      weddingStatus: mainGuest.weddingStatus,
      tableAssignment: mainGuest.tableAssignment,
      phone: mainGuest.phone,
      note: `Acompañante de ${mainGuest.firstName} ${mainGuest.lastName}`,
      mainGuestId: mainGuest.id,
      mainGuestName: `${mainGuest.firstName} ${mainGuest.lastName}`
    });
    setDrawerType('guest');
  };

  const handleEditGuest = (guest: Guest) => {
    setIsAddingPlusOne(false);
    setCurrentGuest({ ...guest });
    setActiveGuestMenuId(null);
    setDrawerType('guest');
  };

  const handleDeleteGuest = (id: string) => {
    setGuests(guests.filter(g => g.id !== id && g.mainGuestId !== id));
    setSelectedGuestIds(prev => prev.filter(gId => gId !== id));
    setActiveGuestMenuId(null);
  };

  const handleSaveGuest = () => {
    if (!currentGuest.firstName) return;

    const guestToSave: Guest = {
      ...(currentGuest as Guest),
      id: currentGuest.id || Date.now().toString(),
      tableAssignment: currentGuest.tableAssignment || 'Sin asignar'
    };

    if (currentGuest.id) {
      setGuests(guests.map(g => g.id === currentGuest.id ? guestToSave : g));
    } else {
      setGuests([guestToSave, ...guests]);
    }
    setDrawerType(null);
  };

  // --- MANEJO DE GRUPOS PERSONALIZADOS ---
  const handleOpenNewGroup = () => {
    setEditingGroup({ label: '' });
    setDrawerType('group');
  };

  const handleEditGroup = (group: { id: string; label: string }) => {
    setEditingGroup({ id: group.id, label: group.label });
    setActiveGroupMenu(null);
    setDrawerType('group');
  };

  const handleDeleteGroup = (groupId: string) => {
    // Eliminar el grupo personalizado
    setCustomUserGroups(prev => prev.filter(g => g.id !== groupId));
    // Mover invitados de ese grupo a 'sin-categoria'
    setGuests(prev => prev.map(g => g.groupId === groupId ? { ...g, groupId: 'sin-categoria' } : g));
    setActiveGroupMenu(null);
  };

  const handleSaveGroup = () => {
    if (!editingGroup.label.trim()) return;

    if (editingGroup.id) {
      // Renombrar grupo personalizado existente
      setCustomUserGroups(customUserGroups.map(g => 
        g.id === editingGroup.id ? { ...g, label: editingGroup.label.trim() } : g
      ));
    } else {
      // Crear nuevo grupo personalizado
      const newGroup: CustomGroup = {
        id: `custom-${Date.now()}`,
        label: editingGroup.label.trim()
      };
      setCustomUserGroups([...customUserGroups, newGroup]);
    }
    setDrawerType(null);
  };

  // --- SELECCIÓN MÚLTIPLE Y ACCIONES MASIVAS ---
  const handleSelectGuest = (id: string) => {
    setSelectedGuestIds(prev => 
      prev.includes(id) ? prev.filter(gId => gId !== id) : [...prev, id]
    );
  };

  const handleSelectAllGroup = (groupGuests: Guest[]) => {
    const groupIds = groupGuests.map(g => g.id);
    const allSelected = groupIds.every(id => selectedGuestIds.includes(id));

    if (allSelected) {
      setSelectedGuestIds(prev => prev.filter(id => !groupIds.includes(id)));
    } else {
      setSelectedGuestIds(prev => Array.from(new Set([...prev, ...groupIds])));
    }
  };

  const handleConfirmMoveGuests = () => {
    if (!targetMoveGroupId) return;
    setGuests(guests.map(g => selectedGuestIds.includes(g.id) ? { ...g, groupId: targetMoveGroupId } : g));
    setSelectedGuestIds([]);
    setIsMoveModalOpen(false);
  };

  const handleConfirmBulkDelete = () => {
    setGuests(guests.filter(g => !selectedGuestIds.includes(g.id) && !selectedGuestIds.includes(g.mainGuestId || '')));
    setSelectedGuestIds([]);
    setIsBulkDeleteModalOpen(false);
  };

  const getOrderedGroupGuests = (groupId: string) => {
    const rawGroupGuests = filteredGuests.filter(g => g.groupId === groupId);
    const mainGuests = rawGroupGuests.filter(g => !g.mainGuestId);
    const result: Guest[] = [];

    mainGuests.forEach(main => {
      result.push(main);
      const plusOnes = rawGroupGuests.filter(g => g.mainGuestId === main.id);
      result.push(...plusOnes);
    });

    const processedIds = new Set(result.map(r => r.id));
    const orphans = rawGroupGuests.filter(g => !processedIds.has(g.id));
    result.push(...orphans);

    return result;
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      
      {/* 1. ENCABEZADO PRINCIPAL */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-(--color-surface) shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="ui-title-xl">Lista de invitados</h1>
            <p className="text-xs text-(--color-secondary) mt-1">
              Total: <strong className="text-(--color-primary)">{totalGuests}</strong> | 
              Confirmados: <strong className="text-emerald-800 font-semibold">{confirmedGuests}</strong> | 
              Pendientes: <strong className="text-amber-800 font-semibold">{pendingGuests}</strong> | 
              Cancelados: <strong className="text-rose-700 font-semibold">{cancelledGuests}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            <button 
              onClick={handleOpenNewGuest}
              className="px-4 py-2.5 bg-(--color-primary) text-white text-xs font-semibold rounded-2xl hover:bg-(--color-secondary) transition shadow-xs cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Invitado</span>
            </button>

            <button 
              onClick={handleOpenNewGroup}
              className="px-4 py-2.5 bg-(--color-primary) text-white text-xs font-semibold rounded-2xl hover:bg-(--color-secondary) transition shadow-xs cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Grupo</span>
            </button>

            <div className="relative w-full sm:w-56 md:w-64">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-(--color-secondary)">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input 
                type="text"
                placeholder="Buscar invitado..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-(--color-surface)/40 rounded-2xl border border-(--color-surface) text-xs text-(--color-primary) font-medium outline-none focus:border-(--color-primary) transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* BARRA DE FILTRADO Y ACCIONES MASIVAS */}
      <div className="sticky top-16 md:top-20 z-25 bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl border border-(--color-surface) shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="text-xs uppercase font-bold text-(--color-secondary) mr-2 shrink-0">Filtrar por:</span>
          {(['Todos', 'Confirmado', 'Pendiente', 'Cancelado'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-(--color-primary) text-(--color-on-primary) shadow-xs'
                  : 'bg-(--color-surface)/40 text-(--color-secondary) border border-(--color-surface) hover:bg-(--color-surface)'
              }`}
            >
              {status === 'Confirmado' && <span className="w-2 h-2 rounded-full bg-emerald-500"></span>}
              {status === 'Pendiente' && <span className="w-2 h-2 rounded-full bg-amber-500"></span>}
              {status === 'Cancelado' && <span className="w-2 h-2 rounded-full bg-rose-500"></span>}
              {status}
            </button>
          ))}
        </div>

        {selectedGuestIds.length > 0 && (
          <div className="flex items-center gap-2 shrink-0 animate-in fade-in duration-200 bg-(--color-surface)/50 px-3 py-1.5 rounded-xl border border-(--color-surface) shadow-xs">
            <span className="text-xs font-semibold text-(--color-primary) mr-1">
              {selectedGuestIds.length} seleccionado(s):
            </span>
            <button 
              onClick={() => setIsMoveModalOpen(true)}
              className="px-2.5 py-1 bg-white hover:bg-(--color-surface) text-xs text-(--color-primary) font-medium rounded-lg transition cursor-pointer flex items-center gap-1.5 border border-(--color-surface)"
            >
              <span>Mover a Grupo</span>
            </button>
            <button 
              onClick={() => setIsBulkDeleteModalOpen(true)}
              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-xs text-rose-700 font-medium rounded-lg transition cursor-pointer flex items-center gap-1.5 border border-rose-200"
            >
              <span>Eliminar</span>
            </button>
            <button 
              onClick={() => setSelectedGuestIds([])}
              className="text-stone-400 hover:text-(--color-primary) text-xs font-bold pl-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* 2. LISTADO POR GRUPOS */}
      <div className="space-y-6">
        {guestGroups.map(group => {
          const groupGuests = getOrderedGroupGuests(group.id);
          if (groupGuests.length === 0 && searchQuery) return null;

          const isCollapsed = !!collapsedGroups[group.id];
          const isGroupAllSelected = groupGuests.length > 0 && groupGuests.every(g => selectedGuestIds.includes(g.id));

          return (
            <div key={group.id} className="bg-white rounded-3xl border border-(--color-surface) shadow-xs overflow-visible relative">
              
              {/* ENCABEZADO DEL GRUPO */}
              <div className="bg-(--color-surface)/60 px-6 py-4 border-b border-(--color-surface) flex justify-between items-center rounded-t-3xl">
                <div className="flex items-center gap-3">
                  {groupGuests.length > 0 && (
                    <input 
                      type="checkbox"
                      checked={isGroupAllSelected}
                      onChange={() => handleSelectAllGroup(groupGuests)}
                      className="w-4 h-4 rounded-md border-(--color-surface) text-(--color-primary) focus:ring-0 cursor-pointer"
                    />
                  )}

                  <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary)">
                    {group.label} 
                  </h3>
                  <span className="text-xs bg-white text-(--color-primary) px-2.5 py-0.5 rounded-full font-medium border border-(--color-surface)">
                    {groupGuests.length} personas
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* SOLO MOSTRAR MENÚ SI NO ES UN GRUPO DEL SISTEMA */}
                  {!group.isSystem && (
                    <div className="relative group-menu-container">
                      <button 
                        onClick={() => setActiveGroupMenu(activeGroupMenu === group.id ? null : group.id)}
                        className="text-xs font-semibold text-(--color-primary) hover:text-(--color-secondary) transition cursor-pointer py-1 px-2 rounded-lg hover:bg-white"
                      >
                        Editar
                      </button>

                      {activeGroupMenu === group.id && (
                        <div className="absolute right-0 top-8 w-36 bg-white rounded-2xl shadow-xl border border-(--color-surface) py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                          <button 
                            onClick={() => handleEditGroup(group)}
                            className="w-full text-left px-3.5 py-2 text-xs text-(--color-primary) hover:bg-(--color-surface) transition flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <span>Renombrar</span>
                          </button>
                          <button 
                            onClick={() => handleDeleteGroup(group.id)}
                            className="w-full text-left px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 transition flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <span>Eliminar</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <button 
                    onClick={() => toggleGroupCollapse(group.id)}
                    className="p-1 rounded-lg hover:bg-white text-(--color-secondary) cursor-pointer transition"
                  >
                    <svg className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? 'transform rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* LISTA DE INVITADOS */}
              {!isCollapsed && (
                <div className="divide-y divide-(--color-surface)/60">
                  {groupGuests.map(guest => {
                    const isCompanion = !!guest.mainGuestId;
                    const isSelected = selectedGuestIds.includes(guest.id);

                    return (
                      <div key={guest.id} className="px-6 py-4 flex items-center justify-between hover:bg-(--color-surface)/30 transition relative">
                        
                        <div className="flex items-center gap-3.5 w-[35%] pr-4">
                          <input 
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectGuest(guest.id)}
                            className="w-4 h-4 rounded-md border-(--color-surface) text-(--color-primary) focus:ring-0 cursor-pointer shrink-0"
                          />

                          <div className="w-10 h-10 rounded-full bg-(--color-surface) border border-(--color-accent)/40 flex items-center justify-center font-serif-dynamic font-bold text-sm text-(--color-primary) shrink-0 shadow-xs">
                            {guest.firstName[0]}{guest.lastName[0]}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-base text-(--color-primary) flex items-center truncate">
                              <span className="truncate">{guest.firstName} {guest.lastName}</span>
                              {isCompanion && (
                                <svg className="w-3.5 h-3.5 text-stone-400 inline-block ml-1.5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                </svg>
                              )}
                            </h4>
                            {guest.mainGuestName && (
                              <p className="text-[11px] text-(--color-secondary) bg-(--color-surface) px-2 py-0.5 rounded-md font-medium inline-block mt-0.5 truncate max-w-full">
                                Acompañante de: {guest.mainGuestName}
                              </p>
                            )}
                            <p className="text-xs text-(--color-secondary) capitalize mt-0.5">
                              {guest.ageType} • Mesa: {guest.tableAssignment}
                            </p>
                          </div>
                        </div>

                        <div className="w-[25%] px-2 relative flex items-center">
                          <span className={`w-2.5 h-2.5 rounded-full absolute left-5 pointer-events-none ${
                            guest.weddingStatus === 'Confirmado' ? 'bg-emerald-500' :
                            guest.weddingStatus === 'Pendiente' ? 'bg-amber-500' : 'bg-rose-500'
                          }`}></span>

                          <select 
                            value={guest.weddingStatus}
                            onChange={(e) => {
                              const updated = guests.map(g => g.id === guest.id ? { ...g, weddingStatus: e.target.value as any } : g);
                              setGuests(updated);
                            }}
                            className={`text-xs font-semibold pl-7 pr-4 py-2 rounded-xl border outline-none cursor-pointer w-full ${
                              guest.weddingStatus === 'Confirmado' 
                                ? 'bg-emerald-50/70 text-emerald-800 border-emerald-200' 
                                : guest.weddingStatus === 'Pendiente' 
                                ? 'bg-amber-50/70 text-amber-800 border-amber-200' 
                                : 'bg-rose-50/70 text-rose-800 border-rose-200'
                            }`}
                          >
                            <option value="Confirmado">Confirmado</option>
                            <option value="Pendiente">Pendiente</option>
                            <option value="Cancelado">Cancelado</option>
                          </select>
                        </div>

                        <div className="w-[25%] flex items-center gap-3 px-2">
                          <span className="text-xs text-(--color-secondary)">{guest.phone || 'Sin teléfono'}</span>
                          {guest.phone && (
                            <a 
                              href={`https://wa.me/${guest.phone.replace(/[^0-9]/g, '')}?text=Hola%20${guest.firstName},%20te%20escribimos%20para%20confirmar%20tu%20asistencia%20a%20nuestra%20boda.`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full bg-(--color-primary)/10 hover:bg-(--color-primary) text-(--color-primary) hover:text-(--color-on-primary) flex items-center justify-center transition shadow-xs shrink-0"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a.596.596 0 01-.787-.714l.808-2.693A8.134 8.134 0 013 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                              </svg>
                            </a>
                          )}
                        </div>

                        <div className="w-[15%] flex justify-end gap-2 items-center relative guest-menu-container">
                          {!guest.mainGuestId ? (
                            <button 
                              onClick={() => handleOpenAddPlusOne(guest)}
                              className="text-xs bg-(--color-surface) hover:bg-(--color-surface)/70 text-(--color-primary) px-2.5 py-1.5 rounded-lg font-medium transition cursor-pointer whitespace-nowrap border border-(--color-surface)"
                            >
                              + Acompañante
                            </button>
                          ) : (
                            <div className="invisible px-2.5 py-1.5 text-xs select-none">+ Acompañante</div>
                          )}

                          <button 
                            onClick={() => setActiveGuestMenuId(activeGuestMenuId === guest.id ? null : guest.id)}
                            className="w-8 h-8 rounded-full hover:bg-(--color-surface)/60 flex items-center justify-center text-stone-600 font-bold text-lg transition cursor-pointer shrink-0"
                          >
                            ⋯
                          </button>

                          {activeGuestMenuId === guest.id && (
                            <div className="absolute right-0 top-10 w-40 bg-white rounded-2xl shadow-2xl border border-(--color-surface) py-2 z-100 animate-in fade-in zoom-in-95 duration-150">
                              <button 
                                onClick={() => handleEditGuest(guest)}
                                className="w-full text-left px-4 py-2 text-xs text-(--color-primary) hover:bg-(--color-surface) transition flex items-center gap-2.5 cursor-pointer font-medium"
                              >
                                <span>Editar invitado</span>
                              </button>
                              <button 
                                onClick={() => handleDeleteGuest(guest.id)}
                                className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition flex items-center gap-2.5 cursor-pointer font-medium"
                              >
                                <span>Eliminar</span>
                              </button>
                            </div>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* 3. MODAL DE MOVER INVITADOS */}
      {isMoveModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-(--color-surface) max-w-md w-full p-6 space-y-5 animate-in zoom-in-95 duration-200">
            <h3 className="ui-title-lg">Mover invitados a grupo</h3>
            <p className="text-xs text-(--color-secondary)">
              Selecciona el grupo de destino para los <strong className="text-(--color-primary)">{selectedGuestIds.length}</strong> invitados seleccionados:
            </p>

            <select 
              value={targetMoveGroupId}
              onChange={(e) => setTargetMoveGroupId(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none"
            >
              <option value="">Selecciona un grupo...</option>
              {guestGroups.map(g => (
                <option key={g.id} value={g.id}>{g.label}</option>
              ))}
            </select>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setIsMoveModalOpen(false)} className="px-4 py-2 rounded-xl text-xs font-semibold text-(--color-secondary) hover:bg-(--color-surface) transition cursor-pointer">
                Cancelar
              </button>
              <button 
                onClick={handleConfirmMoveGuests}
                disabled={!targetMoveGroupId}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-(--color-primary) text-(--color-on-primary) disabled:opacity-50 hover:bg-(--color-secondary) transition cursor-pointer shadow-xs"
              >
                Mover
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. MODAL ELIMINAR MASIVO */}
      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-(--color-surface) max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="text-center space-y-1">
              <h3 className="ui-title-lg">Eliminar invitados</h3>
              <p className="text-xs text-(--color-secondary)">
                ¿Quieres eliminar permanentemente a estos <strong className="text-(--color-primary)">{selectedGuestIds.length}</strong> invitados de tu lista?
              </p>
            </div>

            <div className="flex justify-center gap-3 pt-3 border-t border-(--color-surface)">
              <button onClick={() => setIsBulkDeleteModalOpen(false)} className="px-5 py-2.5 rounded-xl text-xs font-semibold text-(--color-secondary) hover:bg-(--color-surface) transition cursor-pointer">
                Cancelar
              </button>
              <button onClick={handleConfirmBulkDelete} className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition cursor-pointer shadow-xs">
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. PANEL LATERAL (DRAWER) */}
      {drawerType && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-stone-900/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
            
            <div className="p-6 border-b border-(--color-surface) flex items-center justify-between bg-(--color-surface)/60">
              <div>
                <h3 className="font-serif-dynamic text-2xl font-bold text-(--color-primary)">
                  {drawerType === 'group' 
                    ? (editingGroup.id ? 'Editar Grupo Personalizado' : 'Agregar Nuevo Grupo')
                    : (currentGuest.id ? 'Editar Invitado' : 'Agregar Nuevo Invitado')
                  }
                </h3>
              </div>
              <button onClick={() => setDrawerType(null)} className="text-xl font-bold text-(--color-secondary) hover:text-(--color-primary) cursor-pointer">✕</button>
            </div>

            {drawerType === 'group' && (
              <div className="p-8 space-y-6 flex-1">
                <div>
                  <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-2">Nombre del Grupo</label>
                  <input 
                    type="text"
                    value={editingGroup.label}
                    onChange={(e) => setEditingGroup({ ...editingGroup, label: e.target.value })}
                    placeholder="Ej. Amigos de la Universidad"
                    className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm text-(--color-primary) outline-none"
                  />
                </div>
              </div>
            )}

            {drawerType === 'guest' && (
              <div className="p-8 space-y-6 flex-1">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Nombre</label>
                    <input 
                      type="text"
                      value={currentGuest.firstName || ''}
                      onChange={(e) => setCurrentGuest({ ...currentGuest, firstName: e.target.value })}
                      placeholder="Ej. Mafer"
                      className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm text-(--color-primary) outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Apellido</label>
                    <input 
                      type="text"
                      value={currentGuest.lastName || ''}
                      onChange={(e) => setCurrentGuest({ ...currentGuest, lastName: e.target.value })}
                      placeholder="Ej. Ramos"
                      className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm text-(--color-primary) outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Grupo</label>
                    <select 
                      value={currentGuest.groupId || guestGroups[1]?.id}
                      onChange={(e) => setCurrentGuest({ ...currentGuest, groupId: e.target.value })}
                      className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm text-(--color-primary) outline-none cursor-pointer"
                    >
                      {guestGroups.map(g => (
                        <option key={g.id} value={g.id}>{g.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Edad</label>
                    <select 
                      value={currentGuest.ageType || 'Adulto'}
                      onChange={(e) => setCurrentGuest({ ...currentGuest, ageType: e.target.value as any })}
                      className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm text-(--color-primary) outline-none cursor-pointer"
                    >
                      <option value="Adulto">Adulto</option>
                      <option value="Niño">Niño</option>
                      <option value="Bebé">Bebé</option>
                    </select>
                  </div>
                </div>

                <hr className="border-(--color-surface)" />

                <div className="space-y-4 bg-(--color-surface)/40 p-5 rounded-2xl border border-(--color-surface)">
                  <h4 className="font-serif-dynamic font-bold text-(--color-primary) text-lg">Asistencia a la Boda</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Estado</label>
                      <select 
                        value={currentGuest.weddingStatus || 'Pendiente'}
                        onChange={(e) => setCurrentGuest({ ...currentGuest, weddingStatus: e.target.value as any })}
                        className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-white text-sm text-(--color-primary) outline-none cursor-pointer"
                      >
                        <option value="Confirmado">Confirmado</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Mesa Asignada</label>
                      <input 
                        type="text"
                        value={currentGuest.tableAssignment || 'Sin asignar'}
                        onChange={(e) => setCurrentGuest({ ...currentGuest, tableAssignment: e.target.value })}
                        placeholder="Ej. Mesa Principal"
                        className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-white text-sm text-(--color-primary) outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Número de Celular (WhatsApp)</label>
                  <input 
                    type="text"
                    placeholder="+51 987654321"
                    value={currentGuest.phone || ''}
                    onChange={(e) => setCurrentGuest({ ...currentGuest, phone: e.target.value })}
                    className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm text-(--color-primary) outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-(--color-secondary) font-semibold block mb-1">Nota adicional</label>
                  <textarea 
                    rows={2}
                    placeholder="Ej. Alergia al gluten, vegetariano..."
                    value={currentGuest.note || ''}
                    onChange={(e) => setCurrentGuest({ ...currentGuest, note: e.target.value })}
                    className="w-full p-3.5 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-sm text-(--color-primary) outline-none resize-none"
                  />
                </div>
              </div>
            )}

            <div className="p-6 border-t border-(--color-surface) bg-(--color-surface)/60 flex justify-end gap-3">
              <button onClick={() => setDrawerType(null)} className="px-5 py-3 rounded-xl text-sm font-semibold text-(--color-secondary) hover:bg-(--color-surface) transition cursor-pointer">
                Cancelar
              </button>
              <button 
                onClick={drawerType === 'group' ? handleSaveGroup : handleSaveGuest} 
                className="px-6 py-3 rounded-xl text-sm font-semibold bg-(--color-primary) text-(--color-on-primary) hover:bg-(--color-secondary) transition shadow-md cursor-pointer"
              >
                {drawerType === 'group' ? 'Guardar Grupo' : 'Guardar Cambios'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}