import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { StickyCard } from './board/StickyCard';
import { MachineSlot } from './machine/MachineSlot';
import { Plus, X, Palette } from 'lucide-react';

// AGREGAMOS onDeleteTask a las props
export const MainLayout = ({ tasks, activeTask, completedTasks, onComplete, onAddTask, onDeleteTask }) => {
  const { setNodeRef } = useDroppable({ id: 'task-board-zone' });
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [selectedColor, setSelectedColor] = useState('bg-slate-100/90 border-slate-200/60 text-slate-700');
  const [customColor, setCustomColor] = useState('#e0f2fe'); 

  const colorOptions = [
    { name: 'Slate', class: 'bg-slate-100/90 border-slate-200/60 text-slate-700' },
    { name: 'Indigo', class: 'bg-indigo-100/90 border-indigo-200/60 text-indigo-800' },
    { name: 'Emerald', class: 'bg-emerald-100/90 border-emerald-200/60 text-emerald-800' },
    { name: 'Amber', class: 'bg-amber-100/90 border-amber-200/60 text-amber-800' },
    { name: 'Rose', class: 'bg-rose-100/90 border-rose-200/60 text-rose-800' }
  ];

  const handleSubmitTask = (e) => {
    e.preventDefault();
    if (newTaskText.trim() !== '') {
      onAddTask(newTaskText, selectedColor);
      setNewTaskText('');
      setIsAdding(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden p-6 gap-6 font-sans antialiased">
      
      {/* Lado Izquierdo: Task Board */}
      <section ref={setNodeRef} className="w-[40%] h-full bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl p-8 flex flex-col overflow-y-auto shadow-xl shadow-slate-200/40 transition-all">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Task Board</h1>
          <button onClick={() => setIsAdding(!isAdding)} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-slate-900 text-white rounded-full shadow-sm hover:bg-slate-800 hover:scale-105 transition-all">
            {isAdding ? <X size={16} /> : <Plus size={16} />} {isAdding ? "Close" : "New Task"}
          </button>
        </div>
        
        {isAdding && (
          <form onSubmit={handleSubmitTask} className="mb-8 bg-white/60 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-white/60 animate-in slide-in-from-top-2 duration-200">
            <input type="text" placeholder="What's next?" value={newTaskText} onChange={(e) => setNewTaskText(e.target.value)} className="w-full bg-white/80 border border-slate-200 rounded-xl p-3 mb-4 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition text-sm" autoFocus />
            <div className="flex items-center justify-between">
              <div className="flex gap-2 items-center">
                {colorOptions.map((color) => <button key={color.name} type="button" onClick={() => setSelectedColor(color.class)} className={`w-6 h-6 rounded-full border transition-all ${color.class.split(' ')[0].replace('/90','')} ${selectedColor === color.class ? 'ring-2 ring-slate-800 ring-offset-2 scale-110' : 'hover:scale-110 border-slate-300'}`} />)}
                <div className="w-px h-5 bg-slate-300 mx-1"></div>
                <div className="relative group">
                  <input type="color" value={customColor} onChange={(e) => { setCustomColor(e.target.value); setSelectedColor(e.target.value); }} className={`w-7 h-7 rounded-full cursor-pointer appearance-none bg-transparent border-0 p-0 overflow-hidden shadow-sm transition-all ${selectedColor.startsWith('#') ? 'ring-2 ring-slate-800 ring-offset-2 scale-110' : 'hover:scale-110'}`} />
                  <Palette size={12} className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white/80 pointer-events-none mix-blend-difference" />
                </div>
              </div>
              <button type="submit" disabled={newTaskText.trim() === ''} className="px-5 py-2 bg-indigo-600 text-white text-sm font-bold rounded-full shadow-sm hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 transition-all active:scale-95">Add</button>
            </div>
          </form>
        )}

        {/* TAREAS PENDIENTES - Pasamos onDeleteTask */}
        <div className="flex flex-col gap-3 mb-10">
          {tasks.map(task => <StickyCard key={task.id} id={task.id} text={task.text} color={task.color} onDelete={onDeleteTask} />)}
          {tasks.length === 0 && !isAdding && (<div className="text-center mt-20 opacity-40 flex flex-col items-center"><div className="w-12 h-12 bg-slate-200/50 rounded-full mb-3"></div><p className="text-slate-500 font-medium text-sm">No active tasks.</p></div>)}
        </div>

        {/* TAREAS COMPLETADAS - Tambien pueden borrarse */}
        {completedTasks.length > 0 && (
          <div className="border-t border-slate-200/40 pt-6 mt-auto">
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><span className="w-full h-px bg-slate-200/40"></span>Done<span className="w-full h-px bg-slate-200/40"></span></h2>
            <div className="flex flex-col gap-2 opacity-60 hover:opacity-100 transition-opacity">
              {completedTasks.map(task => <StickyCard key={task.id} id={task.id} text={task.text} color={task.color} completed={task.completed} onDelete={onDeleteTask} />)}
            </div>
          </div>
        )}
      </section>

      {/* Lado Derecho: Focus Machine */}
      <section className="w-[60%] h-full flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-indigo-200/20 rounded-full blur-3xl pointer-events-none mix-blend-multiply"></div>
        <div className="absolute bottom-[10%] left-[10%] w-[500px] h-[500px] bg-sky-200/20 rounded-full blur-3xl pointer-events-none mix-blend-multiply"></div>
        <MachineSlot activeTask={activeTask} onComplete={onComplete} />
      </section>
    </div>
  );
};