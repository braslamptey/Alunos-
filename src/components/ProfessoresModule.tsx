/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  UserPlus, 
  Search, 
  Trash2, 
  Users, 
  Phone, 
  Mail, 
  Key, 
  Layers, 
  BookOpen,
  CheckCircle2,
  TrendingUp,
  Award,
  AlertCircle,
  Briefcase,
  CalendarDays,
  ClipboardList,
  Info
} from 'lucide-react';
import { Teacher, Course, ClassGroup, Student, Attendance } from '../types';

interface ProfessoresModuleProps {
  teachers: Teacher[];
  courses: Course[];
  classes: ClassGroup[];
  students?: Student[];
  attendances?: Attendance[];
  onAddTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  onDeleteTeacher: (id: string) => void;
}

export default function ProfessoresModule({ 
  teachers, 
  courses, 
  classes, 
  students = [],
  attendances = [],
  onAddTeacher, 
  onDeleteTeacher 
}: ProfessoresModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'pesquisar' | 'cadastrar' | 'relatorio'>('pesquisar');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);

  const [notification, setNotification] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showNotice('Por favor, informe o nome do professor.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      showNotice('Por favor, informe um e-mail válido para acesso do professor.');
      return;
    }
    if (!password.trim()) {
      showNotice('Por favor, defina uma senha de acesso para o professor.');
      return;
    }

    onAddTeacher({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || 'N/A',
      password: password.trim(),
      courseIds: selectedCourseIds,
      classIds: selectedClassIds
    });

    // Reset Form
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setSelectedCourseIds([]);
    setSelectedClassIds([]);
    
    showNotice('Professor cadastrado com sucesso!');
    setActiveSubTab('pesquisar');
  };

  const toggleCourseSelection = (courseId: string) => {
    if (selectedCourseIds.includes(courseId)) {
      setSelectedCourseIds(selectedCourseIds.filter(id => id !== courseId));
    } else {
      setSelectedCourseIds([...selectedCourseIds, courseId]);
    }
  };

  const toggleClassSelection = (classId: string) => {
    if (selectedClassIds.includes(classId)) {
      setSelectedClassIds(selectedClassIds.filter(id => id !== classId));
    } else {
      setSelectedClassIds([...selectedClassIds, classId]);
    }
  };

  const getCourseNames = (ids: string[] = []) => {
    if (!ids || ids.length === 0) return 'Nenhum curso associado';
    return ids.map(id => courses.find(c => c.id === id)?.name || id).join(', ');
  };

  const getClassNames = (ids: string[] = []) => {
    if (!ids || ids.length === 0) return 'Nenhuma turma associada';
    return ids.map(id => {
      const matched = classes.find(c => c.id === id);
      return matched ? (matched.grade ? `${matched.name} (${matched.grade})` : matched.name) : id;
    }).join(', ');
  };

  const matchedTeachers = teachers.filter(teacher => {
    const query = searchQuery.toLowerCase();
    return (
      teacher.name.toLowerCase().includes(query) ||
      teacher.email.toLowerCase().includes(query) ||
      teacher.phone.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Title Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl -mr-10 -mt-10" />
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tight">Módulo de Professores</h2>
            <p className="text-xs text-blue-100 font-medium">Gerencie o corpo docente, defina credenciais de login e associe turmas e disciplinas</p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl border border-emerald-200 dark:border-emerald-900/40 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{notification}</span>
        </div>
      )}

      {/* Navigation tabs within this module */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          onClick={() => setActiveSubTab('pesquisar')}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'pesquisar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Corpo Docente ({teachers.length})
        </button>
        <button
          onClick={() => setActiveSubTab('cadastrar')}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'cadastrar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Cadastrar Novo Professor
        </button>
        <button
          onClick={() => setActiveSubTab('relatorio')}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'relatorio' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Relatório Geral
        </button>
      </div>

      {activeSubTab === 'pesquisar' && (
        <div className="space-y-4">
          
          {/* Search bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-405 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Pesquisar por nome, e-mail ou telefone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
            </div>
          </div>

          {/* List of teachers */}
          {matchedTeachers.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-slate-100 dark:border-white/5 rounded-2xl">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-bold">Nenhum professor cadastrado ou correspondente encontrado.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matchedTeachers.map((teacher) => (
                <div 
                  key={teacher.id} 
                  className="bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-white/5 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <div>
                        <h4 className="font-black text-sm text-slate-800 dark:text-slate-100">{teacher.name}</h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-450 dark:text-slate-500 font-medium mt-1">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{teacher.email}</span>
                        </div>
                        {teacher.phone && teacher.phone !== 'N/A' && (
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-450 dark:text-slate-500 font-medium mt-1">
                            <Phone className="w-3.5 h-3.5" />
                            <span>{teacher.phone}</span>
                          </div>
                        )}
                        {teacher.password && (
                          <div className="flex items-center gap-1.5 text-[10px] text-blue-600 dark:text-blue-400 font-mono mt-1 font-bold">
                            <Key className="w-3.5 h-3.5" />
                            <span>Acesso: {teacher.password}</span>
                          </div>
                        )}
                      </div>
                      
                      <button
                        onClick={() => {
                          if (window.confirm(`Excluir permanentemente o professor ${teacher.name}?`)) {
                            onDeleteTeacher(teacher.id);
                            showNotice('Professor excluído!');
                          }
                        }}
                        className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Remover Professor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="border-t border-dashed border-slate-100 dark:border-white/5 pt-3 mt-3 space-y-2">
                      <div className="flex items-start gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Cursos Ministrados</span>
                          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            {getCourseNames(teacher.courseIds)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Layers className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Turmas Ministradas</span>
                          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            {getClassNames(teacher.classIds)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {activeSubTab === 'cadastrar' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900/50 p-6 border border-slate-200/50 dark:border-white/5 rounded-2xl shadow-sm space-y-5">
          <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest border-b pb-2">
            Formulário de Cadastro do Docente
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nome Completo do Professor *</label>
              <input
                type="text"
                required
                placeholder="Ex: Prof. José da Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Telefone de Contato</label>
              <input
                type="text"
                placeholder="Ex: (92) 99888-7766"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">E-mail para Login Escolar *</label>
              <input
                type="email"
                required
                placeholder="Ex: jose.silva@edugestor.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Senha de Acesso ao Painel *</label>
              <input
                type="text"
                required
                placeholder="Senha numérica ou texto"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Associar aos Cursos (Múltiplos)</label>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 bg-slate-50/50 dark:bg-slate-900/30">
                {courses.length === 0 ? (
                  <p className="text-[10px] text-slate-450 italic">Nenhum curso cadastrado no sistema ainda.</p>
                ) : (
                  courses.map(course => (
                    <label key={course.id} className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedCourseIds.includes(course.id)}
                        onChange={() => toggleCourseSelection(course.id)}
                        className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300"
                      />
                      <span>{course.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Associar às Turmas (Múltiplas)</label>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 bg-slate-50/50 dark:bg-slate-900/30">
                {classes.length === 0 ? (
                  <p className="text-[10px] text-slate-450 italic">Nenhuma turma cadastrada no sistema ainda.</p>
                ) : (
                  classes.map(cls => (
                    <label key={cls.id} className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedClassIds.includes(cls.id)}
                        onChange={() => toggleClassSelection(cls.id)}
                        className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300"
                      />
                      <span>{cls.grade ? `${cls.name} (${cls.grade})` : cls.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

          </div>

          <div className="pt-3 border-t flex justify-end">
            <button
              type="submit"
              className="px-6 h-11 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition-colors shadow-sm cursor-pointer"
            >
              Gravar Cadastro do Professor
            </button>
          </div>
        </form>
      )}

      {activeSubTab === 'relatorio' && (() => {
        const totalTeachers = teachers.length;
        const totalClassAssignments = teachers.reduce((sum, t) => sum + (t.classIds?.length || 0), 0);
        const totalCourseAssignments = teachers.reduce((sum, t) => sum + (t.courseIds?.length || 0), 0);
        
        const avgClassesPerTeacher = totalTeachers > 0 ? (totalClassAssignments / totalTeachers).toFixed(1) : '0';
        const avgCoursesPerTeacher = totalTeachers > 0 ? (totalCourseAssignments / totalTeachers).toFixed(1) : '0';
        
        const teacherRollCalls = attendances.filter(att => att.teacherEmail).length;

        // Configuration status (Classes/courses with no teachers)
        const classesWithNoTeachers = classes.filter(cls => !teachers.some(t => t.classIds?.includes(cls.id)));
        const coursesWithNoTeachers = courses.filter(crs => !teachers.some(t => t.courseIds?.includes(crs.id)));

        // Recent Roll Calls taken
        const recentRollCalls = [...attendances]
          .filter(att => att.teacherEmail)
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 5);

        return (
          <div className="space-y-6">
            {/* Header / Intro Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 rounded-2xl p-6 shadow-sm space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-white/5 pb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-2xl text-blue-600 dark:text-blue-400 select-none">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Painel de Relatório Geral de Professores</h3>
                  <p className="text-[11px] text-slate-450 font-medium">Estatísticas de distribuição de aulas, chamadas efetuadas e carga horária docente</p>
                </div>
              </div>

              {/* Core metrics badges */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 font-sans">
                <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/40 rounded-2xl space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Total de Professores</span>
                  <div className="text-3xl font-black text-blue-600 dark:text-blue-405 font-mono">{totalTeachers}</div>
                  <p className="text-[9px] text-slate-450 font-medium">Corpo docente cadastrado</p>
                </div>

                <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/40 rounded-2xl space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold font-sans">Chamadas Efetuadas</span>
                  <div className="text-3xl font-black text-indigo-600 dark:text-indigo-450 font-mono">{teacherRollCalls}</div>
                  <p className="text-[9px] text-slate-455 font-medium">Lançamentos de diário de classe</p>
                </div>

                <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/40 rounded-2xl space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Média de Turmas / Prof</span>
                  <div className="text-3xl font-black text-emerald-600 dark:text-emerald-455 font-mono">{avgClassesPerTeacher}</div>
                  <p className="text-[9px] text-slate-450 font-medium">Salas de aula por docente</p>
                </div>

                <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/40 rounded-2xl space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Média de Cursos / Prof</span>
                  <div className="text-3xl font-black text-rose-600 dark:text-rose-455 font-mono">{avgCoursesPerTeacher}</div>
                  <p className="text-[9px] text-slate-450 font-medium">Disciplinas ativas por docente</p>
                </div>
              </div>

              {/* Main Report Contents */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* List of Teachers and their active loads */}
                <div className="lg:col-span-2 p-5 border border-slate-150 dark:border-white/5 bg-slate-50/20 dark:bg-slate-950/10 rounded-2xl space-y-4">
                  <h4 className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5 dark:border-white/5">
                    <Briefcase className="w-4 h-4 text-blue-500" />
                    Carga Acadêmica por Professor
                  </h4>

                  {teachers.length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-4">Nenhum professor registrado no sistema.</p>
                  ) : (
                    <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                      {teachers.map(t => {
                        const tAttendances = attendances.filter(att => att.teacherEmail?.toLowerCase() === t.email.toLowerCase());
                        const tStudents = students.filter(s => t.classIds?.includes(s.classId));
                        const uniqueStudentCount = new Set(tStudents.map(s => s.id)).size;

                        return (
                          <div key={t.id} className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-white/5 rounded-xl space-y-2 shadow-sm">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-200">{t.name}</h5>
                                <span className="text-[9px] text-slate-400 font-mono block">{t.email}</span>
                              </div>
                              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-mono">
                                {tAttendances.length} {tAttendances.length === 1 ? 'chamada' : 'chamadas'}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-[10px] pt-1.5 border-t border-dashed border-slate-100 dark:border-white/5 text-slate-505 font-semibold">
                              <div>
                                <span className="text-[8.5px] text-slate-400 block uppercase font-bold">Cursos</span>
                                <span className="text-slate-800 dark:text-slate-300 font-bold">{t.courseIds?.length || 0}</span>
                              </div>
                              <div>
                                <span className="text-[8.5px] text-slate-400 block uppercase font-bold font-sans">Turmas</span>
                                <span className="text-slate-800 dark:text-slate-300 font-bold">{t.classIds?.length || 0}</span>
                              </div>
                              <div>
                                <span className="text-[8.5px] text-slate-400 block uppercase font-bold font-sans font-medium">Estudantes</span>
                                <span className="text-slate-800 dark:text-slate-300 font-bold">{uniqueStudentCount}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Configuration Health (Classes & Courses without any teacher) */}
                <div className="p-5 border border-slate-150 dark:border-white/5 bg-slate-50/20 dark:bg-slate-950/10 rounded-2xl space-y-4">
                  <h4 className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5 dark:border-white/5">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Diagnóstico de Cobertura
                  </h4>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Turmas Sem Professor</span>
                      {classesWithNoTeachers.length === 0 ? (
                        <div className="p-2.5 bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100/30 dark:border-emerald-900/40 rounded-lg text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          ✓ Todas as turmas possuem professores!
                        </div>
                      ) : (
                        <div className="max-h-[110px] overflow-y-auto space-y-1.5 pr-1">
                          {classesWithNoTeachers.map(c => (
                            <div key={c.id} className="p-2 bg-amber-50/40 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-lg text-[9.5px] text-amber-700 dark:text-amber-400 font-extrabold flex justify-between items-center">
                              <span>{c.name}</span>
                              <span className="text-[8.5px] font-mono font-normal opacity-85">{c.grade || 'Geral'}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">Cursos Sem Professor</span>
                      {coursesWithNoTeachers.length === 0 ? (
                        <div className="p-2.5 bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100/30 dark:border-emerald-900/40 rounded-lg text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          ✓ Todos os cursos possuem professores!
                        </div>
                      ) : (
                        <div className="max-h-[110px] overflow-y-auto space-y-1.5 pr-1">
                          {coursesWithNoTeachers.map(c => (
                            <div key={c.id} className="p-2 bg-amber-50/40 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-lg text-[9.5px] text-amber-700 dark:text-amber-400 font-extrabold flex justify-between items-center">
                              <span>{c.name}</span>
                              <span className="text-[8.5px] font-mono font-normal opacity-85">{c.code}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* Recent Activity Log */}
              <div className="p-5 border border-slate-150 dark:border-white/5 bg-slate-50/20 dark:bg-slate-950/10 rounded-2xl space-y-3">
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5 dark:border-white/5">
                  <ClipboardList className="w-4 h-4 text-blue-500" />
                  Últimos Diários de Classe Lançados por Professores
                </h4>

                {recentRollCalls.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-4">Nenhum diário de presença foi registrado por professores ainda.</p>
                ) : (
                  <div className="divide-y divide-slate-150 dark:divide-white/5 max-h-[220px] overflow-y-auto pr-1">
                    {recentRollCalls.map(att => {
                      const cObj = classes.find(c => c.id === att.classId);
                      const crsObj = courses.find(c => c.id === att.courseId);
                      const totalStudents = att.studentPresences?.length || 0;
                      const presentCount = att.studentPresences?.filter(p => p.present).length || 0;
                      const rate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

                      return (
                        <div key={att.id} className="py-2.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs font-semibold">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[9px] font-mono font-bold bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded">
                                {att.date}
                              </span>
                              <span className="text-slate-800 dark:text-slate-200 font-black">{cObj?.name || 'Turma Geral'}</span>
                              <span className="text-[10px] text-slate-450 font-medium">• {crsObj?.name || 'Curso'}</span>
                            </div>
                            <span className="text-[10px] text-slate-450 dark:text-slate-500 font-medium font-sans">
                              Lançado por: <span className="font-bold text-slate-700 dark:text-slate-300">{att.teacherName || 'Professor'}</span> ({att.teacherEmail})
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span className="text-[10.5px] text-slate-505 dark:text-slate-400">
                              {presentCount}/{totalStudents} presentes ({rate}%)
                            </span>
                            <div className="w-16 bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${rate > 85 ? 'bg-emerald-500' : rate > 70 ? 'bg-blue-500' : 'bg-amber-500'}`} style={{ width: `${rate}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
