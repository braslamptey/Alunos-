/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building, 
  Search, 
  Trash2, 
  Plus,
  BookOpen, 
  Tag, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  X
} from 'lucide-react';
import { Course, Subject } from '../types';

interface CursosModuleProps {
  courses: Course[];
  subjects: Subject[];
  onAddCourse: (
    course: Omit<Course, 'id'>, 
    subjects: { name: string; teacher?: string; room?: string; hours?: number }[]
  ) => void;
  onDeleteCourse: (id: string) => void;
}

export default function CursosModule({ 
  courses, 
  subjects,
  onAddCourse, 
  onDeleteCourse 
}: CursosModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'cadastrar' | 'pesquisar'>('pesquisar');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Registration state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [durationHours, setDurationHours] = useState('80');
  const [description, setDescription] = useState('');

  // Course subjects state
  const [courseSubjects, setCourseSubjects] = useState<{ name: string; teacher?: string; room?: string; hours?: number }[]>([]);
  const [subNameInput, setSubNameInput] = useState('');
  const [subTeacherInput, setSubTeacherInput] = useState('');
  const [subHoursInput, setSubHoursInput] = useState('60');

  const [notification, setNotification] = useState<string | null>(null);

  const handleAddSubjectToList = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!subNameInput.trim()) return;

    setCourseSubjects([
      ...courseSubjects,
      {
        name: subNameInput.trim(),
        teacher: subTeacherInput.trim() || undefined,
        hours: parseInt(subHoursInput) || 60
      }
    ]);

    // Clear inputs
    setSubNameInput('');
    setSubTeacherInput('');
    setSubHoursInput('60');
  };

  const handleRemoveSubjectFromList = (index: number) => {
    setCourseSubjects(courseSubjects.filter((_, idx) => idx !== index));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      showNotice('Preencha os campos obrigatórios (Nome e Sigla).');
      return;
    }
    
    // Parse duration hours
    const parsedHours = parseInt(durationHours) || 80;

    onAddCourse({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      description: description.trim() || 'Sem descrição cadastrada.',
      durationHours: parsedHours
    }, courseSubjects);

    // Reset Form
    setName('');
    setCode('');
    setDurationHours('80');
    setDescription('');
    setCourseSubjects([]);
    
    showNotice('Curso criado com sucesso!');
    setActiveSubTab('pesquisar');
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const matchedCourses = courses.filter(c => {
    const query = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(query) ||
      c.code.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl -mr-10 -mt-10" />
        <div className="flex items-center gap-3">
          <BookOpen className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tight">Módulo de Cursos</h2>
            <p className="text-xs text-blue-100 font-medium">Cadastre ofertas diretivas, defina cargas de estudo e estruture sua escola</p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl border border-emerald-200 dark:border-emerald-900/40 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{notification}</span>
        </div>
      )}

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          onClick={() => setActiveSubTab('pesquisar')}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'pesquisar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Pesquisar Cursos ({courses.length})
        </button>
        <button
          onClick={() => setActiveSubTab('cadastrar')}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'cadastrar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Cadastrar Novo Curso
        </button>
      </div>

      {/* Tab: Form Cadastro */}
      {activeSubTab === 'cadastrar' && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/5 pb-2">
              <Building className="w-4 h-4" />
              Especificações do Curso
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Curso Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Nome do Curso *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Formas de Desenvolvimento Web, Técnico em TI"
                  className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                />
              </div>

              {/* Code/Sigla and Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Sigla/Abreviatura *</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ex: INF, TI, MAT"
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 text-center"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Carga Horária (horas)</label>
                  <input
                    type="number"
                    value={durationHours}
                    onChange={(e) => setDurationHours(e.target.value)}
                    placeholder="Ex: 120"
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 text-center"
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Descrição do Curso</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalhes sobre a grade curricular e objetivos da formação"
                className="w-full h-24 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl p-3.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 resize-none"
              />
            </div>

            {/* Disciplinas do Curso */}
            <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-3">
              <h4 className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-widest flex items-center gap-1.5 pb-1">
                <BookOpen className="w-4 h-4 text-blue-500" />
                Estrutura de Disciplinas (Matérias)
              </h4>
              <p className="text-[10.5px] text-slate-400 font-medium">Cadastre quais matérias farão parte desse curso para serem usadas nas pautas de chamadas, boletins de notas e relatórios.</p>
              
              {/* Add form inputs row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-200/50 dark:border-white/5">
                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Nome da Disciplina / Cadeira</label>
                  <input
                    type="text"
                    value={subNameInput}
                    onChange={(e) => setSubNameInput(e.target.value)}
                    placeholder="Ex: Introdução ao Algoritmo, Anatomia I"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-4 space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Professor Responsável (Opcional)</label>
                  <input
                    type="text"
                    value={subTeacherInput}
                    onChange={(e) => setSubTeacherInput(e.target.value)}
                    placeholder="Ex: Prof. José da Silva"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Carga Horária (horas)</label>
                  <input
                    type="number"
                    value={subHoursInput}
                    onChange={(e) => setSubHoursInput(e.target.value)}
                    placeholder="60"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 text-center"
                  />
                </div>

                <div className="sm:col-span-1">
                  <button
                    type="button"
                    onClick={handleAddSubjectToList}
                    className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center cursor-pointer h-[38px]"
                    title="Adicionar à lista"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Listed added subjects */}
              {courseSubjects.length > 0 ? (
                <div className="space-y-1.5 pt-2">
                  <label className="text-[9px] font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-wider block">Disciplinas inseridas no curso ({courseSubjects.length}):</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {courseSubjects.map((sub, index) => (
                      <div 
                        key={index} 
                        className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-150 dark:border-white/5 rounded-xl flex justify-between items-center text-xs shadow-sm hover:border-blue-200 dark:hover:border-blue-900/30 transition-colors"
                      >
                        <div className="truncate max-w-[85%] pr-2">
                          <p className="font-extrabold text-slate-800 dark:text-slate-200 truncate">{sub.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {sub.teacher ? sub.teacher : 'Sem prof.'} • {sub.hours}h
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSubjectFromList(index)}
                          className="p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-405 hover:text-red-500 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-blue-50/20 dark:bg-blue-950/10 border border-dashed border-blue-105 dark:border-blue-950/30 rounded-xl text-center">
                  <p className="text-[10.5px] italic text-blue-600 dark:text-blue-400 font-semibold">Nenhuma disciplina adicionada. Digite os dados acima e clique no botão "+" para montar a grade curricular.</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-[#2196f3] text-white font-black text-xs tracking-wider uppercase rounded-xl hover:bg-blue-600 transition-colors shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              CRIAR NOVO CURSO
            </button>
          </div>
        </form>
      )}

      {/* Tab: Pesquisa */}
      {activeSubTab === 'pesquisar' && (
        <div className="space-y-4">
          
          <div className="flex bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200/40 dark:border-white/5 items-center gap-3">
            <Search className="w-5 h-5 text-slate-450 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por nome de curso, e-mail/sigla..."
              className="bg-transparent w-full text-xs outline-none text-slate-800 dark:text-slate-100"
            />
          </div>

          {matchedCourses.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900/30 rounded-2xl border border-slate-200/50 dark:border-white/5">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-xs text-slate-450 font-bold">Nenhum curso cadastrado ainda.</p>
              <button 
                onClick={() => setActiveSubTab('cadastrar')} 
                className="mt-3 text-xs text-blue-500 font-bold underline cursor-pointer"
              >
                Cadastrar o primeiro curso institucional
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {matchedCourses.map((c) => (
                <div 
                  key={c.id} 
                  className="bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-blue-500 shrink-0" />
                        <span className="font-mono text-xs font-bold bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded text-blue-600 dark:text-blue-400 uppercase">
                          {c.code}
                        </span>
                      </div>
                      <button
                        onClick={() => onDeleteCourse(c.id)}
                        className="p-1 px-2 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        title="Excluir curso"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="font-black text-xs text-slate-800 dark:text-slate-100 leading-snug">{c.name}</h4>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400 font-medium line-clamp-2">{c.description}</p>

                    {/* Course specific subjects */}
                    <div className="pt-2 pb-1">
                      <span className="text-[9.5px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Grade Curricular:</span>
                      {(() => {
                        const courseSpecificSubjects = subjects.filter(s => s.courseId === c.id);
                        return courseSpecificSubjects.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto pr-1">
                            {courseSpecificSubjects.map(sub => (
                              <span key={sub.id} className="text-[9px] px-2 py-0.5 bg-slate-50 dark:bg-slate-950/40 rounded text-slate-650 dark:text-slate-400 border border-slate-100 dark:border-white/5 font-bold" title={sub.name}>
                                {sub.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[9px] text-slate-405 italic">Sem disciplinas vinculadas.</span>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[10px] font-bold text-slate-405 uppercase tracking-wider font-mono">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Carga Horária: {c.durationHours} horas</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
