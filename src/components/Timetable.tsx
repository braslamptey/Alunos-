/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Clock, 
  MapPin, 
  Plus, 
  Trash2, 
  CalendarDays, 
  Calendar,
  X 
} from 'lucide-react';
import { Subject, ClassSchedule } from '../types';
import { COLOR_MAP, WEEKDAYS_NAMES } from '../utils/storage';

interface TimetableProps {
  subjects: Subject[];
  schedules: ClassSchedule[];
  onAddSchedule: (schedule: Omit<ClassSchedule, 'id'>) => void;
  onDeleteSchedule: (id: string) => void;
}

export default function Timetable({
  subjects,
  schedules,
  onAddSchedule,
  onDeleteSchedule
}: TimetableProps) {
  // Mobile active day tracker (default to Monday = index 1, or today if today is 1-6)
  const todayDayIndex = new Date().getDay();
  const initialMobileDay = todayDayIndex === 0 ? 1 : todayDayIndex; // default to Mon if Sunday
  const [activeMobileDay, setActiveMobileDay] = useState<number>(initialMobileDay);
  
  const [isAddingSchedule, setIsAddingSchedule] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState<string>(subjects[0]?.id || '');
  const [selectedDay, setSelectedDay] = useState<number>(1); // Monday
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:35');
  const [customRoom, setCustomRoom] = useState('');

  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleAddScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubId && subjects.length > 0) {
      showNotification('Selecione uma matéria cadastrada primeiro.');
      return;
    }

    if (startTime >= endTime) {
      showNotification('O horário de início deve ser anterior ao horário de término.');
      return;
    }

    onAddSchedule({
      subjectId: selectedSubId,
      dayOfWeek: selectedDay,
      startTime,
      endTime,
      room: customRoom.trim() || undefined
    });

    setCustomRoom('');
    // keep timings as reasonable defaults
    setIsAddingSchedule(false);
    showNotification('Horário de aula agendado com sucesso!');
  };

  // Filter and sort helper
  const getSchedulesForDay = (day: number) => {
    return schedules
      .filter(s => s.dayOfWeek === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const handleClearAllSchedule = () => {
    if (confirm('Atenção: deseja limpar toda a sua grade horária de aulas semanais? Esta ação não removerá suas notas ou matérias.')) {
      schedules.forEach(s => onDeleteSchedule(s.id));
      showNotification('Grade horária zerada!');
    }
  };

  // Weekday indices to render (Monday to Friday, plus Sat/Sun optionally)
  // We'll show Monday (1) to Saturday (6). Sunday is 0.
  const WEEKDAYS_GRID = [1, 2, 3, 4, 5, 6];

  return (
    <div className="space-y-6">
      {/* Toast notifications */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 py-3.5 px-5 glass-panel shadow-2xl rounded-2xl flex items-center gap-3 text-zinc-90 w-auto text-sm select-none animate-slide-in font-sans">
          <CalendarDays className="w-4 h-4 text-indigo-505 shrink-0" />
          <span className="dark:text-white text-zinc-900">{notification}</span>
          <button onClick={() => setNotification(null)} className="ml-2 hover:text-zinc-350 text-zinc-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black font-sans text-zinc-900 dark:text-zinc-50 tracking-tight">Grade Horária de Aulas</h2>
          <p className="text-zinc-400 text-xs md:text-sm">Acompanhe e organize os dias e horários das suas aulas semanais.</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          {schedules.length > 0 && (
            <button
              onClick={handleClearAllSchedule}
              className="px-4 py-2.5 rounded-2xl border border-slate-205/30 dark:border-white/5 hover:bg-white/10 dark:hover:bg-white/5 text-zinc-650 dark:text-zinc-350 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              Zerar Grade
            </button>
          )}

          <button
            onClick={() => {
              if (subjects.length === 0) {
                showNotification('Adicione uma matéria em "Matérias" primeiro para montar seu horário!');
                return;
              }
              setIsAddingSchedule(true);
            }}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Adicionar Aula
          </button>
        </div>
      </div>

      {subjects.length === 0 && (
        <div className="text-center py-12 px-6 glass-panel rounded-3xl border border-slate-200/40 dark:border-white/5 shadow-md">
          <Calendar className="w-10 h-10 text-zinc-450 mx-auto mb-3" />
          <p className="text-sm text-zinc-500">Para poder usar a grade, primeiro registre as matérias no módulo "Matérias & Boletim".</p>
        </div>
      )}

      {subjects.length > 0 && (
        <>
          {/* MOBILE TAB LIST (Hidden on tablets/desktops) */}
          <div className="md:hidden space-y-4">
            {/* Horizontal scroll of day trigger buttons */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 select-none scrollbar-none">
              {WEEKDAYS_GRID.map((day) => (
                <button
                  key={day}
                  onClick={() => setActiveMobileDay(day)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${activeMobileDay === day ? 'bg-indigo-600 text-white shadow-md' : 'glass-panel border border-slate-200/40 dark:border-white/5 text-zinc-650 dark:text-zinc-400'}`}
                >
                  {WEEKDAYS_NAMES[day].split('-')[0]}
                </button>
              ))}
            </div>

            {/* List for current day */}
            <div className="glass-panel border border-slate-200/40 dark:border-white/5 rounded-3xl p-5 space-y-4 shadow-md">
              <h3 className="font-bold text-sm text-zinc-855 dark:text-zinc-100">
                Aulas de {WEEKDAYS_NAMES[activeMobileDay]}
              </h3>

              {getSchedulesForDay(activeMobileDay).length === 0 ? (
                <div className="text-center py-8 bg-zinc-50 dark:bg-zinc-955/40 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-400 text-xs">Nenhum horário de aula neste dia. Unidade de descanso ou estudo! ☕</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {getSchedulesForDay(activeMobileDay).map((slot) => {
                    const sub = subjects.find(s => s.id === slot.subjectId);
                    if (!sub) return null;
                    const colors = COLOR_MAP[sub.color] || COLOR_MAP.violet;

                    return (
                      <div 
                        key={slot.id}
                        className="p-3.5 rounded-2xl glass-item border border-slate-200/40 dark:border-white/5 flex items-center justify-between gap-3 transition-all"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className={`w-2.5 h-8 rounded-full ${colors.bg}`} />
                          <div>
                            <h4 className="font-bold text-xs text-zinc-850 dark:text-zinc-100">{sub.name}</h4>
                            <div className="flex items-center gap-2 text-[10px] text-zinc-450 mt-1">
                              <span className="flex items-center gap-0.5 font-mono">
                                <Clock className="w-3 h-3" />
                                {slot.startTime} - {slot.endTime}
                              </span>
                              {slot.room && (
                                <span className="flex items-center gap-0.5 truncate max-w-[120px]">
                                  <MapPin className="w-3 h-3" />
                                  {slot.room}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={() => onDeleteSchedule(slot.id)}
                          className="p-2 text-zinc-450 hover:text-red-500 rounded-xl hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* DESKTOP FULL WEEK GRID VIEW (Hidden on Mobile) */}
          <div className="hidden md:grid grid-cols-6 gap-3.5 xl:gap-4 select-none">
            {WEEKDAYS_GRID.map((day) => {
              const daySchedules = getSchedulesForDay(day);
              const isToday = todayDayIndex === day;

              return (
                <div 
                  key={day}
                  className={`glass-panel border rounded-3xl p-4 flex flex-col min-h-[420px] shadow-md transition-all ${isToday ? 'border-indigo-400 bg-white/40 dark:bg-slate-900/60 ring-2 ring-indigo-550/25' : 'border-slate-200/40 dark:border-white/5'}`}
                >
                  <div className="pb-3 border-b border-zinc-150/40 dark:border-white/5 mb-3 text-center">
                    <h3 className={`text-xs font-bold tracking-tight uppercase ${isToday ? 'text-indigo-650 dark:text-indigo-400 font-extrabold' : 'text-zinc-500'}`}>
                      {WEEKDAYS_NAMES[day].split('-')[0]}
                    </h3>
                    {isToday && (
                      <span className="text-[9px] bg-indigo-50 text-indigo-750 dark:bg-indigo-950/40 dark:text-indigo-400 px-1.5 py-0.2 rounded-full font-bold uppercase mt-1 inline-block">
                        Hoje
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto max-h-[340px] pr-0.5 scrollbar-thin">
                    {daySchedules.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-center p-3">
                        <span className="text-[10px] text-zinc-450 italic">Sem aulas</span>
                      </div>
                    ) : (
                      daySchedules.map((slot) => {
                        const sub = subjects.find(s => s.id === slot.subjectId);
                        if (!sub) return null;
                        const colors = COLOR_MAP[sub.color] || COLOR_MAP.violet;

                        return (
                          <div 
                            key={slot.id}
                            className={`group relative p-3 rounded-2xl border ${colors.border} ${colors.lightBg} hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[90px]`}
                          >
                            <div>
                              <h4 className="font-extrabold text-[11px] leading-tight text-zinc-800 dark:text-zinc-50 truncate filter drop-shadow-xs">
                                {sub.name}
                              </h4>
                              
                              <div className="flex items-center gap-1 text-[9px] font-mono text-zinc-500 mt-1">
                                <Clock className="w-2.5 h-2.5" />
                                {slot.startTime} - {slot.endTime}
                              </div>
                            </div>

                            <div className="flex items-center justify-between mt-2.5 pt-1.5 border-t border-zinc-150/50">
                              <span className="text-[9px] text-zinc-450 flex items-center gap-0.5 truncate max-w-[50px]">
                                {slot.room ? (
                                  <>
                                    <MapPin className="w-2 h-2 text-zinc-400" />
                                    {slot.room}
                                  </>
                                ) : (
                                  sub.room ? sub.room.split(' ')[0] : ''
                                )}
                              </span>

                              <button 
                                onClick={() => onDeleteSchedule(slot.id)}
                                className="opacity-0 group-hover:opacity-100 p-0.5 text-zinc-400 hover:text-red-500 transition-opacity rounded cursor-pointer"
                                title="Excluir aula"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ADD SCHEDULE MODAL LAYER */}
      {isAddingSchedule && (
        <div className="fixed inset-0 z-50 bg-black/40 dark:bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-panel bg-white/70 dark:bg-slate-900/70 border border-slate-200/40 dark:border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-scale-up backdrop-blur-3xl">
            <button 
              onClick={() => setIsAddingSchedule(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-zinc-400 hover:bg-white/20 dark:hover:bg-white/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black font-sans text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2 mb-1">
              <CalendarDays className="w-5 h-5 text-indigo-500" />
              Agendar Horário de Aula
            </h3>
            <p className="text-zinc-400 text-xs mb-5">Vincule os dias de aula às disciplinas para estruturar sua agenda semanal.</p>

            <form onSubmit={handleAddScheduleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-450 block">Selecione a Matéria</label>
                <select 
                  value={selectedSubId}
                  onChange={(e) => setSelectedSubId(e.target.value)}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-800 rounded-xl"
                  required
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-450 block">Dia da Semana</label>
                <select 
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(parseInt(e.target.value))}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-800 rounded-xl"
                >
                  <option value={1}>Segunda-feira</option>
                  <option value={2}>Terça-feira</option>
                  <option value={3}>Quarta-feira</option>
                  <option value={4}>Quinta-feira</option>
                  <option value={5}>Sexta-feira</option>
                  <option value={6}>Sábado</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-450 block">Horário de Início</label>
                  <input 
                    type="time" 
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-805 rounded-xl font-mono text-center"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-450 block">Horário de Término</label>
                  <input 
                    type="time" 
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-805 rounded-xl font-mono text-center"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-450 block">Local / Sala de Aula Override (Opcional)</label>
                <input 
                  type="text" 
                  placeholder="Ex: Sala de Desenho, Auditório" 
                  value={customRoom}
                  onChange={(e) => setCustomRoom(e.target.value)}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-805 rounded-xl text-zinc-850 dark:text-white"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAddingSchedule(false)}
                  className="flex-1 py-3 border border-slate-200 dark:border-zinc-800 rounded-2xl font-bold bg-white/30 dark:bg-transparent text-zinc-500 dark:text-zinc-400 hover:bg-slate-100/50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-2xl bg-indigo-650 hover:bg-indigo-700 font-bold text-white shadow hover:shadow-lg transition-all cursor-pointer"
                >
                  Confirmar Aula
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
