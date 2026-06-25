/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  BookOpen, 
  Layers, 
  CalendarDays, 
  UserCheck, 
  Laptop, 
  SlidersHorizontal,
  GraduationCap,
  Sparkles,
  Info,
  CheckCircle2,
  BookOpenCheck,
  Search,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Student, Course, ClassGroup, Tuition, Attendance, Teacher } from '../types';

interface DashboardProps {
  students: Student[];
  courses: Course[];
  classes: ClassGroup[];
  tuitions: Tuition[];
  attendances: Attendance[];
  teachers?: Teacher[];
  currentUser: { name: string; email: string; role: 'admin' | 'professor' | 'aluno' };
  onNavigateToTab: (tabId: 'home' | 'alunos' | 'professores' | 'cursos' | 'turmas' | 'presenca' | 'usuarios' | 'configuracoes' | 'sobre') => void;
  onPopulateDummyData: () => void;
  // Let the teacher start attendance with preselected course and class
  onStartTeacherRollCall?: (courseId: string, classId: string) => void;
}

export default function Dashboard({
  students,
  courses,
  classes,
  tuitions,
  attendances,
  teachers = [],
  currentUser,
  onNavigateToTab,
  onPopulateDummyData,
  onStartTeacherRollCall
}: DashboardProps) {
  const [showWebModal, setShowWebModal] = useState(false);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [searchClassQuery, setSearchClassQuery] = useState('');

  const displayNotice = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const handleTriggerPopulate = () => {
    onPopulateDummyData();
    displayNotice("Contas de teste escolares carregadas! Agora o app possui dados demonstrativos.");
  };

  const isAdmin = currentUser?.role === 'admin';
  const isProfessor = currentUser?.role === 'professor';

  // Find the logged-in teacher's profile (if any)
  const teacherProfile = currentUser?.email ? teachers.find(t => t.email.toLowerCase() === currentUser.email.toLowerCase()) : undefined;

  // Filter assigned courses and classes for the teacher
  const assignedCourses = teacherProfile ? courses.filter(c => (teacherProfile.courseIds || []).includes(c.id)) : [];
  const assignedClasses = teacherProfile ? classes.filter(cl => (teacherProfile.classIds || []).includes(cl.id)) : [];

  // Match class to course
  const getCourseNameForClass = (courseId: string) => {
    return courses.find(c => c.id === courseId)?.name || 'Curso Geral';
  };

  const getStudentCountInClass = (classId: string) => {
    return students.filter(s => s.classId === classId).length;
  };

  return (
    <div className="space-y-6">

      {/* Global Toast Notification */}
      {showNotification && (
        <div className="fixed bottom-6 right-6 z-50 py-3.5 px-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-2xl rounded-2xl flex items-center gap-3 text-sm animate-slide-in select-none">
          <Sparkles className="w-4 h-4 text-amber-300 animate-bounce" />
          <span>{showNotification}</span>
        </div>
      )}

      {/* Greeting banner card styled beautifully as school board */}
      <div className="relative overflow-hidden rounded-3xl bg-blue-600 dark:bg-indigo-950/20 text-white p-6 md:p-8 shadow-xl border border-white/5">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-white/5 rounded-full filter blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-[200px] h-[200px] bg-white/5 rounded-full filter blur-2xl pointer-events-none"></div>

        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[10px] font-black tracking-wider text-blue-100 uppercase">
            <GraduationCap className="w-3.5 h-3.5 text-blue-300 animate-pulse" />
            {isAdmin ? 'Painel Geral do Administrador • EduGestor' : 'Painel de Acesso do Professor • EduGestor'}
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
            Olá, {currentUser?.name || 'Usuário'}! 📚
          </h1>
          <p className="text-blue-100 text-xs md:text-sm max-w-lg leading-relaxed font-medium">
            {isAdmin 
              ? 'Gerencie matrículas, organize turmas e cursos acadêmicos, gerencie o corpo docente e acompanhe os operadores cadastrados no sistema.'
              : 'Bem-vindo ao seu diário de classe. Veja as turmas sob sua responsabilidade e realize a chamada de presença dos alunos.'
            }
          </p>
          
          {isAdmin && students.length === 0 && (
            <div className="pt-2">
              <button
                onClick={handleTriggerPopulate}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black tracking-wide uppercase shadow transition-colors block cursor-pointer"
              >
                ⚡ Carregar Dados Demonstrativos Escolares
              </button>
            </div>
          )}
        </div>
      </div>

      {isAdmin ? (
        /* ==================== ADMIN VIEW ==================== */
        <div>
          <h3 className="text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-widest pl-1 mb-4">Módulos de Administração</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Card 1: Alunos */}
            <div 
              onClick={() => onNavigateToTab('alunos')}
              className="group cursor-pointer bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:border-blue-500/40 transition-all flex items-start gap-4 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-[#2196f3] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Alunos</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Matrícula, ficha de alunos cadastrados e encarregados.</p>
                <span className="inline-block text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
                  {students.length} Cadastrados
                </span>
              </div>
            </div>

            {/* Card 2: Professores (Replaces Presence in Admin) */}
            <div 
              onClick={() => onNavigateToTab('professores')}
              className="group cursor-pointer bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:border-blue-500/40 transition-all flex items-start gap-4 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Professores</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Cadastrar docentes, senhas de login e associar disciplinas.</p>
                <span className="inline-block text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                  {teachers.length} Docentes Ativos
                </span>
              </div>
            </div>

            {/* Card 3: Cursos */}
            <div 
              onClick={() => onNavigateToTab('cursos')}
              className="group cursor-pointer bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:border-blue-500/40 transition-all flex items-start gap-4 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-950/40 text-[#00bcd4] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Cursos</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Ofertas formativas e grades curriculares associadas.</p>
                <span className="inline-block text-[10px] font-mono font-bold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-450 px-2 py-0.5 rounded-full">
                  {courses.length} Cadastrados
                </span>
              </div>
            </div>

            {/* Card 4: Turmas */}
            <div 
              onClick={() => onNavigateToTab('turmas')}
              className="group cursor-pointer bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:border-blue-500/40 transition-all flex items-start gap-4 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-[#9c27b0] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Turmas</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Salas físicas, limites de vagas e anos de estudo.</p>
                <span className="inline-block text-[10px] font-mono font-bold bg-violet-50 dark:bg-violet-950/40 text-violet-650 px-2 py-0.5 rounded-full">
                  {classes.length} Ativas
                </span>
              </div>
            </div>

            {/* Card 5: Usuários Operadores */}
            <div 
              onClick={() => onNavigateToTab('usuarios')}
              className="group cursor-pointer bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:border-blue-500/40 transition-all flex items-start gap-4 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#607d8b] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <UserCheck className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Usuários</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Auditar operadores com acesso administrativo ativo.</p>
                <span className="inline-block text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full">
                  Configurações Operacionais
                </span>
              </div>
            </div>

            {/* Card 6: Configurações */}
            <div 
              onClick={() => onNavigateToTab('configuracoes')}
              className="group cursor-pointer bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:border-blue-500/40 transition-all flex items-start gap-4 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-955/20 text-orange-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <SlidersHorizontal className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Configurações</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Ajustes acadêmicos e zeramento do banco de dados.</p>
                <span className="inline-block text-[10px] text-slate-400 font-mono">
                  Parâmetros de Notas
                </span>
              </div>
            </div>

            {/* Card 7: Presenças & Notas */}
            <div 
              onClick={() => onNavigateToTab('presenca')}
              className="group cursor-pointer bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:border-blue-500/40 transition-all flex items-start gap-4 hover:shadow-md"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Presenças & Notas</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Visualizar presenças dos alunos, notas escolares lançadas e relatórios de docência.</p>
                <span className="inline-block text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                  Gerenciar Rendimento
                </span>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* ==================== PROFESSOR VIEW ==================== */
        <div className="space-y-6">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpenCheck className="w-5 h-5 text-blue-500" />
                Suas Turmas e Cursos Atribuídos
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Selecione uma turma abaixo para pesquisar alunos ou abrir a folha de presença direta</p>
            </div>

            {/* Quick search inside professor assigned classes */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filtrar turmas por nome..."
                value={searchClassQuery}
                onChange={(e) => setSearchClassQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-100 dark:bg-slate-900 border-none text-xs text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {assignedClasses.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-2xl bg-white dark:bg-slate-900/20">
              <Layers className="w-12 h-12 text-slate-350 mx-auto mb-3 animate-pulse" />
              <h4 className="font-extrabold text-sm text-slate-700 dark:text-slate-300">Nenhuma turma atribuída</h4>
              <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
                Você ainda não foi associado a turmas pelo administrador. Entre em contato com a secretaria da escola no e-mail <span className="font-mono text-blue-500">admin@edugestor.com</span> para atualizar suas atribuições curriculares.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignedClasses
                .filter(cl => cl.name.toLowerCase().includes(searchClassQuery.toLowerCase()))
                .map((cl) => {
                  const studentCount = getStudentCountInClass(cl.id);
                  return (
                    <div 
                      key={cl.id} 
                      className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/60 dark:border-white/5 flex flex-col justify-between hover:shadow-md transition-shadow"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest block bg-blue-50 dark:bg-blue-950/40 w-fit px-2 py-0.5 rounded-full mb-2">
                          {cl.grade || 'Classe Geral'}
                        </span>
                        <h4 className="font-black text-sm text-slate-800 dark:text-slate-100">{cl.name}</h4>
                        <p className="text-[10.5px] text-slate-450 dark:text-slate-500 font-medium leading-relaxed mt-1">
                          Curso: <span className="font-bold">{getCourseNameForClass(cl.courseId)}</span>
                        </p>
                        {cl.description && (
                          <p className="text-[10px] text-slate-400 italic mt-1 line-clamp-2">{cl.description}</p>
                        )}
                      </div>

                      <div className="border-t border-dashed border-slate-100 dark:border-white/5 pt-3 mt-4 flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-bold text-slate-505 dark:text-slate-400">
                          {studentCount} {studentCount === 1 ? 'Aluno matriculado' : 'Alunos matriculados'}
                        </span>

                        <button
                          onClick={() => {
                            if (onStartTeacherRollCall) {
                              onStartTeacherRollCall(cl.courseId, cl.id);
                            } else {
                              onNavigateToTab('presenca');
                            }
                          }}
                          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] uppercase rounded-lg shadow-sm transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          <CalendarDays className="w-3.5 h-3.5" />
                          Lançar Chamada
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* Teacher Stats overview panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900/40 dark:to-slate-950/10 border border-indigo-100 dark:border-white/5 p-5 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Histórico de Aulas Ministradas</h4>
                <p className="text-[11px] text-slate-505 dark:text-slate-400 leading-relaxed font-semibold">
                  Sua conta de docente registrou um total de <span className="text-blue-600 dark:text-blue-400 font-bold">{attendances.length} chamadas escolares</span> neste navegador. O controle de presenças é sincronizado e salvo no banco local.
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-rose-50 to-orange-50 dark:from-slate-900/40 dark:to-slate-950/10 border border-rose-100 dark:border-white/5 p-5 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 animate-pulse">
                <XCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">Alunos com Faltas Excessivas</h4>
                <p className="text-[11px] text-slate-505 dark:text-slate-400 leading-relaxed font-semibold">
                  O sistema de limites alerta sobre discentes que excederam a taxa máxima permitida de faltas. Monitore o relatório detalhado no menu de Presenças.
                </p>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Info helper container on the local browser sandbox storage */}
      <div className="bg-slate-50 dark:bg-slate-950/30 p-5 rounded-3xl border border-slate-205 text-xs text-slate-500 dark:text-slate-400 relative">
        <h4 className="font-black text-slate-800 dark:text-slate-350 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
          <Info className="w-4 h-4 text-blue-500 shrink-0 animate-bounce" />
          Armazenamento Local Autônomo ("Tudo Zerado")
        </h4>
        <p className="leading-relaxed font-semibold">
          Conforme solicitado, todas as contas de novos logins e registros iniciam completamente 100% vazias, sem alunos ou faturas de teste fictícias. Suas alterações, registros de presenças e boletins de notas são processados e armazenados com exclusividade e segurança local no seu navegador na sua partição criptografada de sandbox letivo.
        </p>
      </div>

    </div>
  );
}
