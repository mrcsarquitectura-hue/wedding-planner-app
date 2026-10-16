import React, { useState, useRef } from 'react';
import { type Guest } from './GuestsView';
import { getGuestGroups, type CustomGroup } from '../types/weddingConstants';
// @ts-ignore
import html2pdf from 'html2pdf.js';
// @ts-ignore
import { jsPDF } from 'jspdf';

export interface Table {
  id: string;
  name: string;
  type: 'imperial' | 'novios' | 'redonda' | 'cuadrada' | 'barra';
  capacity: number;
  width?: number;
  height?: number;
  isVertical?: boolean;
  x: number;
  y: number;
  assignedGuestIds: (string | null)[];
}

interface SeatingChartViewProps {
  guests: Guest[];
  setGuests: React.Dispatch<React.SetStateAction<Guest[]>>;
  tables: Table[];
  setTables: React.Dispatch<React.SetStateAction<Table[]>>;
  customUserGroups?: CustomGroup[];
  groomName?: string;
  brideName?: string;
}

export default function SeatingChartView({
  guests,
  setGuests,
  tables,
  setTables,
  customUserGroups = [],
  groomName = 'Marcos',
  brideName = 'Jazmine'
}: SeatingChartViewProps) {

  const guestGroups = getGuestGroups(groomName, brideName, customUserGroups);
  const [viewMode, setViewMode] = useState<'plano' | 'list'>('plano');

  // Estado para el modal de PDF
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfVenue, setPdfVenue] = useState('');
  const [pdfGroom, setPdfGroom] = useState(groomName);
  const [pdfBride, setPdfBride] = useState(brideName);
  const [selectedFormat, setSelectedFormat] = useState<'plano' | 'list'>('plano');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // URL de imagen configurable para el panel izquierdo del modal
  const [modalImageUrl] = useState('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80');

  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [draggedGuestId, setDraggedGuestId] = useState<string | null>(null);
  const [selectedGuestForTouch, setSelectedGuestForTouch] = useState<string | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);

  // Estados para Zoom y Panning (Lienzo infinito vertical)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 250, y: 350 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Estado para arrastrar mesas (Soporte Ratón y Táctil)
  const [draggingTableId, setDraggingTableId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // FILTRO: Solo considerar invitados CONFIRMADOS que no estén ya asignados a ninguna mesa
  const unassignedGuests = guests.filter(g => 
    g.weddingStatus === 'Confirmado' && !tables.some(t => t.assignedGuestIds.includes(g.id))
  );

  const handleAddTable = (type: 'imperial' | 'novios' | 'redonda' | 'cuadrada' | 'barra', defaultCapacity: number) => {
    const isBar = type === 'barra';
    const isNovios = type === 'novios';
    const newTable: Table = {
      id: Date.now().toString(),
      name: isBar ? 'Barra / Escenario' : isNovios ? 'Mesa Novios' : type === 'redonda' ? `Mesa Redonda ${tables.length + 1}` : type === 'cuadrada' ? `Mesa Cuadrada ${tables.length + 1}` : `Mesa ${tables.length + 1}`,
      type,
      capacity: defaultCapacity,
      width: isBar ? 220 : type === 'redonda' ? 140 : type === 'cuadrada' ? 130 : 200,
      height: isBar ? 80 : type === 'redonda' ? 140 : type === 'cuadrada' ? 130 : 90,
      isVertical: false,
      x: 400 - pan.x,
      y: 600 - pan.y,
      assignedGuestIds: Array(defaultCapacity).fill(null)
    };
    setTables([...tables, newTable]);
    setSelectedTableId(newTable.id);
    setIsEditingName(false);
  };

  // Manejadores unificados Mouse / Touch para Panning y Dragging
  const handleStartPan = (clientX: number, clientY: number, target: EventTarget) => {
    if (target === canvasRef.current || (target as HTMLElement).classList.contains('canvas-bg')) {
      setIsPanning(true);
      setPanStart({ x: clientX - pan.x, y: clientY - pan.y });
      setSelectedTableId(null);
      setIsEditingName(false);
    }
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (isPanning) {
      setPan({ x: clientX - panStart.x, y: clientY - panStart.y });
      return;
    }

    if (!draggingTableId) return;

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const currentX = (clientX - canvasRect.left - pan.x) / zoom;
    const currentY = (clientY - canvasRect.top - pan.y) / zoom;

    setTables(tables.map(t => t.id === draggingTableId ? { 
      ...t, 
      x: currentX - dragOffset.x, 
      y: currentY - dragOffset.y 
    } : t));
  };

  const handleEndMove = () => {
    setIsPanning(false);
    setDraggingTableId(null);
  };

  const handleStartTable = (clientX: number, clientY: number, table: Table) => {
    setDraggingTableId(table.id);
    setSelectedTableId(table.id);

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const currentX = (clientX - canvasRect.left - pan.x) / zoom;
    const currentY = (clientY - canvasRect.top - pan.y) / zoom;

    setDragOffset({
      x: currentX - table.x,
      y: currentY - table.y
    });
  };

  const assignGuestToSeat = (tableId: string, seatIndex: number, guestId: string) => {
    const cleanedTables = tables.map(t => ({
      ...t,
      assignedGuestIds: t.assignedGuestIds.map(gId => gId === guestId ? null : gId)
    }));

    setTables(cleanedTables.map(t => {
      if (t.id === tableId) {
        const newSeats = [...t.assignedGuestIds];
        newSeats[seatIndex] = guestId;
        return { ...t, assignedGuestIds: newSeats };
      }
      return t;
    }));

    const targetTable = tables.find(t => t.id === tableId);
    if (targetTable) {
      setGuests(guests.map(g => g.id === guestId ? { ...g, tableAssignment: targetTable.name } : g));
    }

    setDraggedGuestId(null);
    setSelectedGuestForTouch(null);
  };

  const handleDropOnSeat = (tableId: string, seatIndex: number) => {
    if (!draggedGuestId) return;
    assignGuestToSeat(tableId, seatIndex, draggedGuestId);
  };

  const handleRemoveFromSeat = (e: React.MouseEvent | React.TouchEvent, tableId: string, seatIndex: number) => {
    e.stopPropagation();
    const guestIdToRemove = tables.find(t => t.id === tableId)?.assignedGuestIds[seatIndex];
    
    setTables(tables.map(t => {
      if (t.id === tableId) {
        const newSeats = [...t.assignedGuestIds];
        newSeats[seatIndex] = null;
        return { ...t, assignedGuestIds: newSeats };
      }
      return t;
    }));

    if (guestIdToRemove) {
      setGuests(guests.map(g => g.id === guestIdToRemove ? { ...g, tableAssignment: 'Sin asignar' } : g));
    }
  };

  const getChairPosition = (table: Table, index: number, total: number) => {
    if (table.type === 'barra') return { x: 0, y: 0 };

    const baseW = table.width || (table.type === 'redonda' ? 140 : table.type === 'cuadrada' ? 130 : 200);
    const baseH = table.height || (table.type === 'redonda' ? 140 : table.type === 'cuadrada' ? 130 : 90);

    const isVert = !!table.isVertical;
    const w = isVert ? baseH : baseW;
    const h = isVert ? baseW : baseH;

    let x = 0;
    let y = 0;

    if (table.type === 'redonda') {
      const radius = 78;
      const angle = (index * 360) / total;
      x = Math.cos((angle * Math.PI) / 180) * radius;
      y = Math.sin((angle * Math.PI) / 180) * radius;
    } 
    else if (table.type === 'novios') {
      const spacing = 45;
      const startX = -((total - 1) * spacing) / 2;
      x = startX + (index * spacing);
      y = -h / 2 - 28;
    } 
    else if (table.type === 'cuadrada') {
      const perSide = Math.ceil(total / 4);
      const side = Math.floor(index / perSide);
      const pos = index % perSide;
      const countInSide = Math.min(perSide, total - (side * perSide));
      const spacing = w / (countInSide + 1);
      const offset = -w / 2 + spacing * (pos + 1);

      if (side === 0) { x = offset; y = -h / 2 - 26; }
      else if (side === 1) { x = w / 2 + 26; y = offset; }
      else if (side === 2) { x = offset; y = h / 2 + 26; }
      else { x = -w / 2 - 26; y = offset; }
    } 
    else {
      const half = Math.ceil(total / 2);
      const isSideA = index < half;
      const sideIndex = isSideA ? index : index - half;
      const sideTotal = isSideA ? half : total - half;

      if (isVert) {
        const spacing = h / (sideTotal + 1);
        y = -h / 2 + spacing * (sideIndex + 1);
        x = isSideA ? (-w / 2 - 26) : (w / 2 + 26);
      } else {
        const spacing = w / (sideTotal + 1);
        x = -w / 2 + spacing * (sideIndex + 1);
        y = isSideA ? (-h / 2 - 26) : (h / 2 + 26);
      }
    }

    return { x, y };
  };

  const validTables = tables.filter(t => t.type !== 'barra');
  const noviosTable = validTables.find(t => t.type === 'novios' || t.name.toLowerCase().includes('novio'));
  const otherTables = validTables.filter(t => t.id !== noviosTable?.id);

  // Generador de PDF 100% Vectorial
  const handleExportPDF = () => {
    setIsGeneratingPdf(true);
    setIsPdfModalOpen(false);

    try {
      const doc = new jsPDF({
        orientation: selectedFormat === 'plano' ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      const drawPageFrame = () => {
        doc.setFillColor(255, 255, 255);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');

        doc.setLineWidth(0.5);
        doc.setDrawColor(12, 35, 30); 
        doc.rect(8, 8, pageWidth - 16, pageHeight - 16);
        doc.setLineWidth(0.2);
        doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
      };

      drawPageFrame();

      doc.setFont('times', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(44, 74, 67); 
      doc.text('— Recepción de Boda —', pageWidth / 2, 18, { align: 'center' });

      doc.setFont('times', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(12, 35, 30);
      doc.text(selectedFormat === 'plano' ? 'Plano de Distribución del Salón' : 'Lista de Invitados por Mesa', pageWidth / 2, 25, { align: 'center' });

      doc.setFont('times', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(92, 88, 82);
      doc.text(`Boda de ${pdfGroom || 'Novio'} & ${pdfBride || 'Novia'}`, pageWidth / 2, 31, { align: 'center' });

      doc.setFont('times', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(44, 74, 67);
      doc.text(`LOCAL: ${pdfVenue || 'Salón Principal'}`.toUpperCase(), pageWidth / 2, 36, { align: 'center' });

      doc.setDrawColor(212, 175, 55); 
      doc.setLineWidth(0.5);
      doc.line(20, 40, pageWidth - 20, 40);

      let currentY = 48;

      if (selectedFormat === 'list') {
        const colWidth = (pageWidth - 40) / 2;

        if (noviosTable) {
          doc.setFillColor(244, 241, 234); 
          doc.setDrawColor(212, 175, 55);
          doc.roundedRect(15, currentY, pageWidth - 30, 16, 2, 2, 'FD');

          doc.setFont('times', 'bold');
          doc.setFontSize(11);
          doc.setTextColor(12, 35, 30);
          doc.text(noviosTable.name.toUpperCase(), pageWidth / 2, currentY + 6, { align: 'center' });

          doc.setFont('times', 'normal');
          doc.setFontSize(10);
          const noviosGuests = noviosTable.assignedGuestIds.map(gId => guests.find(g => g.id === gId)).filter(Boolean);
          const noviosText = noviosGuests.length > 0 ? noviosGuests.map(g => `${g?.firstName} ${g?.lastName}`).join('   •   ') : 'Mesa vacía';
          doc.text(noviosText, pageWidth / 2, currentY + 12, { align: 'center' });

          currentY += 22;
        }

        let leftY = currentY;
        let rightY = currentY;

        otherTables.forEach((table, index) => {
          const isCol2 = index % 2 === 1;
          const boxX = isCol2 ? pageWidth / 2 + 3 : 15;
          let boxY = isCol2 ? rightY : leftY;

          const assignedGuests = table.assignedGuestIds.map(gId => guests.find(g => g.id === gId)).filter(Boolean);
          const boxHeight = Math.max(22, 14 + (assignedGuests.length * 5.5));

          if (boxY + boxHeight > pageHeight - 20) {
            if (!isCol2 || (isCol2 && rightY + boxHeight > pageHeight - 20)) {
              doc.addPage();
              drawPageFrame();
              leftY = 18;
              rightY = 18;
              boxY = 18;
            }
          }

          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(227, 222, 211);
          doc.roundedRect(boxX, boxY, colWidth, boxHeight, 2, 2, 'FD');

          doc.setFont('times', 'bold');
          doc.setFontSize(10);
          doc.setTextColor(12, 35, 30);
          doc.text(table.name.toUpperCase(), boxX + colWidth / 2, boxY + 6, { align: 'center' });

          doc.setDrawColor(227, 222, 211);
          doc.line(boxX + 5, boxY + 8, boxX + colWidth - 5, boxY + 8);

          doc.setFont('times', 'normal');
          doc.setFontSize(9);
          if (assignedGuests.length === 0) {
            doc.setFont('times', 'italic');
            doc.setTextColor(136, 136, 136);
            doc.text('Mesa vacía', boxX + colWidth / 2, boxY + 14, { align: 'center' });
          } else {
            assignedGuests.forEach((g, gIdx) => {
              if (g) {
                doc.setTextColor(12, 35, 30);
                doc.setFont('times', 'bold');
                let guestStr = `${g.firstName} ${g.lastName}`;
                doc.text(`• ${guestStr}`, boxX + 8, boxY + 14 + (gIdx * 5.5));
              }
            });
          }

          if (isCol2) {
            rightY = boxY + boxHeight + 6;
            const maxY = Math.max(leftY, rightY);
            leftY = maxY;
            rightY = maxY;
          } else {
            leftY = boxY + boxHeight + 6;
          }
        });
        
        const totalPages = doc.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
          doc.setPage(i);
          doc.setFont('times', 'italic');
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text(`Wedding Planner — Generado el ${new Date().toLocaleDateString()} — Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 12, { align: 'center' });
        }
      } else {
         doc.setFont('times', 'italic');
         doc.text('Vista de plano vectorial en construcción...', pageWidth / 2, pageHeight / 2, { align: 'center' });
      }

      doc.save(`${selectedFormat === 'plano' ? 'Plano_Salon' : 'Lista_Invitados'}_${pdfGroom}_${pdfBride}.pdf`);
      setIsGeneratingPdf(false);

    } catch (err) {
      console.error(err);
      setIsGeneratingPdf(false);
      alert('Hubo un error al generar el PDF vectorial.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* 1. ENCABEZADO Y BOTONES */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-(--color-surface) shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="ui-title-xl mb-1">Distribución de Salón y Mesas</h1>
          <p className="text-xs text-(--color-secondary)">
            Organiza las mesas gráficamente o revisa la lista jerárquica de invitados <strong className="text-emerald-700">confirmados</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-(--color-surface)/60 p-1.5 rounded-2xl border border-(--color-surface) shadow-xs">
          <button 
            onClick={() => setViewMode('plano')}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              viewMode === 'plano' ? 'bg-(--color-primary) text-(--color-on-primary) shadow-sm' : 'text-(--color-secondary) hover:bg-white'
            }`}
          >
            Plano
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              viewMode === 'list' ? 'bg-(--color-primary) text-(--color-on-primary) shadow-sm' : 'text-(--color-secondary) hover:bg-white'
            }`}
          >
            Lista
          </button>
          <button 
            onClick={() => setIsPdfModalOpen(true)}
            disabled={isGeneratingPdf}
            className="px-4 py-2 bg-white hover:bg-(--color-surface) text-(--color-primary) text-xs font-semibold rounded-2xl transition cursor-pointer flex items-center gap-1.5 border border-(--color-surface)"
          >
            <span>{isGeneratingPdf ? 'Generando...' : '↓ PDF'}</span>
          </button>
        </div>
      </div>

      {/* 2. VISTA GRÁFICA (PLANO) */}
      {viewMode === 'plano' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* PANEL IZQUIERDO */}
          <div className="lg:col-span-1 bg-white rounded-3xl border border-(--color-surface) p-6 space-y-6 shadow-xs">
            
            <div>
              <h3 className="font-serif-dynamic text-xs font-bold text-(--color-primary) mb-3 uppercase tracking-wider">Añadir Mesa al Salón</h3>
              <div className="space-y-2.5">
                
                <button 
                  onClick={() => handleAddTable('imperial', 6)}
                  className="w-full p-3 bg-(--color-surface)/50 hover:bg-(--color-surface) border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) transition cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-(--color-primary)" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 8V6m5 2V5m5 3V6M7 16v2m5-2v3m5-2v2"/></svg>
                    Mesa Imperial
                  </span>
                  <span className="text-sm font-bold">+</span>
                </button>

                <button 
                  onClick={() => handleAddTable('novios', 2)}
                  className="w-full p-3 bg-(--color-surface)/50 hover:bg-(--color-surface) border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) transition cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-(--color-primary)" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M8 9V6m8 3V6"/></svg>
                    Mesa de Novios
                  </span>
                  <span className="text-sm font-bold">+</span>
                </button>

                <button 
                  onClick={() => handleAddTable('redonda', 8)}
                  className="w-full p-3 bg-(--color-surface)/50 hover:bg-(--color-surface) border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) transition cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-(--color-primary)" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3m-2.929-7.071l-2.121 2.121m-9.9 9.9l-2.121 2.121m0-14.142l2.121 2.121m9.9 9.9l2.121 2.121"/></svg>
                    Mesa Redonda
                  </span>
                  <span className="text-sm font-bold">+</span>
                </button>

                <button 
                  onClick={() => handleAddTable('cuadrada', 4)}
                  className="w-full p-3 bg-(--color-surface)/50 hover:bg-(--color-surface) border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) transition cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-(--color-primary)" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 7V4m4 3V4M7 10H4m3 4H4m10-4h3m-3 4h3m-7 3v3m4-3v3"/></svg>
                    Mesa Cuadrada
                  </span>
                  <span className="text-sm font-bold">+</span>
                </button>

                <button 
                  onClick={() => handleAddTable('barra', 0)}
                  className="w-full p-3 bg-(--color-surface)/50 hover:bg-(--color-surface) border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) transition cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <svg className="w-5 h-5 text-(--color-primary)" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2"/></svg>
                    Elemento / Barra
                  </span>
                  <span className="text-sm font-bold">+</span>
                </button>

              </div>
            </div>

            <hr className="border-(--color-surface)" />

            {/* LISTA DE INVITADOS CONFIRMADOS SIN ASIGNAR */}
            <div>
              <h3 className="font-serif-dynamic text-xs font-bold text-(--color-primary) mb-1 uppercase tracking-wider">
                Confirmados sin asignar ({unassignedGuests.length})
              </h3>
              <p className="text-xs text-(--color-secondary) mb-3">
                {selectedGuestForTouch 
                  ? '✨ Invitado seleccionado. ¡Toca una silla vacía en el plano para sentarlo!' 
                  : 'Arrastra el invitado hacia una silla o tócalo para seleccionarlo y asignarlo con un toque.'}
              </p>

              {selectedGuestForTouch && (
                <button 
                  onClick={() => setSelectedGuestForTouch(null)}
                  className="mb-3 w-full py-1.5 bg-amber-100 text-amber-800 text-[11px] font-semibold rounded-xl border border-amber-300"
                >
                  Cancelar selección de invitado ✕
                </button>
              )}

              <div className="space-y-4 max-h-112.5 overflow-y-auto pr-1">
                {unassignedGuests.length === 0 ? (
                  <p className="text-xs text-stone-400 italic text-center py-6">¡Todos los invitados confirmados están sentados!</p>
                ) : (
                  guestGroups.map(group => {
                    const groupUnassigned = unassignedGuests.filter(g => g.groupId === group.id);
                    if (groupUnassigned.length === 0) return null;

                    return (
                      <div key={group.id} className="space-y-1.5">
                        <h4 className="text-[11px] font-bold text-(--color-primary) uppercase tracking-wider">
                          {group.label} ({groupUnassigned.length})
                        </h4>
                        {groupUnassigned.map(guest => {
                          const isSelectedTouch = selectedGuestForTouch === guest.id;
                          return (
                            <div 
                              key={guest.id}
                              draggable
                              onDragStart={() => setDraggedGuestId(guest.id)}
                              onClick={() => setSelectedGuestForTouch(guest.id)}
                              className={`p-3 border rounded-2xl cursor-grab active:cursor-grabbing transition flex items-center justify-between shadow-xs ${
                                isSelectedTouch 
                                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20' 
                                  : 'bg-(--color-surface)/40 hover:bg-(--color-surface) border-(--color-surface)'
                              }`}
                            >
                              <div>
                                <h5 className="font-medium text-xs text-(--color-primary)">
                                  {guest.firstName} {guest.lastName}
                                </h5>
                                {guest.mainGuestName ? (
                                  <span className="text-[10px] text-(--color-secondary) block font-medium">
                                    Acompañante de: {guest.mainGuestName}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-(--color-secondary)">{group.label}</span>
                                )}
                              </div>
                              <span className="text-xs text-stone-400">⠿</span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* CONTENEDOR EXTERNO RECTANGULAR VERTICAL (PLANO DE SALÓN) */}
          <div 
            ref={canvasRef}
            onMouseDown={(e) => handleStartPan(e.clientX, e.clientY, e.target)}
            onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
            onMouseUp={handleEndMove}
            onTouchStart={(e) => {
              if (e.touches.length === 1) {
                handleStartPan(e.touches[0].clientX, e.touches[0].clientY, e.target);
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 1) {
                handleMove(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchEnd={handleEndMove}
            className="canvas-bg lg:col-span-3 bg-white rounded-3xl border border-(--color-surface) h-275 relative overflow-hidden shadow-xs flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="absolute inset-0 w-[4000px] h-[8000px] bg-[radial-gradient(#e3ded3_1.5px,transparent_1.5px)] bg-size-[28px_28px] opacity-60 pointer-events-none"></div>

            {tables.length === 0 && (
              <div className="absolute text-center z-10 p-8 bg-white/90 backdrop-blur-xs rounded-2xl border border-(--color-surface) pointer-events-none">
                <p className="font-serif-dynamic text-lg text-(--color-primary) mb-1">El salón está vacío</p>
                <p className="text-xs text-(--color-secondary)">Haz clic en el panel izquierdo para añadir mesas o elementos al plano.</p>
              </div>
            )}

            {/* CONTROLES DE ZOOM FLOTANTES */}
            <div className="absolute top-4 right-4 z-40 flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-(--color-surface) shadow-md">
              <button 
                onClick={() => setZoom(Math.max(0.4, zoom - 0.1))} 
                className="w-8 h-8 rounded-xl bg-(--color-surface)/60 hover:bg-(--color-surface) font-bold text-xs cursor-pointer transition flex items-center justify-center"
              >
                -
              </button>
              <button 
                onClick={() => { setZoom(1); setPan({ x: 250, y: 350 }); }} 
                className="text-xs font-semibold text-(--color-primary) px-2 hover:text-(--color-on-primary) transition cursor-pointer"
                title="Centrar vista (100%)"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button 
                onClick={() => setZoom(Math.min(2.5, zoom + 0.1))} 
                className="w-8 h-8 rounded-xl bg-(--color-surface)/60 hover:bg-(--color-surface) font-bold text-xs cursor-pointer transition flex items-center justify-center"
              >
                +
              </button>
            </div>

            <div 
              className="absolute inset-0 pointer-events-none w-[4000px] h-[8000px]"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: '0 0'
              }}
            >
            {tables.map(table => {
              const isSelected = table.id === selectedTableId;
              const baseW = table.width || (table.type === 'redonda' ? 140 : table.type === 'cuadrada' ? 130 : 200);
              const baseH = table.height || (table.type === 'redonda' ? 140 : table.type === 'cuadrada' ? 130 : 90);
              const w = table.isVertical ? baseH : baseW;
              const h = table.isVertical ? baseW : baseH;

              if (table.type === 'barra') {
                return (
                  <div
                    key={table.id}
                    onMouseDown={(e) => handleStartTable(e.clientX, e.clientY, table)}
                    onTouchStart={(e) => {
                      if (e.touches.length === 1) {
                        handleStartTable(e.touches[0].clientX, e.touches[0].clientY, table);
                      }
                    }}
                    style={{
                      transform: `translate(${table.x}px, ${table.y}px)`,
                      width: `${w}px`,
                      height: `${h}px`
                    }}
                    className={`absolute pointer-events-auto rounded-2xl border flex items-center justify-center shadow-md cursor-move transition-shadow ${
                      isSelected ? 'border-(--color-accent) ring-2 ring-(--color-accent)/30 bg-stone-800 text-white z-30' : 'border-(--color-surface) bg-(--color-primary) text-(--color-on-primary) z-10'
                    }`}
                  >
                    <span className="font-serif-dynamic text-xs font-bold tracking-wider uppercase truncate px-2">{table.name}</span>

                    {/* MENÚ FLOTANTE */}
                    {isSelected && (
                      <div 
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        className="absolute -top-24 left-1/2 -translate-x-1/2 bg-(--color-primary) text-(--color-on-primary) px-3.5 py-1.5 rounded-2xl shadow-xl flex items-center gap-3 z-50 pointer-events-auto"
                      >
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsEditingName(!isEditingName);
                          }}
                          className="hover:text-white text-xs flex items-center gap-1.5 cursor-pointer font-medium transition"
                        >
                          Editar
                        </button>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setTables(tables.map(t => t.id === table.id ? { ...t, isVertical: !t.isVertical } : t));
                          }}
                          className="hover:text-white text-xs flex items-center gap-1.5 cursor-pointer font-medium transition border-l border-white/20 pl-3"
                        >
                          Girar
                        </button>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setTables(tables.filter(t => t.id !== table.id));
                            setSelectedTableId(null);
                            setIsEditingName(false);
                          }}
                          className="hover:text-rose-400 text-xs flex items-center justify-center cursor-pointer border-l border-white/20 pl-3 text-rose-300 transition"
                        >
                          🗑️
                        </button>
                      </div>
                    )}

                    {/* MODAL DE EDICIÓN FLOTANTE */}
                    {isSelected && isEditingName && (
                      <div 
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -top-64 left-1/2 -translate-x-1/2 bg-white p-5 rounded-3xl shadow-2xl border border-(--color-surface) w-72 z-50 pointer-events-auto space-y-4"
                      >
                        <div>
                          <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Nombre del elemento</label>
                          <input 
                            type="text"
                            value={table.name}
                            onChange={(e) => {
                              const newName = e.target.value;
                              setTables(tables.map(t => t.id === table.id ? { ...t, name: newName } : t));
                            }}
                            className="w-full p-2.5 bg-(--color-surface)/40 border border-(--color-surface) rounded-2xl text-xs text-(--color-primary) font-medium outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Ancho (px)</label>
                            <input 
                              type="number"
                              value={table.width || 220}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 50;
                                setTables(tables.map(t => t.id === table.id ? { ...t, width: val } : t));
                              }}
                              className="w-full p-2.5 bg-(--color-surface)/40 border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Alto (px)</label>
                            <input 
                              type="number"
                              value={table.height || 80}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 30;
                                setTables(tables.map(t => t.id === table.id ? { ...t, height: val } : t));
                              }}
                              className="w-full p-2.5 bg-(--color-surface)/40 border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <div 
                  key={table.id}
                  onMouseDown={(e) => handleStartTable(e.clientX, e.clientY, table)}
                  onTouchStart={(e) => {
                    if (e.touches.length === 1) {
                      handleStartTable(e.touches[0].clientX, e.touches[0].clientY, table);
                    }
                  }}
                  style={{ transform: `translate(${table.x}px, ${table.y}px)` }}
                  className={`absolute pointer-events-auto cursor-move transition-shadow ${isSelected ? 'z-30' : 'z-10'}`}
                >
                  {/* Cuerpo de la Mesa */}
                  <div 
                    style={{ width: `${w}px`, height: `${h}px` }}
                    className={`relative flex flex-col items-center justify-center bg-white border-2 shadow-xs p-4 transition-all ${
                      isSelected ? 'border-(--color-primary) shadow-xl ring-4 ring-(--color-primary)/10' : 'border-(--color-surface)'
                    } ${table.type === 'redonda' ? 'rounded-full' : 'rounded-3xl'}`}
                  >
                    
                    <span className="font-serif-dynamic font-bold text-xs text-(--color-primary) text-center truncate max-w-27.5">
                      {table.name}
                    </span>
                    <span className="text-[10px] text-(--color-secondary)">
                      {table.assignedGuestIds.filter(id => id !== null).length} / {table.capacity} sillas
                    </span>

                    {/* MENÚ FLOTANTE */}
                    {isSelected && (
                      <div 
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        className="absolute -top-24 left-1/2 -translate-x-1/2 bg-(--color-primary) text-(--color-on-primary) px-3.5 py-1.5 rounded-2xl shadow-xl flex items-center gap-3 z-50 pointer-events-auto"
                      >
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsEditingName(!isEditingName);
                          }}
                          className="hover:text-white text-xs flex items-center gap-1.5 cursor-pointer font-medium transition"
                        >
                          Editar
                        </button>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setTables(tables.map(t => t.id === table.id ? { ...t, isVertical: !t.isVertical } : t));
                          }}
                          className="hover:text-white text-xs flex items-center gap-1.5 cursor-pointer font-medium transition border-l border-white/20 pl-3"
                        >
                          Girar
                        </button>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setTables(tables.filter(t => t.id !== table.id));
                            setSelectedTableId(null);
                            setIsEditingName(false);
                          }}
                          className="hover:text-rose-400 text-xs flex items-center justify-center cursor-pointer border-l border-white/20 pl-3 text-rose-300 transition"
                        >
                          🗑️
                        </button>
                      </div>
                    )}

                    {/* MODAL DE EDICIÓN FLOTANTE */}
                    {isSelected && isEditingName && (
                      <div 
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -top-64 left-1/2 -translate-x-1/2 bg-white p-5 rounded-3xl shadow-2xl border border-(--color-surface) w-72 z-50 pointer-events-auto space-y-4"
                      >
                        <div>
                          <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Nombre del elemento</label>
                          <input 
                            type="text"
                            value={table.name}
                            onChange={(e) => {
                              const newName = e.target.value;
                              setTables(tables.map(t => t.id === table.id ? { ...t, name: newName } : t));
                            }}
                            className="w-full p-2.5 bg-(--color-surface)/40 border border-(--color-surface) rounded-2xl text-xs text-(--color-primary) font-medium outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Cantidad de sillas</label>
                          <select 
                            value={table.capacity}
                            onChange={(e) => {
                              const newCap = parseInt(e.target.value);
                              setTables(tables.map(t => {
                                if (t.id === table.id) {
                                  const newSeats = [...t.assignedGuestIds];
                                  if (newCap > newSeats.length) {
                                    while(newSeats.length < newCap) newSeats.push(null);
                                  } else {
                                    newSeats.length = newCap;
                                  }
                                  return { ...t, capacity: newCap, assignedGuestIds: newSeats };
                                }
                                return t;
                              }));
                            }}
                            className="w-full p-2.5 bg-(--color-surface)/40 border border-(--color-surface) rounded-2xl text-xs font-semibold text-(--color-primary) outline-none cursor-pointer"
                          >
                            <option value={2}>2 sillas</option>
                            <option value={4}>4 sillas</option>
                            <option value={6}>6 sillas</option>
                            <option value={8}>8 sillas</option>
                            <option value={10}>10 sillas</option>
                            <option value={12}>12 sillas</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Sillas alrededor */}
                    {table.assignedGuestIds.map((guestId, index) => {
                      const assignedGuest = guests.find(g => g.id === guestId);
                      const pos = getChairPosition(table, index, table.capacity);

                      return (
                        <div 
                          key={index}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleDropOnSeat(table.id, index)}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (selectedGuestForTouch && !assignedGuest) {
                              assignGuestToSeat(table.id, index, selectedGuestForTouch);
                            }
                          }}
                          style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
                          className={`absolute w-9 h-9 rounded-full bg-white border-2 shadow-xs flex items-center justify-center text-[10px] font-bold group cursor-pointer transition ${
                            selectedGuestForTouch && !assignedGuest 
                              ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-400/40 animate-pulse' 
                              : 'border-(--color-primary)'
                          }`}
                          title={assignedGuest ? `${assignedGuest.firstName} ${assignedGuest.lastName}` : `Silla ${index + 1} (Vacía)`}
                        >
                          {assignedGuest ? (
                            <div className="relative w-full h-full rounded-full bg-(--color-primary) text-(--color-on-primary) flex items-center justify-center text-xs font-bold">
                              {assignedGuest.firstName[0]}{assignedGuest.lastName[0]}
                              
                              <button 
                                onMouseDown={(e) => e.stopPropagation()}
                                onTouchStart={(e) => e.stopPropagation()}
                                onClick={(e) => handleRemoveFromSeat(e, table.id, index)}
                                className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[9px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-xs cursor-pointer z-50"
                                title="Retirar de la mesa"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <span className="text-stone-300 group-hover:text-(--color-primary) transition">○</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          </div>

        </div>
      )}

      {/* 3. VISTA DE LISTA (LISTA) */}
      {viewMode === 'list' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          {/* MESA DE NOVIOS */}
          <div className="bg-white rounded-3xl border border-(--color-surface) p-6 shadow-xs text-center max-w-lg mx-auto space-y-3 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-(--color-accent)"></div>
            <div>
              <h2 className="font-serif-dynamic text-xl font-bold text-(--color-primary)">
                {noviosTable ? noviosTable.name : 'Mesa Novios'}
              </h2>
              <div className="w-10 h-0.5 bg-(--color-secondary) mx-auto mt-1"></div>
            </div>
            
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              {noviosTable && noviosTable.assignedGuestIds.some(Boolean) ? (
                noviosTable.assignedGuestIds.map((gId, idx) => {
                  const g = guests.find(item => item.id === gId);
                  if (!g) return null;
                  return (
                    <div key={idx} className="bg-(--color-surface)/40 px-4 py-2 rounded-xl border border-(--color-surface) text-xs font-semibold text-(--color-primary) shadow-2xs">
                      {g.firstName} {g.lastName}
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-stone-400 italic">Ningún invitado asignado a la mesa de novios</p>
              )}
            </div>
          </div>

          {/* DEMÁS MESAS EN CUADRÍCULA */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {otherTables.map(table => {
              const assignedGuests = table.assignedGuestIds.map(gId => guests.find(g => g.id === gId)).filter(Boolean);

              return (
                <div key={table.id} className="bg-white rounded-3xl border border-(--color-surface) p-6 shadow-xs space-y-4">
                  <div className="text-center">
                    <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary)">{table.name}</h3>
                    <div className="w-10 h-0.5 bg-(--color-secondary) mx-auto mt-1 mb-3"></div>
                  </div>

                  {assignedGuests.length === 0 ? (
                    <p className="text-xs text-stone-400 italic text-center py-4">Mesa vacía</p>
                  ) : (
                    <ul className="space-y-2">
                      {assignedGuests.map((guest, idx) => guest && (
                        <li key={idx} className="text-xs text-(--color-secondary) bg-(--color-surface)/40 px-3.5 py-2 rounded-xl flex items-center justify-between border border-(--color-surface)">
                          <span className="font-medium text-(--color-primary)">{guest.firstName} {guest.lastName}</span>
                          {guest.mainGuestName && <span className="text-[10px] text-(--color-secondary) font-medium">(Acompañante)</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. MODAL DE EXPORTACIÓN PDF */}
      {isPdfModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 grid grid-cols-1 md:grid-cols-2">
            
            {/* Panel Izquierdo: Imagen */}
            <div className="relative bg-(--color-primary) min-h-80 md:min-h-120 overflow-hidden flex flex-col justify-end p-8">
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-60"
                style={{ backgroundImage: `url(${modalImageUrl})` }}
              ></div>
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent"></div>
              
              <div className="relative z-10 text-white space-y-1">
                <h4 className="font-serif-dynamic text-xl font-bold">Mapa de Asientos</h4>
                <p className="text-xs text-stone-300">Diseño elegante para tu recepción de boda.</p>
              </div>
            </div>

            {/* Panel Derecho: Formulario */}
            <div className="p-8 space-y-5 flex flex-col justify-between">
              
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-serif-dynamic text-lg font-bold text-(--color-primary) uppercase tracking-wide">DISTRIBUCIÓN DE ASIENTOS</h3>
                    <p className="text-xs text-(--color-secondary) mt-0.5">Introduce tus datos a continuación para descargar tu plano de asientos.</p>
                  </div>
                  <button onClick={() => setIsPdfModalOpen(false)} className="text-xl font-bold text-(--color-secondary) hover:text-(--color-primary) cursor-pointer">✕</button>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Nombre de Local</label>
                  <input 
                    type="text" 
                    value={pdfVenue}
                    onChange={(e) => setPdfVenue(e.target.value)}
                    placeholder="Ej. Hacienda Los Ficus / Salón Principal"
                    className="w-full p-3 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Novio</label>
                    <input 
                      type="text" 
                      value={pdfGroom}
                      onChange={(e) => setPdfGroom(e.target.value)}
                      placeholder={groomName}
                      className="w-full p-3 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-(--color-secondary) block mb-1">Novia</label>
                    <input 
                      type="text" 
                      value={pdfBride}
                      onChange={(e) => setPdfBride(e.target.value)}
                      placeholder={brideName}
                      className="w-full p-3 rounded-2xl border border-(--color-surface) bg-(--color-surface)/40 text-xs text-(--color-primary) font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="text-[10px] uppercase font-bold text-(--color-secondary) block">¿En qué formato le gustaría descargar?</label>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div 
                      onClick={() => setSelectedFormat('plano')}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition flex flex-col items-center text-center ${
                        selectedFormat === 'plano' ? 'border-(--color-primary) bg-(--color-surface)/80 shadow-xs' : 'border-(--color-surface) hover:border-(--color-primary)/50 bg-white'
                      }`}
                    >
                      <span className="font-serif-dynamic font-bold text-sm text-(--color-primary) mb-0.5">PLANO</span>
                      <span className="text-[11px] text-(--color-secondary)">Distribución de mesas</span>
                    </div>

                    <div 
                      onClick={() => setSelectedFormat('list')}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition flex flex-col items-center text-center ${
                        selectedFormat === 'list' ? 'border-(--color-primary) bg-(--color-surface)/80 shadow-xs' : 'border-(--color-surface) hover:border-(--color-primary)/50 bg-white'
                      }`}
                    >
                      <span className="font-serif-dynamic font-bold text-sm text-(--color-primary) mb-0.5">LISTA</span>
                      <span className="text-[11px] text-(--color-secondary)">Invitados por mesa</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3">
                <button 
                  onClick={handleExportPDF}
                  className="w-full py-3.5 rounded-2xl text-xs font-semibold bg-(--color-primary) text-(--color-on-primary) hover:bg-(--color-secondary) transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Descargar PDF ({selectedFormat === 'plano' ? 'Plano' : 'Lista'})</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}