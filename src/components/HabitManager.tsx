import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Habit } from '../types';
import { Plus, Trash2, Edit2, Calendar, Clock, Sparkles, Check, X } from 'lucide-react';

interface HabitManagerProps {
  habits: Habit[];
  onAddHabit: (habit: Habit) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (id: string) => void;
  themeColor: string;
}

const TEMPLATES = [
  { name: 'Estudiar matemáticas', desc: 'Resolver ejercicios o estudiar teoría para el examen.', category: 'estudiar', icon: '📐' },
  { name: 'Hacer ejercicio', desc: 'Calistenia, salir a correr o ir al gimnasio.', category: 'ejercicio', icon: '💪' },
  { name: 'Dormir 8 horas', desc: 'Dormir temprano para reparar cuerpo y mente.', category: 'dormir', icon: '🌙' },
  { name: 'Leer 20 minutos', desc: 'Sumergirse en un libro para adquirir conocimiento.', category: 'leer', icon: '📖' },
  { name: 'Tender la cama', desc: 'Completa la primera tarea del día para establecer el orden.', category: 'disciplina', icon: '🛏️' },
];

export default function HabitManager({ habits, onAddHabit, onEditHabit, onDeleteHabit, themeColor }: HabitManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequencyType, setFrequencyType] = useState<'diario' | 'semanal' | 'personalizado'>('diario');
  const [frequencyValue, setFrequencyValue] = useState(1);
  const [category, setCategory] = useState<'estudiar' | 'ejercicio' | 'dormir' | 'leer' | 'disciplina'>('disciplina');
  const [timeValue, setTimeValue] = useState<number>(20);

  const openAddModal = () => {
    setEditingHabit(null);
    setName('');
    setDescription('');
    setFrequencyType('diario');
    setFrequencyValue(1);
    setCategory('disciplina');
    setTimeValue(20);
    setIsOpen(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setName(habit.name);
    setDescription(habit.description);
    setFrequencyType(habit.frequencyType);
    setFrequencyValue(habit.frequencyValue);
    setCategory(habit.category);
    setTimeValue(habit.timeValue || 20);
    setIsOpen(true);
  };

  const selectTemplate = (t: typeof TEMPLATES[0]) => {
    setName(t.name);
    setDescription(t.desc);
    setCategory(t.category as any);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingHabit) {
      onEditHabit({
        ...editingHabit,
        name: name.trim(),
        description: description.trim(),
        frequencyType,
        frequencyValue,
        category,
        timeValue,
      });
    } else {
      const newHabit: Habit = {
        id: `h_${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        frequencyType,
        frequencyValue,
        startDate: new Date().toISOString().split('T')[0],
        streak: 0,
        history: [],
        category,
        timeValue,
      };
      onAddHabit(newHabit);
    }
    setIsOpen(false);
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-100 tracking-tight">Tus Metas Activas</h2>
          <p className="text-xs text-slate-400">Tú creas las reglas. Desbloquea Gods al completarlas.</p>
        </div>
        <button
          onClick={openAddModal}
          style={{ backgroundColor: themeColor }}
          className="flex items-center gap-1 px-4 py-2.5 rounded-2xl font-black text-slate-950 text-xs shadow-lg active:scale-95 transition-transform"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Nueva Meta
        </button>
      </div>

      <div className="space-y-3">
        {habits.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-2xl">
            <p className="text-slate-400 text-sm font-semibold">No tienes metas creadas todavía.</p>
            <p className="text-slate-500 text-xs mt-1">¡Presiona 'Nueva Meta' para comenzar tu deificación!</p>
          </div>
        ) : (
          habits.map((habit) => (
            <div
              key={habit.id}
              className="flex items-center justify-between p-4 bg-slate-900/60 border-2 border-slate-800 hover:border-slate-700/80 rounded-2xl transition-all"
            >
              <div className="flex gap-3.5 items-center">
                <span className="text-2xl p-2 bg-slate-800 rounded-xl">
                  {habit.category === 'estudiar' ? '📚' : habit.category === 'ejercicio' ? '💪' : habit.category === 'dormir' ? '🌙' : habit.category === 'leer' ? '📖' : '⚡'}
                </span>
                <div>
                  <h4 className="font-bold text-slate-100 text-sm">{habit.name}</h4>
                  <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">{habit.description}</p>
                  <div className="flex gap-3 mt-1.5 text-[10px] font-bold font-mono text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {habit.frequencyType === 'diario' ? 'Diario' : `${habit.frequencyValue}x Semanal`}
                    </span>
                    {habit.timeValue && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {habit.timeValue} mins
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => openEditModal(habit)}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteHabit(habit.id)}
                  className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Dynamic Habit Edit/Creation Dialog Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-black text-slate-100 flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  {editingHabit ? 'Editar Meta Celestial' : 'Nueva Meta Celestial'}
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!editingHabit && (
                <div className="mb-5">
                  <label className="text-[11px] font-bold text-slate-400 block mb-2">💡 Plantillas Rápidas</label>
                  <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
                    {TEMPLATES.map((t, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => selectTemplate(t)}
                        className="whitespace-nowrap px-3 py-1.5 bg-slate-800/60 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl border border-slate-700/40 flex items-center gap-1"
                      >
                        <span>{t.icon}</span>
                        <span>{t.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Nombre de la Meta</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Dormir temprano, Estudiar historia..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2.5 px-3 rounded-xl focus:outline-none focus:border-blue-500 font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Descripción</label>
                  <textarea
                    placeholder="¿Cuál es tu pacto o por qué es importante?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2 px-3 rounded-xl focus:outline-none focus:border-blue-500 text-xs"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Categoría</label>
                    <select
                      value={category}
                      onChange={(e: any) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border-2 border-slate-800 text-slate-200 py-2.5 px-2 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      <option value="disciplina">⚡ Disciplina General</option>
                      <option value="estudiar">📚 Estudiar</option>
                      <option value="ejercicio">💪 Ejercicio</option>
                      <option value="dormir">🌙 Dormir</option>
                      <option value="leer">📖 Leer</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Frecuencia</label>
                    <select
                      value={frequencyType}
                      onChange={(e: any) => setFrequencyType(e.target.value)}
                      className="w-full bg-slate-950 border-2 border-slate-800 text-slate-200 py-2.5 px-2 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      <option value="diario">Todos los días</option>
                      <option value="semanal">Semanal</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {frequencyType === 'semanal' && (
                    <div>
                      <label className="text-xs font-bold text-slate-400 block mb-1">Veces por Semana</label>
                      <input
                        type="number"
                        min={1}
                        max={7}
                        value={frequencyValue}
                        onChange={(e) => setFrequencyValue(parseInt(e.target.value))}
                        className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2 px-3 rounded-xl font-bold text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Tiempo (Minutos)</label>
                    <input
                      type="number"
                      min={5}
                      max={480}
                      value={timeValue}
                      onChange={(e) => setTimeValue(parseInt(e.target.value))}
                      className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2 px-3 rounded-xl font-bold text-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-2xl text-xs transition-all active:scale-95"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: themeColor }}
                    className="flex-1 py-3 text-slate-950 font-black rounded-2xl text-xs shadow-lg transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    {editingHabit ? 'Guardar Cambios' : 'Decretar Meta'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
