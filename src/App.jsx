import { useState, useEffect } from 'react';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { MainLayout } from './components/MainLayout';
import { StickyCard } from './components/board/StickyCard';

const INITIAL_TASKS = [
  { id: 'task-1', text: 'Estudiar para el examen', color: 'bg-slate-100/90 border-slate-200/60 text-slate-700' },
  
];

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('focus-tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [completedTasks, setCompletedTasks] = useState(() => {
    const saved = localStorage.getItem('focus-completed');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTask, setActiveTask] = useState(() => {
    const saved = localStorage.getItem('focus-active');
    return saved ? JSON.parse(saved) : null;
  });

  const [draggedTask, setDraggedTask] = useState(null);

  useEffect(() => localStorage.setItem('focus-tasks', JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem('focus-completed', JSON.stringify(completedTasks)), [completedTasks]);
  useEffect(() => {
    if (activeTask) localStorage.setItem('focus-active', JSON.stringify(activeTask));
    else localStorage.removeItem('focus-active');
  }, [activeTask]);

  const handleDragStart = (event) => {
    const task = tasks.find(t => t.id === event.active.id) || (activeTask?.id === event.active.id ? activeTask : null);
    setDraggedTask(task);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setDraggedTask(null);
    if (!over) return;

    if (over.id === 'focus-machine-slot' && !activeTask) {
      const taskToMove = tasks.find(t => t.id === active.id);
      if (taskToMove) {
        setTasks(tasks.filter(t => t.id !== active.id));
        setActiveTask(taskToMove);
      }
    }

    if (over.id === 'task-board-zone' && activeTask && active.id === activeTask.id) {
      setTasks([...tasks, activeTask]);
      setActiveTask(null);
    }
  };

  const handleTaskComplete = () => {
    if (activeTask) {
      setCompletedTasks([...completedTasks, { ...activeTask, completed: true }]);
      setActiveTask(null); 
    }
  };

  const handleAddTask = (text, color) => {
    const newTask = { id: `task-${Date.now()}`, text: text, color: color };
    setTasks([newTask, ...tasks]); 
  };

  // NUEVO: Función para eliminar una tarea (busca en ambas listas)
  const handleDeleteTask = (idToDelete) => {
    setTasks(tasks.filter(task => task.id !== idToDelete));
    setCompletedTasks(completedTasks.filter(task => task.id !== idToDelete));
  };

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <MainLayout 
        tasks={tasks} 
        activeTask={activeTask} 
        completedTasks={completedTasks}
        onComplete={handleTaskComplete}
        onAddTask={handleAddTask} 
        onDeleteTask={handleDeleteTask} // PASAMOS LA FUNCION AQUI
      />

      <DragOverlay>
        {draggedTask ? (
          <div className="rotate-3 shadow-2xl cursor-grabbing">
            <StickyCard id={draggedTask.id} text={draggedTask.text} color={draggedTask.color} isOverlay={true} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default App;