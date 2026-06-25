/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  User, 
  MapPin, 
  BookOpen, 
  Clock, 
  AlertTriangle, 
  ChevronLeft, 
  Award, 
  Info,
  CalendarDays,
  X
} from 'lucide-react';
import { Subject, Grade, Absence, SubjectColor, AppSettings } from '../types';
import { COLOR_MAP } from '../utils/storage';

interface SubjectsProps {
  subjects: Subject[];
  grades: Grade[];
  absences: Absence[];
  settings: AppSettings;
  preSelectedSubjectId?: string | null;
  onClearPreSelectedSubjectId?: () => void;
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onDeleteSubject: (subjectId: string) => void;
  onAddGrade: (grade: Omit<Grade, 'id'>) => void;
  onDeleteGrade: (gradeId: string) => void;
  onAddAbsence: (absence: Omit<Absence, 'id'>) => void;
  onDeleteAbsence: (absenceId: string) => void;
}

export default function Subjects({
  subjects,
  grades,
  absences,
  settings,
  preSelectedSubjectId,
  onClearPreSelectedSubjectId,
  onAddSubject,
  onDeleteSubject,
  onAddGrade,
  onDeleteGrade,
  onAddAbsence,
  onDeleteAbsence
}: SubjectsProps) {
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [isAddingSubject, setIsAddingSubject] = useState(false);

  // Form State: Subject
  const [newSubName, setNewSubName] = useState('');
  const [newSubTeacher, setNewSubTeacher] = useState('');
  const [newSubColor, setNewSubColor] = useState<SubjectColor>('violet');
  const [newSubRoom, setNewSubRoom] = useState('');
  const [newSubMinGrade, setNewSubMinGrade] = useState('6.0');
  const [newSubHours, setNewSubHours] = useState('60');

  // Form State: Grade
  const [isAddingGrade, setIsAddingGrade] = useState(false);
  const [newGradeTitle, setNewGradeTitle] = useState('');
  const [newGradeValue, setNewGradeValue] = useState('');
  const [newGradeWeight, setNewGradeWeight] = useState('1.0');
  const [newGradeDate, setNewGradeDate] = useState(new Date().toISOString().split('T')[0]);

  // Form State: Absence
  const [isAddingAbsence, setIsAddingAbsence] = useState(false);
  const [newAbsenceCount, setNewAbsenceCount] = useState('2');
  const [newAbsenceDate, setNewAbsenceDate] = useState(new Date().toISOString().split('T')[0]);

  const [notification, setNotification] = useState<string | null>(null);

  // Link preselected subject from dashboard clicking
  useEffect(() => {
    if (preSelectedSubjectId) {
      setSelectedSubId(preSelectedSubjectId);
      // clear the deep link parameter after handling
      if (onClearPreSelectedSubjectId) {
        onClearPreSelectedSubjectId();
      }
    }
  }, [preSelectedSubjectId]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const selectedSub = subjects.find(s => s.id === selectedSubId);

  // Calculations for selected Subject
  const selectedSubGrades = selectedSubId ? grades.filter(g => g.subjectId === selectedSubId) : [];
  const selectedSubAbsences = selectedSubId ? absences.filter(a => a.subjectId === selectedSubId) : [];
  const totalAbsencesCount = selectedSubAbsences.reduce((acc, curr) => acc + curr.count, 0);

  const calculateWeightedAverage = (): number | null => {
    if (selectedSubGrades.length === 0) return null;
    let sum = 0;
    let totalWeight = 0;
    selectedSubGrades.forEach(g => {
      sum += g.value * g.weight;
      totalWeight += g.weight;
    });
    return totalWeight > 0 ? Number((sum / totalWeight).toFixed(2)) : null;
  };

  const subjectAvg = calculateWeightedAverage();
  const passingGrade = selectedSub?.minGradeNeeded ?? settings.minPassingGrade;
  
  // Hours & absences percentage
  const totalHours = selectedSub?.totalHours ?? 60;
  const maxAllowedAbsences = Math.round(totalHours * (settings.maxAbsencesPercent / 100));
  const absencePercent = maxAllowedAbsences > 0 ? (totalAbsencesCount / maxAllowedAbsences) * 100 : 0;
  const isPassingGrade = subjectAvg !== null ? subjectAvg >= passingGrade : true;
  const isPassingAttendance = totalAbsencesCount <= maxAllowedAbsences;

  const handleCreateSubjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;

    onAddSubject({
      name: newSubName.trim(),
      teacher: newSubTeacher.trim() || undefined,
      color: newSubColor,
      room: newSubRoom.trim() || undefined,
      minGradeNeeded: parseFloat(newSubMinGrade) || 6.0,
      totalHours: parseInt(newSubHours) || 60
    });

    // Reset forms
    setNewSubName('');
    setNewSubTeacher('');
    setNewSubColor('violet');
    setNewSubRoom('');
    setNewSubMinGrade('6.0');
    setNewSubHours('60');
    setIsAddingSubject(false);
    showNotification('Nova matéria criada com sucesso!');
  };

  const handleAddGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubId || !newGradeTitle.trim()) return;

    const val = parseFloat(newGradeValue);
    const weight = parseFloat(newGradeWeight);

    if (isNaN(val) || val < 0 || val > 10) {
      showNotification('A nota deve ser um valor numérico entre 0.0 e 10.0.');
      return;
    }

    onAddGrade({
      subjectId: selectedSubId,
      title: newGradeTitle.trim(),
      value: val,
      weight: isNaN(weight) ? 1.0 : weight,
      date: newGradeDate
    });

    setNewGradeTitle('');
    setNewGradeValue('');
    setNewGradeWeight('1.0');
    setIsAddingGrade(false);
    showNotification('Nota salva no boletim!');
  };

  const handleAddAbsenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubId) return;

    const count = parseInt(newAbsenceCount);
    if (isNaN(count) || count <= 0) {
      showNotification('A quantidade de faltas deve ser pelo menos 1 aula.');
      return;
    }

    onAddAbsence({
      subjectId: selectedSubId,
      count,
      date: newAbsenceDate
    });

    setIsAddingAbsence(false);
    showNotification('Ausências adicionadas com sucesso!');
  };

  const handleDeleteSubClick = (id: string) => {
    if (confirm('Tem certeza de que deseja remover esta matéria e todo o histórico de notas, faltas e horários vinculados a ela? Esta operação é irreversível.')) {
      onDeleteSubject(id);
      setSelectedSubId(null);
      showNotification('Matéria removida com sucesso!');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 py-3.5 px-5 glass-panel shadow-2xl rounded-2xl flex items-center gap-3 text-zinc-900 dark:text-white text-sm select-none animate-slide-in font-sans">
          <Info className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} className="ml-2 hover:text-zinc-300 text-zinc-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Breadcrumb controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {selectedSubId && (
            <button 
              onClick={() => setSelectedSubId(null)}
              className="p-2 border border-slate-205/30 dark:border-white/5 rounded-xl hover:bg-white/20 dark:hover:bg-white/5 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
              title="Voltar para matérias"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h2 className="text-xl md:text-2xl font-black font-sans text-zinc-900 dark:text-zinc-50 tracking-tight">
              {selectedSubId ? selectedSub?.name : 'Matérias & Boletim'}
            </h2>
            <p className="text-zinc-400 text-xs md:text-sm dark:text-zinc-400">
              {selectedSubId 
                ? 'Histórico completo de notas, faltas e controle de metas.' 
                : 'Cadastre suas disciplinas, professores e acompanhe o aproveitamento.'}
            </p>
          </div>
        </div>

        {!selectedSubId && (
          <button
            onClick={() => setIsAddingSubject(true)}
            className="px-4 py-2.5 rounded-2xl bg-indigo-650 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Adicionar Matéria
          </button>
        )}
      </div>

      {/* Grid of subjects */}
      {!selectedSubId ? (
        <>
          {subjects.length === 0 ? (
            <div className="text-center py-16 px-6 glass-panel rounded-3xl border border-dashed border-slate-200/40 dark:border-white/5 shadow-lg">
              <BookOpen className="w-12 h-12 text-zinc-450 mx-auto mb-4" />
              <h3 className="font-bold text-zinc-850 dark:text-zinc-300">Nenhuma matéria criada!</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">EduGestor precisa que você cadastre suas matérias para começar a calcular notas e monitorar as faltas escolares.</p>
              <button
                onClick={() => setIsAddingSubject(true)}
                className="mt-5 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" />
                Criar Primeira Matéria
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {subjects.map((sub) => {
                const schema = COLOR_MAP[sub.color] || COLOR_MAP.violet;
                const subGrades = grades.filter(g => g.subjectId === sub.id);
                const subAbsences = absences.filter(a => a.subjectId === sub.id);
                const countFaltas = subAbsences.reduce((acc, curr) => acc + curr.count, 0);

                // calculate average
                let weightedSum = 0;
                let weightTotal = 0;
                subGrades.forEach(g => {
                  weightedSum += g.value * g.weight;
                  weightTotal += g.weight;
                });
                const average = weightTotal > 0 ? Number((weightedSum / weightTotal).toFixed(2)) : null;

                const limitAbsences = Math.round((sub.totalHours || 60) * (settings.maxAbsencesPercent / 100));
                const attendanceDanger = limitAbsences > 0 && countFaltas / limitAbsences > 0.8;

                return (
                  <div 
                    key={sub.id}
                    onClick={() => setSelectedSubId(sub.id)}
                    className="group glass-panel border border-slate-200/40 dark:border-white/5 shadow-md rounded-3xl p-5 hover:border-indigo-400/30 dark:hover:border-zinc-700 transition-all duration-300 cursor-pointer flex flex-col justify-between hover:translate-y-[-1px] relative overflow-hidden"
                  >
                    {/* Artistic color bar on side */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${schema.bg} opacity-80 group-hover:opacity-100 transition-opacity`} />
                    
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="min-w-0 pl-1.5">
                          <h3 className="font-bold text-sm text-zinc-855 dark:text-zinc-100 truncate">{sub.name}</h3>
                          {sub.teacher && (
                            <span className="text-[11px] text-zinc-400 font-medium block truncate mt-0.5">{sub.teacher}</span>
                          )}
                        </div>
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-tight ${average !== null ? (average >= sub.minGradeNeeded ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-red-400') : 'bg-slate-50 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                          {average !== null ? `MÉDIA: ${average}` : 'SEM NOTA'}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-4 text-xs text-zinc-500 font-mono">
                        {sub.room && (
                          <span className="flex items-center gap-1 min-w-0 max-w-[120px] truncate">
                            <MapPin className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                            {sub.room}
                          </span>
                        )}
                        <span className="flex items-center gap-1 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          {sub.totalHours || 60} horas
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-slate-255/15 dark:border-white/5 flex items-center justify-between text-xs text-zinc-400 pl-1.5">
                      <span className="text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                        Faltas: <strong className={`font-mono ${attendanceDanger ? 'text-red-650 dark:text-red-400 font-extrabold' : 'text-zinc-700 dark:text-zinc-300'}`}>{countFaltas} / {limitAbsences}</strong>
                      </span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                        Ver Boletim ➔
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          {/* Header detail summary with accent color background */}
          <div className="p-6 glass-panel rounded-3xl border border-slate-200/40 dark:border-white/5 shadow-lg relative overflow-hidden">
            {/* Dynamic corner indicator styling */}
            <div className={`absolute top-0 left-0 w-2 h-full ${COLOR_MAP[selectedSub.color]?.bg}`} />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 pl-2.5">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full text-white ${COLOR_MAP[selectedSub.color]?.bg}`}>
                    Matéria Ativa
                  </span>
                  {selectedSub.room && (
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1 bg-white/10 dark:bg-zinc-850 px-2 py-0.5 rounded-md">
                      <MapPin className="w-3 h-3 text-zinc-400" />
                      {selectedSub.room}
                    </span>
                  )}
                </div>
                <h3 className="text-xl md:text-2xl font-black font-sans text-zinc-900 dark:text-zinc-100 tracking-tight">{selectedSub.name}</h3>
                
                <div className="flex items-center gap-4 text-xs text-zinc-500">
                  {selectedSub.teacher && (
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      <strong>Docente:</strong> {selectedSub.teacher}
                    </span>
                  )}
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-zinc-400" />
                    <strong>Carga Horária:</strong> {selectedSub.totalHours || 60} h
                  </span>
                </div>
              </div>

              {/* Status metrics widget */}
              <div className="flex items-center gap-3 w-full md:w-auto self-stretch md:self-auto justify-end">
                <div className="p-3 glass-item border border-slate-200/30 dark:border-white/5 rounded-2xl text-center shrink-0 min-w-24">
                  <span className="text-[10px] text-zinc-400 font-sans block uppercase">Boletim Final</span>
                  <div className={`text-2xl font-bold font-sans tracking-tight ${subjectAvg !== null ? (isPassingGrade ? 'text-emerald-650 dark:text-emerald-400' : 'text-red-550 dark:text-red-400') : 'text-zinc-500'}`}>
                    {subjectAvg !== null ? subjectAvg : '-.-'}
                  </div>
                  <span className="text-[9px] text-zinc-400 font-sans">Meta: {passingGrade}</span>
                </div>

                <div className="p-3 glass-item border border-slate-205/30 dark:border-white/5 rounded-2xl text-center shrink-0 min-w-24">
                  <span className="text-[10px] text-zinc-400 font-sans block uppercase">Falta Limite</span>
                  <div className={`text-2xl font-bold font-sans tracking-tight ${isPassingAttendance ? 'text-zinc-800 dark:text-zinc-100' : 'text-red-550'}`}>
                    {totalAbsencesCount} / {maxAllowedAbsences}
                  </div>
                  <span className="text-[9px] text-zinc-400 font-sans">Restam : {Math.max(0, maxAllowedAbsences - totalAbsencesCount)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Info Alerts Block */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
            {subjectAvg !== null && !isPassingGrade && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-150 dark:border-rose-900/60 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-650 dark:text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-red-800 dark:text-red-400 text-xs">Média abaixo do esperado</h4>
                  <p className="text-[11px] text-red-600 dark:text-red-400/80 mt-1 leading-normal">
                    Sua média atual ({subjectAvg}) está abaixo da média mínima exigida ({passingGrade}) configurada para esta disciplina. Fale com o {selectedSub.teacher || 'professor'} e faça reforço!
                  </p>
                </div>
              </div>
            )}

            {!isPassingAttendance && (
              <div className="p-4 rounded-2xl bg-red-50 dark:bg-rose-950/20 border border-red-150 dark:border-rose-900/60 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-650 dark:text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-red-800 dark:text-red-400 text-xs">Atenção Extrema: Reprovação por Frequência</h4>
                  <p className="text-[11px] text-red-600 dark:text-red-400/80 mt-1 leading-normal">
                    Você excedeu o limite máximo regulamentar de {maxAllowedAbsences} faltas para esta disciplina. Risco iminente de prejuízo acadêmico.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Grades Section (Boletim) */}
            <div className="glass-panel rounded-3xl border border-slate-205/30 p-6 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-zinc-850 dark:text-zinc-100 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-500" />
                  Boletim de Avaliações ({selectedSubGrades.length})
                </h4>
                <button 
                  onClick={() => setIsAddingGrade(!isAddingGrade)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200/30 dark:border-white/5 text-zinc-700 dark:text-zinc-300 hover:bg-white/10 dark:hover:bg-white/5 text-xs font-semibold inline-flex items-center gap-1 hover:border-indigo-400/30 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Inserir Nota
                </button>
              </div>

              {/* Add Grade Form Overlay */}
              {isAddingGrade && (
                <form onSubmit={handleAddGradeSubmit} className="p-4 bg-white/10 dark:bg-zinc-950/40 rounded-2xl border border-slate-200/40 dark:border-white/5 text-xs space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between font-bold text-zinc-700 dark:text-zinc-300">
                    <span>Nova Avaliação</span>
                    <button type="button" onClick={() => setIsAddingGrade(false)} className="text-zinc-400 hover:text-zinc-650">X</button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Título / Avaliação</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Prova Semestral, Trabalho Prático" 
                      value={newGradeTitle}
                      onChange={(e) => setNewGradeTitle(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-200/40 dark:border-white/5 rounded-xl text-zinc-850 dark:text-white"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-400">Nota (0 a 10)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        min="0"
                        max="10"
                        placeholder="Ex: 8.5" 
                        value={newGradeValue}
                        onChange={(e) => setNewGradeValue(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-200/40 dark:border-white/5 rounded-xl text-zinc-855 dark:text-white"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-400">Peso (Multiplicador)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        min="0.1"
                        placeholder="1.0" 
                        value={newGradeWeight}
                        onChange={(e) => setNewGradeWeight(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-200/40 dark:border-white/5 rounded-xl text-zinc-855 dark:text-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Data de Lançamento</label>
                    <input 
                      type="date" 
                      value={newGradeDate}
                      onChange={(e) => setNewGradeDate(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-200/40 dark:border-white/5 rounded-xl text-zinc-855 dark:text-white"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold cursor-pointer hover:bg-indigo-700 transition-colors"
                  >
                    Salvar no Boletim
                  </button>
                </form>
              )}

              {selectedSubGrades.length === 0 ? (
                <div className="text-center py-8 bg-zinc-50 dark:bg-zinc-950/20 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 text-xs">
                  Nenhuma nota inserida neste período letivo.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedSubGrades.map((grade) => {
                    return (
                      <div 
                        key={grade.id}
                        className="p-3.5 rounded-2xl glass-item hover:bg-white/20 dark:hover:bg-white/5 border border-zinc-150/45 dark:border-white/5 flex items-center justify-between transition-all"
                      >
                        <div>
                          <h5 className="font-bold text-xs text-zinc-800 dark:text-zinc-100">{grade.title}</h5>
                          <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-1">
                            <span className="font-mono">Peso: {grade.weight}</span>
                            <span>•</span>
                            <span className="font-mono">{grade.date.split('-').reverse().join('/')}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-bold font-mono px-3 py-1 rounded-xl bg-white/25 dark:bg-zinc-900 border border-zinc-150/40 dark:border-zinc-800/40 ${grade.value >= passingGrade ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-650 dark:text-red-400'}`}>
                            {grade.value.toFixed(1)}
                          </span>
                          <button 
                            onClick={() => onDeleteGrade(grade.id)}
                            className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title="Remover nota"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Absences Section (Faltas) */}
            <div className="glass-panel rounded-3xl border border-slate-205/30 p-6 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-zinc-850 dark:text-zinc-100 flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-indigo-500" />
                  Presenças & Faltas ({selectedSubAbsences.length} registros)
                </h4>
                <button 
                  onClick={() => setIsAddingAbsence(!isAddingAbsence)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200/30 dark:border-white/5 text-zinc-700 dark:text-zinc-300 hover:bg-white/10 dark:hover:bg-white/5 text-xs font-semibold inline-flex items-center gap-1 hover:border-indigo-400/30 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Registrar Falta
                </button>
              </div>

              {/* Add Absence Form Overlay */}
              {isAddingAbsence && (
                <form onSubmit={handleAddAbsenceSubmit} className="p-4 bg-white/10 dark:bg-zinc-950/40 rounded-2xl border border-slate-200/40 dark:border-white/5 text-xs space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between font-bold text-zinc-700 dark:text-zinc-300">
                    <span>Lançar Ausência</span>
                    <button type="button" onClick={() => setIsAddingAbsence(false)} className="text-zinc-400 hover:text-outline-none">X</button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-400">Faltas (Aulas)</label>
                      <input 
                        type="number" 
                        min="1"
                        value={newAbsenceCount}
                        onChange={(e) => setNewAbsenceCount(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-200/40 dark:border-white/5 rounded-xl font-mono text-zinc-855 dark:text-white"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-400">Data do Ocorrido</label>
                      <input 
                        type="date" 
                        value={newAbsenceDate}
                        onChange={(e) => setNewAbsenceDate(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-zinc-900 border border-slate-200/40 dark:border-white/5 rounded-xl text-zinc-855"
                        required
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-amber-600 text-white font-bold cursor-pointer hover:bg-amber-700 transition-colors"
                  >
                    Confirmar Registro
                  </button>
                </form>
              )}

              {/* Absences Progress meter inside detailed card */}
              <div className="p-4 glass-item rounded-2xl border border-slate-200/30 dark:border-white/5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-500 font-medium dark:text-zinc-400">Margem de Frequência Escolar</span>
                  <span className="font-semibold text-zinc-750 dark:text-zinc-350 font-mono">
                    {absencePercent.toFixed(0)}%
                  </span>
                </div>

                <div className="w-full bg-slate-200/50 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${absencePercent > 90 ? 'bg-red-650' : absencePercent > 70 ? 'bg-amber-500' : 'bg-indigo-650'}`}
                    style={{ width: `${Math.min(absencePercent, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[10px] text-zinc-400">
                  <span>Presença Mínima: {100 - settings.maxAbsencesPercent}%</span>
                  <span>Absolut Limit: {maxAllowedAbsences} aulas</span>
                </div>
              </div>

              {selectedSubAbsences.length === 0 ? (
                <div className="text-center py-6 bg-zinc-50 dark:bg-zinc-950/20 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-zinc-400 text-xs">
                  Nenhuma ausência registrada neste período! Ótimo aproveitamento! 🌟
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {selectedSubAbsences.map((absence) => {
                    return (
                      <div 
                        key={absence.id}
                        className="p-3 glass-item border border-slate-100/50 dark:border-white/5 rounded-xl flex items-center justify-between text-xs transition-all"
                      >
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                          <span className="font-semibold text-zinc-750 dark:text-zinc-250">
                            {absence.count} {absence.count === 1 ? 'ausência (aula)' : 'ausências (aulas)'}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-zinc-400">
                          <span className="font-mono text-[10px]">{absence.date.split('-').reverse().join('/')}</span>
                          <button 
                            onClick={() => onDeleteAbsence(absence.id)}
                            className="p-1 hover:bg-white/20 dark:hover:bg-white/5 rounded-lg font-bold text-zinc-400 hover:text-zinc-250 cursor-pointer"
                            title="Remover ausência"
                          >
                            X
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* Subject Actions Tray */}
          <div className="pt-6 border-t border-slate-205/30 dark:border-white/5 flex justify-between items-center">
            <button 
              onClick={() => setSelectedSubId(null)}
              className="text-xs text-zinc-400 hover:text-zinc-600 font-bold transition-all cursor-pointer"
            >
              ← Voltar para a listagem
            </button>
            <button 
              onClick={() => handleDeleteSubClick(selectedSub.id)}
              className="px-4 py-2.5 rounded-2xl bg-red-500/10 text-red-650 hover:bg-red-500/20 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Excluir Matéria
            </button>
          </div>
        </div>
      )}

      {/* CREATE NEW SUBJECT DIALOG / LAYER MODAL */}
      {isAddingSubject && (
        <div className="fixed inset-0 z-50 bg-black/40 dark:bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-panel bg-white/70 dark:bg-slate-900/70 border border-slate-200/40 dark:border-white/10 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative animate-scale-up backdrop-blur-3xl">
            <button 
              onClick={() => setIsAddingSubject(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-zinc-400 hover:bg-white/20 dark:hover:bg-white/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50 font-sans tracking-tight flex items-center gap-2 mb-1">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              Cadastrar Nova Matéria / Disciplina
            </h3>
            <p className="text-zinc-400 text-xs mb-5">Configure os dados letivos, limites e professor responsável em poucos cliques.</p>

            <form onSubmit={handleCreateSubjectSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Nome da Matéria</label>
                <input 
                  type="text" 
                  placeholder="Ex: Introdução ao Cálculo, Literatura Brasileira" 
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/40 border border-slate-200/40 dark:border-zinc-805 rounded-xl text-zinc-850 dark:text-zinc-100 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Professor(a)</label>
                  <input 
                    type="text" 
                    placeholder="Prof. Maria Albuquerque" 
                    value={newSubTeacher}
                    onChange={(e) => setNewSubTeacher(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/40 border border-slate-200/40 dark:border-zinc-805 rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Sala de Aula / Lab</label>
                  <input 
                    type="text" 
                    placeholder="Sala 105, Laboratório 2" 
                    value={newSubRoom}
                    onChange={(e) => setNewSubRoom(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/40 border border-slate-200/40 dark:border-zinc-805 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Média de Aprovação</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    min="1.0"
                    max="10.0"
                    placeholder="6.0" 
                    value={newSubMinGrade}
                    onChange={(e) => setNewSubMinGrade(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/40 border border-slate-200/40 dark:border-zinc-805 rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Carga Horária (Aulas)</label>
                  <input 
                    type="number" 
                    min="1"
                    placeholder="80" 
                    value={newSubHours}
                    onChange={(e) => setNewSubHours(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/40 border border-slate-200/40 dark:border-zinc-805 rounded-xl"
                    required
                  />
                </div>
              </div>

              {/* Color selector bubble palette */}
              <div className="space-y-1.5 pt-1">
                <label className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">Selecione uma Cor de Destaque</label>
                <div className="flex flex-wrap gap-2.5">
                  {(Object.keys(COLOR_MAP) as SubjectColor[]).map((col) => {
                    const colorDetails = COLOR_MAP[col];
                    return (
                      <button 
                        key={col}
                        type="button" 
                        onClick={() => setNewSubColor(col)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${newSubColor === col ? 'border-zinc-900 dark:border-slate-50 scale-110 shadow-sm' : 'border-transparent opacity-80'}`}
                        style={{ backgroundColor: colorDetails.hex }}
                        title={col}
                      >
                        {newSubColor === col && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-950" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAddingSubject(false)}
                  className="flex-1 py-3 border border-slate-200 dark:border-zinc-800 rounded-2xl font-bold bg-white/30 dark:bg-transparent text-zinc-500 dark:text-zinc-400 hover:bg-slate-100/50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-2xl bg-indigo-650 hover:bg-indigo-700 font-bold text-white shadow hover:shadow-lg transition-all cursor-pointer"
                >
                  Salvar Matéria
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
