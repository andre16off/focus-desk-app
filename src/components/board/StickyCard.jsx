import { useDraggable } from '@dnd-kit/core';
import { GripVertical, CheckCircle2, Trash2 } from 'lucide-react'; // IMPORTAMOS TRASH2

// RECIBIMOS onDelete
export const StickyCard = ({ id, text, color, completed = false, isOverlay = false, onDelete }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: id,
    disabled: completed, 
  });

  const isCustomColor = color?.startsWith('#');
  const textColorClass = !isCustomColor && color ? color.split(' ').find(c => c.startsWith('text-')) : 'text-slate-800';
  const tailwindColorClasses = !isCustomColor ? color : '';
  const customBackgroundStyle = isCustomColor && !completed ? { backgroundColor: `${color}E6`, borderColor: `${color}40` } : {};

  return (
    <div
      ref={setNodeRef}
      style={customBackgroundStyle} 
      className={`
        ${completed ? 'bg-slate-50/50 border-slate-100/50 text-slate-400 line-through grayscale' : tailwindColorClasses} 
        p-4 w-full rounded-xl flex items-center justify-between relative group backdrop-blur-md border
        transition-all duration-200 ease-out shadow-sm
        ${isOverlay ? 'shadow-xl scale-105 rotate-1 z-50 cursor-grabbing !bg-white/90' : ''} 
        ${isDragging && !isOverlay ? 'opacity-20 scale-95 brightness-90' : 'hover:shadow-md hover:-translate-y-0.5'}
        ${!completed ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}
      `}
      {...listeners} 
      {...attributes}
    >
      <span className={`font-medium text-[15px] leading-snug flex-1 mr-2 ${completed ? '' : textColorClass}`}>
        {text}
      </span>
      
      <div className="flex items-center gap-1">
        {/* BOTON DE ELIMINAR (Solo aparece al hacer Hover gracias a group-hover) */}
        {!isOverlay && onDelete && (
          <button
            onPointerDown={(e) => e.stopPropagation()} // TRUCO: Evita que se active el Drag and Drop al hacer click
            onClick={() => onDelete(id)}
            className="p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-90"
            title="Delete task"
          >
            <Trash2 size={16} />
          </button>
        )}

        {/* Icono de Drag o Check */}
        {!completed ? (
          <GripVertical size={18} className={`${textColorClass} opacity-30 group-hover:opacity-70 transition-opacity ml-1`} />
        ) : (
          <CheckCircle2 size={20} className="text-emerald-500/60 ml-1" />
        )}
      </div>
    </div>
  );
};