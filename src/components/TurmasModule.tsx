/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Layers, 
  Home, 
  ChevronRight,
  CheckCircle2,
  AlertTriangle 
} from 'lucide-react';
import { ClassGroup, Course } from '../types';

interface TurmasModuleProps {
  classes: ClassGroup[];
  courses: Course[];
  onAddClass: (classGroup: Omit<ClassGroup, 'id'>) => void;
  onDeleteClass: (id: string) => void;
}

export default function TurmasModule({ 
  classes, 
  courses, 
  onAddClass, 
  onDeleteClass 
 }: TurmasModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'cadastrar' | 'pesquisar'>('pesquisar');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('');

  // Registration states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [courseId, setCourseId] = useState('');
  const [grade, setGrade] = useState('10ª Classe');

  const [notification, setNotification] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !courseId) {
      showNotice('Informe o nome da turma e vincule um curso correspondente.');
      return;
    }
    onAddClass({
      name: name.trim(),
      courseId,
      grade,
      description: description.trim() || 'Sem observações adicionais.'
    });

    // Reset Form
    setName('');
    setCourseId('');
    setGrade('10ª Classe');
    setDescription('');

    showNotice('Turma criada com êxito!');
    setActiveSubTab('pesquisar');
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const getCourseName = (id: string) => {
    const matched = courses.find(c => c.id === id);
    return matched ? `${matched.name} (${matched.code})` : 'Curso Desconhecido';
  };

  const matchedClasses = classes.filter(cl => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = (
      cl.name.toLowerCase().includes(query) ||
      getCourseName(cl.courseId).toLowerCase().includes(query)
    );
    const matchesGrade = !selectedGradeFilter || cl.grade === selectedGradeFilter;
    return matchesSearch && matchesGrade;
  });

  return (
    <div className="space-y-6">

      {/* Title Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl -mr-10 -mt-10" />
        <div className="flex items-center gap-3">
          <Layers className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tight">Módulo de Turmas</h2>
            <p className="text-xs text-blue-100 font-medium font-sans">Organize alunos em classes, configure horários letivos e controle notas integradas</p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl border border-emerald-200 dark:border-emerald-900/40 flex items-center gap-2 font-semibold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{notification}</span>
        </div>
      )}

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          onClick={() => setActiveSubTab('pesquisar')}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'pesquisar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Pesquisar Turmas ({classes.length})
        </button>
        <button
          onClick={() => setActiveSubTab('cadastrar')}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'cadastrar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Cadastrar Nova Turma
        </button>
      </div>

      {/* Tab: Form Cadastro */}
      {activeSubTab === 'cadastrar' && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/5 pb-2">
              <Home className="w-4 h-4" />
              Entidade Organizativa de Turma
            </h3>

            {courses.length === 0 ? (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/25 border border-dashed border-amber-300 rounded-xl text-center">
                <p className="text-xs font-bold text-amber-700 dark:text-amber-400 leading-normal">
                  ⚠️ Adicione pelo menos um Curso antes de criar Turmas!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Turma Name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Nome da Turma *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Turma A - Manhã, TI-2026A"
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Course Select */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Curso de Matrícula Associado *</label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none"
                  >
                    <option value="">-- Vincule a um Curso --</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id} className="text-slate-900 bg-white dark:bg-zinc-900 dark:text-zinc-100">{c.name} ({c.code})</option>
                    ))}
                  </select>
                </div>

                {/* Classe Select */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Classe (Ano/Grau) *</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none"
                  >
                    <option value="10ª Classe">10ª Classe</option>
                    <option value="11ª Classe">11ª Classe</option>
                    <option value="12ª Classe">12ª Classe</option>
                    <option value="13ª Classe">13ª Classe</option>
                    <option value="Outra / Geral">Outra / Geral</option>
                  </select>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Observações / Descrição da Turma</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Sala de aula física número 12, Bloco C, período letivo da manhã..."
                className="w-full h-24 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl p-3.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={courses.length === 0}
              className="px-6 py-3 bg-[#2196f3] text-white font-black text-xs tracking-wider uppercase rounded-xl hover:bg-blue-600 transition-colors shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              CRIAR TURMA ESCOLAR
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
              placeholder="Pesquisar por nome da classe/turma..."
              className="bg-transparent w-full text-xs outline-none text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Filtros de classe/ano focados no ensino médio */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900/30 rounded-xl">
            <button
              onClick={() => setSelectedGradeFilter('')}
              className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                selectedGradeFilter === ''
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
              }`}
            >
              Todas as Classes
            </button>
            {['10ª Classe', '11ª Classe', '12ª Classe', '13ª Classe', 'Outra / Geral'].map(g => (
              <button
                key={g}
                onClick={() => setSelectedGradeFilter(g)}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                  selectedGradeFilter === g
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {matchedClasses.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900/30 rounded-2xl border border-slate-200/50 dark:border-white/5">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-xs text-slate-450 font-bold">Nenhuma turma encontrada com esta classe ou filtro.</p>
              <button 
                onClick={() => { setSelectedGradeFilter(''); setSearchQuery(''); }} 
                className="mt-3 text-xs text-blue-500 font-bold underline cursor-pointer"
              >
                Limpar filtros e ver todas
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matchedClasses.map((cl) => (
                <div 
                  key={cl.id} 
                  className="bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1">
                          <Home className="w-4 h-4 text-blue-500 shrink-0" />
                          {cl.name}
                        </h4>
                        {cl.grade && (
                          <span className="inline-block mt-1 text-[9px] font-extrabold uppercase bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded border border-indigo-100 dark:border-indigo-900/40 select-none">
                            {cl.grade}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => onDeleteClass(cl.id)}
                        className="p-1.5 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-405 hover:text-red-500 transition-colors cursor-pointer"
                        title="Deletar turma"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-blue-500 bg-blue-50/50 dark:bg-blue-950/20 p-2 rounded-lg font-mono">
                      <Layers className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{getCourseName(cl.courseId)}</span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{cl.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[10px] font-bold text-slate-400">
                    <span>Turma Escolar Ativa</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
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
