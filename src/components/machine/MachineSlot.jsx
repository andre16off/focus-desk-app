import { useDroppable } from '@dnd-kit/core';
import { useState, useEffect, useRef } from 'react';
import { StickyCard } from '../board/StickyCard';
import { Coffee, Play, Pause, Volume2, VolumeX, Sparkles, Focus } from 'lucide-react';

export const MachineSlot = ({ activeTask, onComplete }) => {
  const { isOver, setNodeRef } = useDroppable({ id: 'focus-machine-slot' });
  const FOCUS_TIME = 1500; const BREAK_TIME = 300;

  const [mode, setMode] = useState(() => localStorage.getItem('focus-machine-mode') || (activeTask ? 'FOCUS' : 'IDLE'));
  const [timeLeft, setTimeLeft] = useState(() => { const saved = localStorage.getItem('focus-machine-time'); return saved ? parseInt(saved) : FOCUS_TIME; });
  const [isPaused, setIsPaused] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);

  const audioRef = useRef(new Audio('/audio/lofi.mp3'));
  const chimeRef = useRef(new Audio('/audio/chime.mp3'));

  // (Lógica de efectos sin cambios...)
  useEffect(() => { localStorage.setItem('focus-machine-time', timeLeft); localStorage.setItem('focus-machine-mode', mode); }, [timeLeft, mode]);
  useEffect(() => { if (mode === 'IDLE') document.title = "Focus Desk App"; else { const status = mode === 'FOCUS' ? 'Focus' : 'Break'; document.title = `(${formatTime(timeLeft)}) ${status} - Focus Desk`; }}, [timeLeft, mode]);
  useEffect(() => { if (activeTask && mode === 'IDLE') { setMode('FOCUS'); setTimeLeft(FOCUS_TIME); setIsPaused(false); } else if (!activeTask && mode === 'FOCUS') { setMode('IDLE'); setTimeLeft(FOCUS_TIME); setIsPaused(false); audioRef.current.pause(); }}, [activeTask, mode]);
  useEffect(() => { audioRef.current.loop = true; audioRef.current.volume = isMuted ? 0 : volume; let interval = null; if ((mode === 'FOCUS' || mode === 'BREAK') && timeLeft > 0 && !isPaused) { audioRef.current.play().catch(e => console.log(e)); interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000); } else if (isPaused || timeLeft === 0) { audioRef.current.pause(); clearInterval(interval); if (timeLeft === 0) { chimeRef.current.play().catch(e => console.log(e)); if (mode === 'FOCUS') { setTimeout(() => { onComplete(); setMode('BREAK'); setTimeLeft(BREAK_TIME); }, 1500); } else if (mode === 'BREAK') { setTimeout(() => { setMode('IDLE'); setTimeLeft(FOCUS_TIME); }, 1500); } } } return () => clearInterval(interval); }, [timeLeft, mode, isPaused, isMuted, volume, onComplete]);

  const formatTime = (seconds) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

  // ================= VISTAS ELEGANTES ACTUALIZADAS =================

  // VISTA 1: MODO FOCUS (Vidrio Oscuro Índigo Profundo - Inmersivo)
  if (mode === 'FOCUS' && activeTask) {
    return (
      <div className="w-[450px] h-[450px] bg-indigo-950/80 backdrop-blur-[20px] rounded-[3rem] border border-indigo-800/50 shadow-2xl shadow-indigo-900/30 flex flex-col items-center justify-center transition-all p-10 relative overflow-hidden group text-white">
        {/* Brillo sutil interno */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-800/20 to-transparent opacity-30 pointer-events-none"></div>
        
        {/* Controles Audio (Dark Mode Glass) */}
        <div className="absolute top-6 right-6 flex items-center gap-3 bg-white/10 backdrop-blur-md p-2 rounded-full border border-white/10 shadow-sm z-20 hover:bg-white/20 transition">
          <button onClick={() => setIsMuted(!isMuted)} className="text-white/80 hover:text-white transition">
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <input type="range" min="0" max="1" step="0.1" value={volume} onChange={(e) => { setVolume(parseFloat(e.target.value)); if (isMuted) setIsMuted(false); }} 
            className="w-16 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full" />
        </div>

        <div className="relative z-10 mb-8 text-center">
             {/* Temporizador Blanco Nítido */}
             <span className={`text-8xl font-bold tracking-tighter text-white drop-shadow-lg ${isPaused ? 'opacity-50' : ''} transition-opacity`}>
              {formatTime(timeLeft)}
            </span>
            <div className="flex items-center justify-center gap-2 text-indigo-200/80 text-xs font-bold uppercase tracking-widest mt-3">
                {!isPaused && <Focus size={14} className="animate-pulse"/>}
                {isPaused ? "Session Paused" : "Deep Focus Mode"}
            </div>
        </div>

        {/* La tarjeta se adapta al modo oscuro automáticamente por sus clases */}
        <div className="w-full z-10 scale-95">
          <StickyCard id={activeTask.id} text={activeTask.text} color={activeTask.color} />
        </div>

        <button onClick={() => setIsPaused(!isPaused)} className={`mt-8 flex items-center gap-3 px-8 py-3 rounded-full font-bold uppercase tracking-wider text-sm shadow-lg hover:shadow-xl transition-all active:scale-95 z-10 border ${isPaused ? 'bg-white text-indigo-950 border-white hover:bg-indigo-50' : 'bg-indigo-600/80 text-white border-indigo-500/50 hover:bg-indigo-600 backdrop-blur-md'}`}>
          {isPaused ? <Play size={16} fill="currentColor"/> : <Pause size={16} fill="currentColor"/>}
          {isPaused ? "Resume" : "Pause"}
        </button>
      </div>
    );
  }

  // VISTA 2: MODO BREAK (Vidrio Claro Azul Cielo - Refrescante)
  if (mode === 'BREAK') {
    return (
      <div className="w-[450px] h-[450px] bg-sky-100/60 backdrop-blur-2xl rounded-[3rem] border border-sky-200/50 shadow-2xl shadow-sky-200/20 flex flex-col items-center justify-center transition-all p-10 relative overflow-hidden text-sky-900">
        <button onClick={() => setIsPaused(!isPaused)} className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 bg-white/40 backdrop-blur-md text-sky-800 text-xs font-bold rounded-full border border-white/40 shadow-sm hover:bg-white/60 transition z-20">
          {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
          {isPaused ? "RESUME" : "PAUSE"}
        </button>

        <div className="bg-sky-200/50 p-5 rounded-full mb-6 animate-bounce-slow z-10 backdrop-blur-sm">
             <Coffee size={40} className="text-sky-700" strokeWidth={1.5} />
        </div>
        
        <span className="text-7xl font-bold tracking-tighter text-sky-800 drop-shadow-sm mb-2 z-10">
          {formatTime(timeLeft)}
        </span>
        <p className="font-medium text-sky-700/80 text-center text-lg z-10">Time to recharge.</p>
      </div>
    );
  }

  // VISTA 3: MODO IDLE (Vidrio Limpio Elegante)
  const machineStyle = isOver 
    ? 'bg-indigo-50/60 border-indigo-300/50 shadow-[0_0_50px_-15px_rgba(99,102,241,0.3)] scale-105 backdrop-blur-2xl' 
    : 'bg-white/40 border-white/50 shadow-xl hover:shadow-2xl hover:border-white/70 backdrop-blur-xl';

  return (
    <div ref={setNodeRef} className={`w-[450px] h-[450px] rounded-[3rem] border-2 flex flex-col items-center justify-center transition-all duration-500 ease-out group ${machineStyle}`}>
      <h2 className="text-2xl font-bold text-slate-700/50 mb-4 tracking-tight absolute top-12">Focus Engine</h2>
      <div className={`text-7xl font-bold tracking-tighter transition-colors duration-300 ${isOver ? 'text-indigo-600 drop-shadow-sm' : 'text-slate-300 group-hover:text-slate-400'}`}>
        25:00
      </div>
      <p className={`mt-4 text-sm font-bold uppercase tracking-widest transition-colors duration-300 flex items-center gap-2 ${isOver ? 'text-indigo-600' : 'text-slate-400/60 group-hover:text-slate-500'}`}>
        {isOver ? ( <><Sparkles size={16}/> Drop to start focus</> ) : "Drag task here"}
      </p>
    </div>
  );
};