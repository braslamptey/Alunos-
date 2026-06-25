/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CalendarDays, 
  Search, 
  Trash2, 
  CheckSquare, 
  Play, 
  Layers, 
  Check, 
  X, 
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  TrendingUp,
  Award,
  BookOpen,
  User,
  GraduationCap,
  PlusCircle,
  Send,
  FileSpreadsheet,
  BookMarked,
  Sparkles,
  Paperclip,
  FileText
} from 'lucide-react';
import { Attendance, Student, ClassGroup, StudentPresence, Course, Subject, Teacher, StudentGrade, TeacherReport } from '../types';

interface PresencaModuleProps {
  attendances: Attendance[];
  students: Student[];
  classes: ClassGroup[];
  courses: Course[];
  subjects: Subject[];
  onAddAttendance: (attendance: Omit<Attendance, 'id'>) => void;
  onDeleteAttendance: (id: string) => void;
  teacherProfile?: Teacher;
  currentUser?: { name: string; email: string; role: 'admin' | 'professor' | 'aluno'; studentId?: string } | null;
  preselectedCourseId?: string;
  preselectedClassId?: string;
  onClearPreselected?: () => void;
  studentGrades: StudentGrade[];
  teacherReports: TeacherReport[];
  onAddStudentGrade: (grade: Omit<StudentGrade, 'id'>) => void;
  onDeleteStudentGrade: (id: string) => void;
  onAddTeacherReport: (report: Omit<TeacherReport, 'id'> & { id?: string }) => void;
  onDeleteTeacherReport: (id: string) => void;
}

export default function PresencaModule({ 
  attendances, 
  students, 
  classes, 
  courses,
  subjects,
  onAddAttendance, 
  onDeleteAttendance,
  teacherProfile,
  currentUser,
  preselectedCourseId,
  preselectedClassId,
  onClearPreselected,
  studentGrades,
  teacherReports,
  onAddStudentGrade,
  onDeleteStudentGrade,
  onAddTeacherReport,
  onDeleteTeacherReport
}: PresencaModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'fazer-chamada' | 'relatorio-turmas' | 'relatorio-alunos' | 'lancar-notas' | 'relatorios-envio'>('relatorio-turmas');

  useEffect(() => {
    if (currentUser?.role === 'professor') {
      setActiveSubTab('fazer-chamada');
    } else {
      setActiveSubTab('relatorio-turmas');
    }
  }, [currentUser]);
  const [searchQuery, setSearchQuery] = useState('');
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [selectedReportClassId, setSelectedReportClassId] = useState('');

  // Recording roll-call flow states
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRollCallActive, setIsRollCallActive] = useState(false);
  
  // Temporary state of marked students in active roll-call
  const [activeRollCallList, setActiveRollCallList] = useState<StudentPresence[]>([]);

  const [notification, setNotification] = useState<string | null>(null);

  // Lançamento de notas states
  const [noteCourseId, setNoteCourseId] = useState('');
  const [noteClassId, setNoteClassId] = useState('');
  const [noteSubjectId, setNoteSubjectId] = useState('');
  const [noteTitle, setNoteTitle] = useState('Prova Mensal');
  const [noteMaxScore, setNoteMaxScore] = useState(20);
  const [noteDate, setNoteDate] = useState(new Date().toISOString().split('T')[0]);
  const [enteredGrades, setEnteredGrades] = useState<Record<string, string>>({});
  const [gradesSearchQuery, setGradesSearchQuery] = useState('');

  // Envio de relatórios states
  const [repCourseId, setRepCourseId] = useState('');
  const [repClassId, setRepClassId] = useState('');
  const [repTitle, setRepTitle] = useState('');
  const [repNotes, setRepNotes] = useState('');
  const [pdfName, setPdfName] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [selectedReportIdForDetail, setSelectedReportIdForDetail] = useState<string | null>(null);

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        showNotice('Por favor, envie apenas arquivos PDF.');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        showNotice('O arquivo PDF é muito grande. O tamanho máximo permitido é 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPdfName(file.name);
          setPdfUrl(event.target.result as string);
          showNotice(`PDF "${file.name}" anexado com sucesso!`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Atividades Escolares (School Activities) states
  const [activityCategory, setActivityCategory] = useState<'Pedagógica' | 'Administrativa' | 'Cultural' | 'Desportiva' | 'Outro'>('Pedagógica');
  const [activityPriority, setActivityPriority] = useState<'Alta' | 'Média' | 'Baixa'>('Média');
  const [activityDate, setActivityDate] = useState(new Date().toISOString().split('T')[0]);
  const [newChecklistItemText, setNewChecklistItemText] = useState('');
  const [activityChecklist, setActivityChecklist] = useState<Array<{ id: string; name: string; status: 'Pendente' | 'Concluído' }>>([
    { id: 't-1', name: 'Preparar documentação e material de apoio', status: 'Pendente' },
    { id: 't-2', name: 'Notificar todos os professores e encarregados de educação', status: 'Pendente' },
    { id: 't-3', name: 'Revisar cronograma da atividade', status: 'Pendente' }
  ]);

  // Apply preselected inputs from Dashboard or reset
  useEffect(() => {
    if (preselectedCourseId) {
      setSelectedCourseId(preselectedCourseId);
    }
    if (preselectedClassId) {
      setSelectedClassId(preselectedClassId);
    }
    // Switch to registrar sub-tab when starting a preselected call
    if (preselectedCourseId && preselectedClassId && currentUser?.role === 'professor') {
      setActiveSubTab('fazer-chamada');
      setIsRollCallActive(false);
    }
  }, [preselectedCourseId, preselectedClassId]);

  // Filter courses & classes according to the logged-in teacher
  const filteredCourses = teacherProfile
    ? courses.filter(c => (teacherProfile.courseIds || []).includes(c.id))
    : courses;

  const filteredClasses = teacherProfile
    ? classes.filter(cl => (teacherProfile.classIds || []).includes(cl.id) && (!selectedCourseId || cl.courseId === selectedCourseId))
    : (selectedCourseId ? classes.filter(cl => cl.courseId === selectedCourseId) : classes);

  // Filter report classes according to the logged-in teacher
  const filteredReportClasses = teacherProfile
    ? classes.filter(cl => (teacherProfile.classIds || []).includes(cl.id))
    : classes;


  // Students in selected class
  const classStudents = students.filter(s => s.classId === selectedClassId);

  // Dynamic real-time failure counters using previous attendances of this student and subject
  const getStudentAbsencesForSubject = (studentId: string, subjectId: string) => {
    return attendances.filter(att => 
      att.subjectId === subjectId && 
      att.studentPresences.some(sp => sp.studentId === studentId && !sp.present)
    ).length;
  };

  const getStudentTotalAbsences = (studentId: string) => {
    return attendances.filter(att => 
      att.studentPresences.some(sp => sp.studentId === studentId && !sp.present)
    ).length;
  };

  const getStudentPresenceRate = (studentId: string, classId: string) => {
    const totalClassAttendances = attendances.filter(att => att.classId === classId);
    if (totalClassAttendances.length === 0) return 100;
    const presencesCount = totalClassAttendances.filter(att => 
      att.studentPresences.some(sp => sp.studentId === studentId && sp.present)
    ).length;
    return Math.round((presencesCount / totalClassAttendances.length) * 100);
  };

  const getStudentAverageGrade = (studentId: string) => {
    const grades = studentGrades.filter(g => g.studentId === studentId);
    if (grades.length === 0) return 0;
    const sumNormalized = grades.reduce((sum, g) => sum + (g.value / g.maxScore) * 20, 0);
    return Math.round((sumNormalized / grades.length) * 10) / 10;
  };

  const handleStartRollCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) {
      showNotice('Selecione um curso para continuar.');
      return;
    }
    if (!selectedClassId) {
      showNotice('Selecione uma turma para iniciar a chamada.');
      return;
    }
    if (!selectedSubjectId) {
      showNotice('Selecione uma disciplina (matéria) para iniciar.');
      return;
    }
    if (classStudents.length === 0) {
      showNotice('Esta turma não possui alunos matriculados.');
      return;
    }

    // Initialize roll call list with everyone set to Present by default
    const list: StudentPresence[] = classStudents.map(s => ({
      studentId: s.id,
      present: true
    }));

    setActiveRollCallList(list);
    setIsRollCallActive(true);
  };

  const toggleStudentPresence = (studentId: string, present: boolean) => {
    const updated = activeRollCallList.map(item => 
      item.studentId === studentId ? { ...item, present } : item
    );
    setActiveRollCallList(updated);
  };

  const handleSaveRollCall = () => {
    onAddAttendance({
      classId: selectedClassId,
      courseId: selectedCourseId,
      subjectId: selectedSubjectId,
      date: sessionDate,
      studentPresences: activeRollCallList,
      teacherEmail: teacherProfile?.email || currentUser?.email || 'admin@edugestor.com',
      teacherName: teacherProfile?.name || currentUser?.name || 'Administrador Geral'
    });

    setIsRollCallActive(false);
    setSelectedCourseId('');
    setSelectedClassId('');
    setSelectedSubjectId('');
    setActiveRollCallList([]);
    showNotice('Presenças registradas com sucesso no diário com disciplina associada!');
    if (currentUser?.role === 'professor') {
      setActiveSubTab('fazer-chamada');
    } else {
      setActiveSubTab('relatorio-turmas');
    }
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const getCourseName = (id: string) => {
    const matched = courses.find(c => c.id === id);
    return matched ? matched.name : 'Curso Geral';
  };

  const getClassName = (id: string) => {
    const matched = classes.find(c => c.id === id);
    return matched ? matched.name : 'Turma Geral';
  };

  const getSubjectName = (id?: string) => {
    if (!id) return 'Sem Disciplina';
    const matched = subjects.find(s => s.id === id);
    return matched ? matched.name : 'Disciplina Removida';
  };

  const handleSaveGrades = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteCourseId) {
      showNotice('Selecione um curso para lançar notas.');
      return;
    }
    if (!noteClassId) {
      showNotice('Selecione uma turma para lançar notas.');
      return;
    }
    if (!noteSubjectId) {
      showNotice('Selecione uma disciplina.');
      return;
    }
    const matchedSubject = subjects.find(s => s.id === noteSubjectId);
    const subjectName = matchedSubject ? matchedSubject.name : 'Disciplina';

    const targetStudents = students.filter(s => s.classId === noteClassId);
    let count = 0;
    targetStudents.forEach(stud => {
      const gValueStr = enteredGrades[stud.id];
      if (gValueStr !== undefined && gValueStr.trim() !== '') {
        const val = parseFloat(gValueStr);
        if (!isNaN(val)) {
          onAddStudentGrade({
            studentId: stud.id,
            courseId: noteCourseId,
            classId: noteClassId,
            subjectName,
            title: noteTitle,
            value: val,
            maxScore: noteMaxScore,
            date: noteDate,
            teacherEmail: currentUser?.email,
            teacherName: currentUser?.name
          });
          count++;
        }
      }
    });

    if (count > 0) {
      showNotice(`Sucesso! Lançadas ${count} notas em ${subjectName}!`);
      setEnteredGrades({});
    } else {
      showNotice('Digite notas válidas nos campos dos alunos.');
    }
  };

  const handleSendReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repTitle.trim()) {
      showNotice('Digite um título para a atividade.');
      return;
    }

    // Map the local checklist to stats
    const stats = activityChecklist.map((task, idx) => ({
      studentId: task.id || `task-${idx}-${Date.now()}`,
      studentName: task.name,
      presenceRate: task.status === 'Concluído' ? 100 : 0,
      absences: activityPriority === 'Alta' ? 3 : activityPriority === 'Média' ? 2 : 1, // priority
      averageGrade: activityCategory === 'Pedagógica' ? 1 : activityCategory === 'Administrativa' ? 2 : activityCategory === 'Cultural' ? 3 : activityCategory === 'Desportiva' ? 4 : 5,
      status: task.status // "Pendente" | "Concluído"
    }));

    onAddTeacherReport({
      teacherEmail: currentUser?.email || 'admin@edugestor.com',
      teacherName: currentUser?.name || 'Administrador',
      classId: repClassId || 'geral',
      courseId: repCourseId || 'geral',
      title: `[${activityCategory}] [${activityPriority}] ${repTitle.trim()}`,
      dateSent: activityDate,
      notes: repNotes.trim() || undefined,
      studentStats: stats,
      pdfName: pdfName || undefined,
      pdfUrl: pdfUrl || undefined
    });

    showNotice('Atividade Escolar publicada e enviada com sucesso!');
    setRepTitle('');
    setRepNotes('');
    setRepClassId('');
    setRepCourseId('');
    setPdfName('');
    setPdfUrl('');
    // Reset draft checklist
    setActivityChecklist([
      { id: 't-1', name: 'Preparar documentação e material de apoio', status: 'Pendente' },
      { id: 't-2', name: 'Notificar todos os professores e encarregados de educação', status: 'Pendente' },
      { id: 't-3', name: 'Revisar cronograma da atividade', status: 'Pendente' }
    ]);
  };

  const handleSendTeacherReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repCourseId || !repClassId) {
      showNotice('Selecione o Curso e a Turma.');
      return;
    }
    if (!repTitle.trim()) {
      showNotice('Digite um título para o relatório.');
      return;
    }

    const reportStudents = students.filter(s => s.classId === repClassId);
    if (reportStudents.length === 0) {
      showNotice('Esta turma não possui alunos para relatar.');
      return;
    }

    const stats = reportStudents.map(s => {
      const absences = getStudentTotalAbsences(s.id);
      const presenceRate = getStudentPresenceRate(s.id, repClassId);
      const averageGrade = getStudentAverageGrade(s.id);
      
      let status = 'Sem dados';
      if (presenceRate < 75) {
        status = 'Reprovado por Faltas';
      } else if (averageGrade >= 10) {
        status = 'Aprovado';
      } else if (averageGrade > 0) {
        status = 'Recuperação';
      } else {
        status = 'Aprovado'; // default if no grades entered but presence is fine
      }

      return {
        studentId: s.id,
        studentName: s.name,
        presenceRate,
        absences,
        averageGrade,
        status
      };
    });

    onAddTeacherReport({
      teacherEmail: currentUser?.email || 'professor@edugestor.com',
      teacherName: currentUser?.name || 'Professor',
      classId: repClassId,
      courseId: repCourseId,
      title: `[Relatório] [Rendimento] ${repTitle.trim()}`,
      dateSent: new Date().toISOString().split('T')[0],
      notes: repNotes.trim() || undefined,
      studentStats: stats,
      pdfName: pdfName || undefined,
      pdfUrl: pdfUrl || undefined
    });

    showNotice('Relatório pedagógico enviado ao Administrador com sucesso!');
    setRepTitle('');
    setRepNotes('');
    setRepClassId('');
    setRepCourseId('');
    setPdfName('');
    setPdfUrl('');
  };

  const getStudentName = (id: string) => {
    const matched = students.find(s => s.id === id);
    return matched ? matched.name : 'Aluno Removido';
  };

  const matchedAttendances = [...attendances]
    .filter(att => {
      const query = searchQuery.toLowerCase();
      return (
        getClassName(att.classId).toLowerCase().includes(query) || 
        getCourseName(att.courseId || '').toLowerCase().includes(query) || 
        getSubjectName(att.subjectId).toLowerCase().includes(query) || 
        att.date.includes(query)
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">

      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl -mr-10 -mt-10" />
        <div className="flex items-center gap-3">
          <CalendarDays className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tight" id="presence-mod-title">Diário de Chamada Oficial</h2>
            <p className="text-xs text-blue-100 font-medium font-sans">Efetue a chamada diária especificando Curso, Turma e Disciplina para contabilizar faltas detalhadas</p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl border border-emerald-200 dark:border-emerald-900/40 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{notification}</span>
        </div>
      )}

      {/* Navigation sub-tabs */}
      <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 gap-1 md:gap-2">
        {currentUser?.role === 'professor' && (
          <button
            onClick={() => { setActiveSubTab('fazer-chamada'); setIsRollCallActive(false); }}
            className={`pb-2.5 px-3 md:px-4 font-bold text-[11px] md:text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
              activeSubTab === 'fazer-chamada' 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
            id="tab-presenca-fazer-chamada"
          >
            Lançar Chamada
          </button>
        )}
        <button
          onClick={() => { setActiveSubTab('relatorio-turmas'); setIsRollCallActive(false); }}
          className={`pb-2.5 px-3 md:px-4 font-bold text-[11px] md:text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'relatorio-turmas' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="tab-presenca-relatorio-turmas"
        >
          Relatório Turmas
        </button>
        <button
          onClick={() => { setActiveSubTab('relatorio-alunos'); setIsRollCallActive(false); }}
          className={`pb-2.5 px-3 md:px-4 font-bold text-[11px] md:text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'relatorio-alunos' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="tab-presenca-relatorio-alunos"
        >
          Relatório Alunos
        </button>
        {currentUser?.role === 'professor' && (
          <button
            onClick={() => { setActiveSubTab('lancar-notas'); setIsRollCallActive(false); }}
            className={`pb-2.5 px-3 md:px-4 font-bold text-[11px] md:text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
              activeSubTab === 'lancar-notas' 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
            id="tab-presenca-lancar-notas"
          >
            Lançamento de Notas
          </button>
        )}
        <button
          onClick={() => { setActiveSubTab('relatorios-envio'); setIsRollCallActive(false); }}
          className={`pb-2.5 px-3 md:px-4 font-bold text-[11px] md:text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'relatorios-envio' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="tab-presenca-relatorios-envio"
        >
          {currentUser?.role === 'admin' ? `Diretrizes & Atividades (${teacherReports.length})` : `Mural & Atividades (${teacherReports.length})`}
        </button>
      </div>

      {/* Lançar Chamada / Fazer Chamada View */}
      {activeSubTab === 'fazer-chamada' && currentUser?.role === 'professor' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
          {!isRollCallActive ? (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-2 border-b pb-4 dark:border-white/10">
                <UserCheck className="w-5 h-5 text-blue-500" />
                <div>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Iniciar Nova Chamada Diária</h3>
                  <p className="text-[11px] text-slate-450 font-medium">Selecione os parâmetros da aula para registrar a presença dos alunos</p>
                </div>
              </div>

              <form onSubmit={handleStartRollCall} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Curso Select */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Curso *</label>
                    <select
                      value={selectedCourseId}
                      onChange={(e) => {
                        setSelectedCourseId(e.target.value);
                        setSelectedClassId('');
                        setSelectedSubjectId('');
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
                      required
                    >
                      <option value="">-- Selecionar Curso --</option>
                      {filteredCourses.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Turma Select */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Turma *</label>
                    <select
                      value={selectedClassId}
                      onChange={(e) => {
                        setSelectedClassId(e.target.value);
                        setSelectedSubjectId('');
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
                      disabled={!selectedCourseId}
                      required
                    >
                      <option value="">-- Selecionar Turma --</option>
                      {classes.filter(cl => cl.courseId === selectedCourseId).map(cl => (
                        <option key={cl.id} value={cl.id}>{cl.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Disciplina Select */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Disciplina *</label>
                    <select
                      value={selectedSubjectId}
                      onChange={(e) => setSelectedSubjectId(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
                      disabled={!selectedCourseId}
                      required
                    >
                      <option value="">-- Selecionar Disciplina --</option>
                      {subjects.filter(sub => !sub.courseId || sub.courseId === selectedCourseId).map(sub => (
                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Data Input */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Data de Referência *</label>
                    <input
                      type="date"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3 px-6 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Abrir Folha de Presença
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 dark:border-white/10">
                <div>
                  <span className="text-[9px] font-mono uppercase bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400 px-2 py-0.5 rounded font-bold">
                    {getCourseName(selectedCourseId)}
                  </span>
                  <h3 className="text-base font-black text-slate-800 dark:text-slate-100 mt-1">
                    Chamada Oficial em Andamento: {getClassName(selectedClassId)}
                  </h3>
                  <p className="text-[11px] text-slate-450 font-semibold mt-0.5">
                    Disciplina: <span className="text-slate-650">{getSubjectName(selectedSubjectId)}</span> • Data: <span className="font-mono">{sessionDate.split('-').reverse().join('/')}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const presentList = classStudents.map(s => ({ studentId: s.id, present: true }));
                      setActiveRollCallList(presentList);
                    }}
                    className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2.5 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer border-none"
                  >
                    Todos Presentes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const absentList = classStudents.map(s => ({ studentId: s.id, present: false }));
                      setActiveRollCallList(absentList);
                    }}
                    className="text-[10px] font-extrabold text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400 px-2.5 py-1.5 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer border-none"
                  >
                    Todos Faltaram
                  </button>
                </div>
              </div>

              {/* Attendance checklist grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {classStudents.map(s => {
                  const presenceItem = activeRollCallList.find(p => p.studentId === s.id);
                  const isPresent = presenceItem ? presenceItem.present : true;
                  const totalAbsences = getStudentAbsencesForSubject(s.id, selectedSubjectId);

                  return (
                    <div 
                      key={s.id} 
                      className={`p-4 border rounded-2xl flex flex-col justify-between space-y-4 shadow-sm transition-all ${
                        isPresent 
                          ? 'bg-emerald-50/10 border-emerald-100/50 dark:bg-emerald-950/5 dark:border-emerald-950/30' 
                          : 'bg-rose-50/10 border-rose-100/50 dark:bg-rose-950/5 dark:border-rose-950/30'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 line-clamp-1">{s.name}</h4>
                          <span className="text-[9.5px] text-slate-450 block mt-0.5">E-mail: {s.email}</span>
                          <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                            Faltas nesta disciplina: <span className={totalAbsences > 3 ? 'text-rose-500 font-bold' : 'text-slate-500'}>{totalAbsences}</span>
                          </span>
                        </div>
                      </div>

                      {/* Presence toggle buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t dark:border-white/5">
                        <button
                          type="button"
                          onClick={() => toggleStudentPresence(s.id, true)}
                          className={`py-1.5 rounded-xl text-[10.5px] font-black uppercase flex items-center justify-center gap-1 transition-all cursor-pointer border-none ${
                            isPresent
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-slate-105 text-slate-500 dark:bg-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Presente
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStudentPresence(s.id, false)}
                          className={`py-1.5 rounded-xl text-[10.5px] font-black uppercase flex items-center justify-center gap-1 transition-all cursor-pointer border-none ${
                            !isPresent
                              ? 'bg-rose-600 text-white shadow-sm'
                              : 'bg-slate-105 text-slate-500 dark:bg-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" />
                          Faltou
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center border-t pt-4 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Deseja descartar a chamada em andamento? Todos os dados marcados serão perdidos.')) {
                      setIsRollCallActive(false);
                      setActiveRollCallList([]);
                    }
                  }}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-330 font-black text-xs py-2.5 px-5 rounded-xl transition-all cursor-pointer border-none"
                >
                  Descartar Chamada
                </button>
                <button
                  type="button"
                  onClick={handleSaveRollCall}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-2.5 px-6 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer border-none animate-pulse"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Salvar e Registrar Presenças
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Relatório Presença/Turmas */}
      {activeSubTab === 'relatorio-turmas' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 dark:border-white/10">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Relatório de Presença por Turmas</h3>
                <p className="text-[11px] text-slate-450 font-medium">Médias de assiduidade escolar global e detalhes por agrupamento</p>
              </div>
            </div>

            {/* Turma selector */}
            <div className="w-full sm:w-64 space-y-1">
              <label className="text-[9px] uppercase font-bold text-slate-450 dark:text-slate-500 tracking-wider block">Escolha a Turma para o Relatório:</label>
              <select
                value={selectedReportClassId}
                onChange={(e) => setSelectedReportClassId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
              >
                <option value="">-- Escolher Turma --</option>
                {filteredReportClasses.map(cl => (
                  <option key={cl.id} value={cl.id}>{cl.name} ({getCourseName(cl.courseId)})</option>
                ))}
              </select>
            </div>
          </div>

          {classes.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">Nenhuma turma cadastrada para auditar.</p>
          ) : !selectedReportClassId ? (
            <div className="text-center py-12 border border-dashed border-slate-200 dark:border-white/5 rounded-2xl p-6 bg-slate-50/50 dark:bg-slate-950/20">
              <Layers className="w-8 h-8 text-blue-500 mx-auto mb-2 animate-bounce" />
              <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Nenhuma Turma Selecionada</h4>
              <p className="text-[11px] text-slate-450 mt-1 max-w-sm mx-auto">Selecione uma turma no menu suspenso acima para carregar as métricas de frequência, taxas de presença e o acumulado de faltas de cada aluno.</p>
            </div>
          ) : (() => {
            const cl = classes.find(c => c.id === selectedReportClassId);
            if (!cl) return <p className="text-xs text-rose-500 text-center">Turma não encontrada.</p>;

            const classAttendances = attendances.filter(att => att.classId === cl.id);
            const totalRecords = classAttendances.reduce((acc, att) => acc + att.studentPresences.length, 0);
            const presentRecords = classAttendances.reduce((acc, att) => acc + att.studentPresences.filter(sp => sp.present).length, 0);
            const attendanceRate = totalRecords > 0 ? (presentRecords / totalRecords) * 100 : 100;
            const totalAbsences = classAttendances.reduce((acc, att) => acc + att.studentPresences.filter(sp => !sp.present).length, 0);
            
            // Active students in this turma
            const activeStuds = students.filter(s => s.classId === cl.id);

            return (
              <div className="p-5 border border-blue-100 dark:border-blue-900/30 bg-blue-50/10 dark:bg-blue-950/10 rounded-2xl space-y-5 animate-fade-in">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4 dark:border-white/5 border-dashed">
                  <div>
                    <span className="text-[9px] font-mono uppercase bg-blue-105 text-blue-600 dark:bg-blue-950 dark:text-blue-400 px-2.5 py-0.5 rounded font-bold">{getCourseName(cl.courseId)}</span>
                    <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 mt-2">{cl.name}</h4>
                    <p className="text-[11px] text-slate-450 mt-0.5">Fração Letiva: {activeStuds.length} alunos matriculados • {classAttendances.length} chamadas registradas no total</p>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-350">
                      Assiduidade da Turma: <span className={`font-mono text-base font-black ${attendanceRate >= 80 ? 'text-emerald-600' : attendanceRate >= 70 ? 'text-amber-500' : 'text-rose-500'}`}>{attendanceRate.toFixed(1)}%</span>
                    </div>
                    <span className="text-[10.5px] text-slate-450 block font-semibold mt-0.5">{totalAbsences} faltas totais registradas</span>
                  </div>
                </div>

                {/* Progress Bar visual indicator */}
                <div className="space-y-1 bg-white dark:bg-slate-900/40 p-3 rounded-xl border dark:border-white/5">
                  <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400">
                    <span>Taxa de Frequência Acadêmica</span>
                    <span>{attendanceRate.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden mt-1">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${attendanceRate >= 85 ? 'bg-emerald-500' : attendanceRate >= 70 ? 'bg-amber-500' : 'bg-rose-550'}`}
                      style={{ width: `${attendanceRate}%` }}
                    />
                  </div>
                </div>

                {/* Quick list of students in this turma with their individual count */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-wider block">Acumulado de Faltas Individuais nesta Turma:</span>
                  {activeStuds.length === 0 ? (
                    <p className="text-xs italic text-slate-400 py-2">Sem alunos matriculados nesta turma para o período letivo.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {activeStuds.map(s => {
                        const studentFaltas = attendances
                          .filter(allAtt => allAtt.classId === cl.id)
                          .reduce((cnt, attSheet) => cnt + attSheet.studentPresences.filter(sp => sp.studentId === s.id && !sp.present).length, 0);

                        return (
                          <div key={s.id} className="p-3 border border-slate-100 dark:border-white/5 rounded-xl bg-white dark:bg-slate-900 text-xs flex justify-between items-center font-semibold shadow-sm hover:border-blue-300 dark:hover:border-blue-900/40 transition-colors">
                            <div className="truncate max-w-[150px]">
                              <p className="text-slate-800 dark:text-slate-300 truncate font-bold" title={s.name}>{s.name}</p>
                              <span className="text-[9.5px] text-slate-400 block mt-0.5">ID: {s.id.split('-')[1] || s.id}</span>
                            </div>
                            <span className={`font-mono font-black text-[11px] px-2 py-1 rounded ${studentFaltas > 4 ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' : studentFaltas > 0 ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30'}`}>
                              {studentFaltas} {studentFaltas === 1 ? 'falta' : 'faltas'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Relatório Presença/Alunos */}
      {activeSubTab === 'relatorio-alunos' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-500" />
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Dossiê Escolar de Faltas por Aluno</h3>
                <p className="text-[11px] text-slate-450 font-medium">Histórico pormenorizado de ausências computado por Disciplina de cada estudante</p>
              </div>
            </div>
            
            {/* Report filter query input */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border dark:border-white/5 px-2 py-1 rounded-xl text-xs max-w-xs w-full">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text" 
                value={reportSearchQuery}
                onChange={(e) => setReportSearchQuery(e.target.value)}
                placeholder="Discente..."
                className="bg-transparent outline-none w-full text-xs text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {students.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">Adicione alunos no painel de Alunos para visualizar históricos individuais.</p>
          ) : (
            <div className="space-y-4">
              {students
                .filter(s => s.name.toLowerCase().includes(reportSearchQuery.toLowerCase()))
                .map(stud => {
                  const studentGeneralFaltas = getStudentTotalAbsences(stud.id);

                  return (
                    <div key={stud.id} className="p-4 border border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl flex flex-col md:flex-row justify-between gap-4">
                      
                      {/* Left: student general block */}
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          <User className="w-4 h-4 text-emerald-500" />
                          {stud.name}
                        </h4>
                        <p className="text-[10px] text-slate-450 font-bold">
                          Curso: <span className="text-slate-700 dark:text-slate-300">{getCourseName(stud.courseId)}</span> • Turma: <span className="text-slate-700 dark:text-slate-300">{getClassName(stud.classId)}</span>
                        </p>
                        <p className="text-[9.5px] font-mono text-slate-400">Matrícula Escolar: {stud.id.toUpperCase()}</p>
                      </div>

                      {/* Right: absolute breakdown of subjects absences */}
                      <div className="flex-1 md:max-w-md space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 tracking-wider border-b pb-1">
                          <span>LANÇAMENTOS POR DISCIPLINA</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded ${studentGeneralFaltas > 5 ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30' : 'bg-slate-100 text-slate-650'}`}>Acumulado: {studentGeneralFaltas} faltas</span>
                        </div>

                        {subjects.length === 0 ? (
                          <p className="text-[10px] text-slate-400 italic">Nenhuma disciplina cadastrada na base de dados escolar.</p>
                        ) : (
                          <div className="space-y-1 max-h-24 overflow-y-auto">
                            {subjects.map(sub => {
                              const discFaltas = getStudentAbsencesForSubject(stud.id, sub.id);
                              
                              if (discFaltas === 0) return null; // Only show subjects where they have absences to keep it clean, OR show all?
                              // Let's show only where they have absences to avoid cluttering, with a fallback
                              return (
                                <div key={sub.id} className="flex justify-between items-center text-[11px] font-semibold text-slate-605">
                                  <span className="text-slate-600 dark:text-slate-450 truncate max-w-[200px]">{sub.name}</span>
                                  <span className="font-mono text-rose-600 font-extrabold">{discFaltas} faltas</span>
                                </div>
                              );
                            })}
                            
                            {/* If student has perfect attendance across all subjects */}
                            {subjects.every(sub => getStudentAbsencesForSubject(stud.id, sub.id) === 0) && (
                              <div className="text-[10.5px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 py-1">
                                <Check className="w-3.5 h-3.5" />
                                <span>Frequência imaculada de 100%! Nenhuma falta registrada.</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}



      {/* Lançamento de Notas View */}
      {activeSubTab === 'lancar-notas' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b pb-4 dark:border-white/10">
            <GraduationCap className="w-5 h-5 text-indigo-500" />
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Lançamento e Registro de Notas</h3>
              <p className="text-[11px] text-slate-450 font-medium">Cadastre notas de testes, exames e trabalhos acadêmicos para as turmas oficiais</p>
            </div>
          </div>

          <form onSubmit={handleSaveGrades} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Curso Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Curso *</label>
                <select
                  value={noteCourseId}
                  onChange={(e) => {
                    setNoteCourseId(e.target.value);
                    setNoteClassId('');
                    setNoteSubjectId('');
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  required
                >
                  <option value="">-- Selecionar Curso --</option>
                  {filteredCourses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Turma Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Turma *</label>
                <select
                  value={noteClassId}
                  onChange={(e) => {
                    setNoteClassId(e.target.value);
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  disabled={!noteCourseId}
                  required
                >
                  <option value="">-- Selecionar Turma --</option>
                  {classes.filter(cl => cl.courseId === noteCourseId).map(cl => (
                    <option key={cl.id} value={cl.id}>{cl.name}</option>
                  ))}
                </select>
              </div>

              {/* Disciplina Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Disciplina *</label>
                <select
                  value={noteSubjectId}
                  onChange={(e) => setNoteSubjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  disabled={!noteCourseId}
                  required
                >
                  <option value="">-- Selecionar Disciplina --</option>
                  {subjects.filter(sub => !sub.courseId || sub.courseId === noteCourseId).map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4 dark:border-white/5">
              {/* Avaliação Title */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Título da Avaliação *</label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Ex: Prova Mensal, Trabalho 1"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  required
                />
              </div>

              {/* Nota Máxima */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Pontuação Máxima *</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={noteMaxScore}
                  onChange={(e) => setNoteMaxScore(parseInt(e.target.value) || 20)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  required
                />
              </div>

              {/* Data */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Data do Lançamento *</label>
                <input
                  type="date"
                  value={noteDate}
                  onChange={(e) => setNoteDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            {/* Students List for Grade Entry */}
            {noteClassId ? (() => {
              const classStudentsList = students.filter(s => s.classId === noteClassId);
              if (classStudentsList.length === 0) {
                return (
                  <div className="text-center py-8 border border-dashed rounded-xl border-slate-200 dark:border-white/10">
                    <p className="text-xs text-slate-550 font-bold">Sem discentes matriculados nesta turma para lançar notas.</p>
                  </div>
                );
              }

              return (
                <div className="space-y-4 border-t pt-4 dark:border-white/5 animate-fade-in">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">Inserir Notas dos Estudantes:</h4>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const maxGrades: Record<string, string> = {};
                          classStudentsList.forEach(s => {
                            maxGrades[s.id] = noteMaxScore.toString();
                          });
                          setEnteredGrades(maxGrades);
                        }}
                        className="text-[10px] font-extrabold text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        Nota Máxima para Todos
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnteredGrades({})}
                        className="text-[10px] font-extrabold text-slate-500 bg-slate-100 dark:bg-slate-850 dark:text-slate-400 px-2.5 py-1 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        Limpar Campos
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto border dark:border-white/5 rounded-xl">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-950 border-b dark:border-white/5 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                          <th className="py-2.5 px-4">Estudante</th>
                          <th className="py-2.5 px-4">E-mail / Telefone</th>
                          <th className="py-2.5 px-4 text-right">Nota Obtida (Máx: {noteMaxScore})</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 dark:divide-white/5 text-xs text-slate-700 dark:text-slate-300 font-bold">
                        {classStudentsList.map(s => (
                          <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                            <td className="py-3 px-4 font-black text-slate-800 dark:text-slate-100">{s.name}</td>
                            <td className="py-3 px-4 font-mono text-[10.5px] text-slate-450">{s.email} • {s.phone}</td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <input
                                  type="number"
                                  step="0.1"
                                  min={0}
                                  max={noteMaxScore}
                                  value={enteredGrades[s.id] || ''}
                                  onChange={(e) => {
                                    setEnteredGrades(prev => ({
                                      ...prev,
                                      [s.id]: e.target.value
                                    }));
                                  }}
                                  placeholder="0.0"
                                  className="w-20 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg px-2 py-1 text-center font-bold text-xs outline-none focus:border-indigo-500"
                                />
                                <span className="text-slate-400 font-bold font-mono">/ {noteMaxScore}</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-2.5 px-6 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      Salvar Boletim de Notas
                    </button>
                  </div>
                </div>
              );
            })() : (
              <div className="text-center py-12 border border-dashed border-slate-200 dark:border-white/5 rounded-2xl p-6 bg-slate-50/50 dark:bg-slate-950/20">
                <Layers className="w-8 h-8 text-indigo-500 mx-auto mb-2 animate-bounce" />
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Nenhuma Turma Selecionada</h4>
                <p className="text-[11px] text-slate-450 mt-1 max-w-sm mx-auto">Configure o curso e selecione a turma alvo acima para carregar o quadro de lançamento de notas dos estudantes.</p>
              </div>
            )}
          </form>

          {/* Render historical list of grades for easy management / correction */}
          {noteClassId && (() => {
            const filteredHistoricalGrades = studentGrades.filter(g => g.classId === noteClassId);
            if (filteredHistoricalGrades.length === 0) return null;

            return (
              <div className="border-t pt-6 dark:border-white/10 space-y-4">
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                  Histórico de Notas Lançadas nesta Turma
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                  {filteredHistoricalGrades.map(grade => {
                    const stud = students.find(s => s.id === grade.studentId);
                    return (
                      <div key={grade.id} className="p-3 border dark:border-white/5 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl text-xs flex flex-col justify-between space-y-2 hover:border-slate-300 dark:hover:border-white/10 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded font-mono block w-max mb-1">{grade.subjectName}</span>
                            <p className="font-extrabold text-slate-800 dark:text-slate-100">{stud ? stud.name : 'Aluno Removido'}</p>
                            <p className="text-[10px] text-slate-450">{grade.title} • {grade.date.split('-').reverse().join('/')}</p>
                          </div>
                          <span className={`font-mono text-xs font-black px-2 py-1 rounded ${grade.value >= (grade.maxScore * 0.5) ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'}`}>
                            {grade.value} / {grade.maxScore}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t dark:border-white/5">
                          <span className="text-[9.5px] text-slate-400">Por: {grade.teacherName || 'Docente'}</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm('Deseja excluir esta nota permanentemente?')) {
                                onDeleteStudentGrade(grade.id);
                              }
                            }}
                            className="text-rose-600 hover:text-rose-800 dark:text-rose-450 p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                            title="Excluir Nota"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}



      {/* Tab: Envio e Gestão de Relatórios (Atividades Escolares) */}
      {activeSubTab === 'relatorios-envio' && (
        <div className="space-y-6">
          {/* Expanded detailed report overlay/view if selected */}
          {selectedReportIdForDetail && (() => {
            const currentRep = teacherReports.find(r => r.id === selectedReportIdForDetail);
            if (!currentRep) return null;

            const isTeacherReport = currentRep.title.startsWith('[Relatório]');

            if (isTeacherReport) {
              const displayTitle = currentRep.title.replace(/^\[Relatório\]\s*\[Rendimento\]\s*/, '');
              const avgPresence = Math.round(currentRep.studentStats.reduce((acc, curr) => acc + curr.presenceRate, 0) / (currentRep.studentStats.length || 1));
              const avgGrade = Math.round(currentRep.studentStats.reduce((acc, curr) => acc + curr.averageGrade, 0) / (currentRep.studentStats.length || 1) * 10) / 10;

              return (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 rounded-2xl shadow-md space-y-6 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 dark:border-white/10">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full animate-pulse">
                          Relatório de Rendimento
                        </span>
                        <span className="bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                          Docência
                        </span>
                      </div>
                      <h3 className="text-base font-black text-slate-800 dark:text-slate-100 mt-1">{displayTitle}</h3>
                      <p className="text-xs text-slate-450 font-medium">
                        Enviado por: <span className="font-bold text-slate-650">{currentRep.teacherName}</span> ({currentRep.teacherEmail}) • Data de Envio: <span className="font-mono font-bold">{currentRep.dateSent.split('-').reverse().join('/')}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedReportIdForDetail(null)}
                        className="bg-slate-100 dark:bg-slate-800 border-0 text-slate-700 dark:text-slate-350 hover:bg-slate-200 dark:hover:bg-slate-750 font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer"
                      >
                        Voltar à Listagem
                      </button>
                      {(currentUser?.role === 'admin' || currentUser?.role === 'professor') && (
                        <button
                          onClick={() => {
                            if (confirm('Tem certeza de que deseja remover este relatório pedagógico?')) {
                              onDeleteTeacherReport(currentRep.id);
                              setSelectedReportIdForDetail(null);
                            }
                          }}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Excluir Relatório
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">Curso Alvo</span>
                      <span className="text-xs font-black text-slate-800 dark:text-slate-100">{getCourseName(currentRep.courseId)}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">Turma Alvo</span>
                      <span className="text-xs font-black text-slate-800 dark:text-slate-100">{getClassName(currentRep.classId)}</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">Frequência Média</span>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 block mt-1">{avgPresence}% de presença</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border dark:border-white/5 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">Aproveitamento</span>
                      <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 block mt-1">Média: {avgGrade} / 20 val</span>
                    </div>
                  </div>

                  {currentRep.notes && (
                    <div className="bg-amber-50/40 dark:bg-amber-950/10 p-5 rounded-xl border border-amber-100 dark:border-amber-950/30 space-y-2">
                      <span className="text-[10px] font-extrabold text-amber-700 dark:text-amber-400 tracking-wider uppercase block">Observações Pedagógicas do Docente:</span>
                      <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed font-sans font-medium whitespace-pre-wrap italic">"{currentRep.notes}"</p>
                    </div>
                  )}

                  {currentRep.pdfUrl && currentRep.pdfName && (
                    <div className="bg-emerald-50/30 dark:bg-emerald-950/10 p-4 rounded-xl border border-emerald-100/50 dark:border-emerald-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                        <div>
                          <p className="text-[11px] font-black text-slate-800 dark:text-slate-150 uppercase tracking-wider">Documento de Apoio (PDF)</p>
                          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 max-w-sm truncate">{currentRep.pdfName}</p>
                        </div>
                      </div>
                      <a
                        href={currentRep.pdfUrl}
                        download={currentRep.pdfName}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10.5px] px-3.5 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm self-start sm:self-auto"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Visualizar / Baixar PDF
                      </a>
                    </div>
                  )}

                  {/* student statistics grid */}
                  <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border dark:border-white/5 space-y-3">
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-wider border-b pb-2">RENDIMENTO DETALHADO POR ESTUDANTE</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b dark:border-white/5 text-[9px] font-black text-slate-400 uppercase">
                            <th className="py-2">Estudante</th>
                            <th className="py-2 text-center">Frequência</th>
                            <th className="py-2 text-center">Faltas Acumuladas</th>
                            <th className="py-2 text-center">Média de Notas (Normalizada)</th>
                            <th className="py-2 text-right">Resultado do Rendimento</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentRep.studentStats.map(stat => {
                            return (
                              <tr key={stat.studentId} className="border-b dark:border-white/5 hover:bg-slate-50/50 dark:hover:bg-white/5">
                                <td className="py-2.5 font-bold text-slate-800 dark:text-slate-100">{stat.studentName}</td>
                                <td className="py-2.5 text-center font-mono font-bold text-slate-650">{stat.presenceRate}%</td>
                                <td className="py-2.5 text-center font-mono">
                                  <span className={`px-1.5 py-0.5 rounded text-[10.5px] ${stat.absences > 4 ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'text-slate-500'}`}>
                                    {stat.absences} faltas
                                  </span>
                                </td>
                                <td className="py-2.5 text-center font-mono font-bold text-indigo-650 dark:text-indigo-400">{stat.averageGrade} / 20 val</td>
                                <td className="py-2.5 text-right">
                                  <span className={`text-[10px] px-2 py-0.5 rounded font-black uppercase tracking-wider ${
                                    stat.status === 'Aprovado' 
                                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-450' 
                                      : stat.status === 'Recuperação'
                                      ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-450'
                                      : 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-450'
                                  }`}>
                                    {stat.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            }

            // Compute checked/unchecked tasks for Admin Activities
            const totalTasks = currentRep.studentStats.length;
            const completedTasks = currentRep.studentStats.filter(t => t.presenceRate === 100 || t.status === 'Concluído').length;
            const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

            // Handle checklist toggle
            const handleToggleTask = (taskId: string) => {
              const updatedStats = currentRep.studentStats.map(stat => {
                if (stat.studentId === taskId) {
                  const newStatus = stat.status === 'Concluído' ? 'Pendente' : 'Concluído';
                  return {
                    ...stat,
                    presenceRate: newStatus === 'Concluído' ? 100 : 0,
                    status: newStatus
                  };
                }
                return stat;
              });

              onAddTeacherReport({
                ...currentRep,
                studentStats: updatedStats
              });
            };

            return (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 rounded-2xl shadow-md space-y-6 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 dark:border-white/10">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                        Diretriz / Atividade Escolar
                      </span>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        progressPercent === 100 
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' 
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                      }`}>
                        {progressPercent === 100 ? 'Concluída' : 'Em Execução'}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-800 dark:text-slate-100 mt-1">{currentRep.title}</h3>
                    <p className="text-xs text-slate-450">
                      Publicado por: <span className="font-bold text-slate-650">{currentRep.teacherName}</span> • Data Alvo: <span className="font-mono font-bold">{currentRep.dateSent}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedReportIdForDetail(null)}
                      className="bg-slate-100 dark:bg-slate-800 border-0 text-slate-700 dark:text-slate-350 hover:bg-slate-200 dark:hover:bg-slate-750 font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer"
                    >
                      Voltar à Listagem
                    </button>
                    {(currentUser?.role === 'admin' || currentUser?.role === 'professor') && (
                      <button
                        onClick={() => {
                          if (confirm('Tem certeza de que deseja remover esta atividade do mural escolar?')) {
                            onDeleteTeacherReport(currentRep.id);
                            setSelectedReportIdForDetail(null);
                          }
                        }}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 font-bold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Excluir Atividade
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border dark:border-white/5 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">Progresso de Execução Geral das Diretrizes</span>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5">
                        <div 
                          className="bg-emerald-500 h-2.5 rounded-full transition-all duration-300" 
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">{progressPercent}%</span>
                    </div>
                  </div>
                </div>

                {/* Pedagogic notes / guidelines description */}
                {currentRep.notes && (
                  <div className="bg-blue-50/40 dark:bg-blue-950/10 p-5 rounded-xl border border-blue-100 dark:border-blue-950/30 space-y-2">
                    <span className="text-[10px] font-extrabold text-blue-700 dark:text-blue-400 tracking-wider uppercase block">Descrição & Diretrizes Pedagógicas:</span>
                    <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed font-sans font-medium whitespace-pre-wrap">{currentRep.notes}</p>
                  </div>
                )}

                {currentRep.pdfUrl && currentRep.pdfName && (
                  <div className="bg-blue-50/30 dark:bg-blue-950/10 p-4 rounded-xl border border-blue-100/50 dark:border-blue-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      <div>
                        <p className="text-[11px] font-black text-slate-800 dark:text-slate-150 uppercase tracking-wider">Documento de Apoio (PDF)</p>
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 max-w-sm truncate">{currentRep.pdfName}</p>
                      </div>
                    </div>
                    <a
                      href={currentRep.pdfUrl}
                      download={currentRep.pdfName}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-black text-[10.5px] px-3.5 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm self-start sm:self-auto"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Visualizar / Baixar PDF
                    </a>
                  </div>
                )}

                {/* Checklist task list */}
                <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border dark:border-white/5 space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-wider">TAREFAS DA ATIVIDADE ({completedTasks} de {totalTasks} CONCLUÍDAS)</h4>
                    <span className="text-[10px] text-slate-400 italic">Interaja para marcar tarefas realizadas</span>
                  </div>
                  
                  {totalTasks === 0 ? (
                    <p className="text-xs text-slate-400 py-3 text-center">Nenhuma tarefa listada nesta atividade.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {currentRep.studentStats.map(task => {
                        const isDone = task.presenceRate === 100 || task.status === 'Concluído';
                        return (
                          <div 
                            key={task.studentId}
                            onClick={() => handleToggleTask(task.studentId)}
                            className="flex items-center gap-3 p-3 bg-white dark:bg-slate-900 border dark:border-white/5 rounded-xl cursor-pointer hover:shadow-sm transition-all"
                          >
                            <input 
                              type="checkbox"
                              checked={isDone}
                              onChange={() => {}} // handled by parent onClick
                              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 pointer-events-none"
                            />
                            <span className={`text-xs font-bold font-sans ${isDone ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>
                              {task.studentName}
                            </span>
                            <span className={`ml-auto text-[9px] px-1.5 py-0.5 rounded font-black font-mono tracking-widest uppercase ${
                              isDone ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                            }`}>
                              {isDone ? 'Feito' : 'Pendente'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Regular screen when no report is selected */}
          {!selectedReportIdForDetail && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Form to submit (Visible only to Admin) */}
              {currentUser?.role === 'admin' ? (
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
                  <div className="flex items-center gap-2 border-b pb-3 dark:border-white/10">
                    <Send className="w-5 h-5 text-blue-500" />
                    <div>
                      <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Lançar Nova Diretriz / Atividade</h3>
                      <p className="text-[11px] text-slate-450 font-medium">Delegue uma atividade ou instrução curricular no mural dos professores</p>
                    </div>
                  </div>

                  <form onSubmit={handleSendReport} className="space-y-4">


                    {/* Category and priority */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Categoria *</label>
                        <select
                          value={activityCategory}
                          onChange={(e) => setActivityCategory(e.target.value as any)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-blue-500"
                        >
                          <option value="Pedagógica">Pedagógica</option>
                          <option value="Administrativa">Administrativa</option>
                          <option value="Cultural">Cultural</option>
                          <option value="Desportiva">Desportiva</option>
                          <option value="Outro">Outro</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Urgência *</label>
                        <select
                          value={activityPriority}
                          onChange={(e) => setActivityPriority(e.target.value as any)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-blue-500"
                        >
                          <option value="Baixa">Baixa</option>
                          <option value="Média">Média</option>
                          <option value="Alta">Alta ⚠️</option>
                        </select>
                      </div>
                    </div>

                    {/* Target execution Date */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Data de Realização Alvo *</label>
                      <input
                        type="date"
                        required
                        value={activityDate}
                        onChange={(e) => setActivityDate(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Nome da Atividade *</label>
                      <input
                        type="text"
                        value={repTitle}
                        onChange={(e) => setRepTitle(e.target.value)}
                        placeholder="Ex: Reunião Pedagógica de Docentes"
                        className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-blue-500"
                        required
                      />
                    </div>

                    {/* Notes */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Descrição & Diretrizes Escritas</label>
                      <textarea
                        rows={3}
                        value={repNotes}
                        onChange={(e) => setRepNotes(e.target.value)}
                        placeholder="Escreva detalhadamente o que precisa ser executado..."
                        className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-blue-500 resize-none"
                      />
                    </div>

                    {/* PDF Attachment Option */}
                    <div className="space-y-1.5 border-t pt-3">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Anexar Documento PDF (Opcional)</label>
                      <div className="flex items-center gap-3">
                        <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-white/10 rounded-xl p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
                          <Paperclip className="w-4 h-4 text-slate-400 mb-1" />
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-center">
                            {pdfName ? `Anexado: ${pdfName}` : 'Selecione ou arraste um PDF (Máx. 2MB)'}
                          </span>
                          <input 
                            type="file" 
                            accept="application/pdf" 
                            onChange={handlePdfUpload} 
                            className="hidden" 
                          />
                        </label>
                        {pdfName && (
                          <button
                            type="button"
                            onClick={() => {
                              setPdfName('');
                              setPdfUrl('');
                            }}
                            className="bg-rose-50 text-rose-600 hover:bg-rose-100 p-2.5 rounded-xl transition-all cursor-pointer"
                            title="Remover anexo"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Interactive Draft Checklist Creator */}
                    <div className="space-y-2 border-t pt-3">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Lista de Verificação (Checklist de Tarefas)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newChecklistItemText}
                          onChange={(e) => setNewChecklistItemText(e.target.value)}
                          placeholder="Adicionar tarefa específica..."
                          className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-1.5 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newChecklistItemText.trim()) {
                              setActivityChecklist(prev => [
                                ...prev,
                                {
                                  id: `t-${Date.now()}-${Math.random()}`,
                                  name: newChecklistItemText.trim(),
                                  status: 'Pendente'
                                }
                              ]);
                              setNewChecklistItemText('');
                            }
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {/* Render draft tasks list */}
                      <div className="space-y-1 max-h-32 overflow-y-auto pt-1">
                        {activityChecklist.map(t => (
                          <div key={t.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2 rounded-lg text-xs">
                            <span className="truncate pr-2 font-medium">{t.name}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setActivityChecklist(prev => prev.filter(item => item.id !== t.id));
                              }}
                              className="text-rose-500 hover:text-rose-700 font-extrabold px-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Publicar Diretriz aos Professores
                    </button>
                  </form>
                </div>
              ) : (
                // Form to submit pedagogical report to Admin (Visible to Teachers/Professors)
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
                  <div className="flex items-center gap-2 border-b pb-3 dark:border-white/10">
                    <Send className="w-5 h-5 text-emerald-500" />
                    <div>
                      <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">Enviar Relatório ao Administrador</h3>
                      <p className="text-[11px] text-slate-450 font-medium">Submeta o rendimento acadêmico consolidado da sua turma para a direção</p>
                    </div>
                  </div>

                  <form onSubmit={handleSendTeacherReport} className="space-y-4">
                    {/* Course select */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Curso *</label>
                      <select
                        value={repCourseId}
                        onChange={(e) => {
                          setRepCourseId(e.target.value);
                          setRepClassId('');
                        }}
                        className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2.5 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-emerald-500"
                        required
                      >
                        <option value="">-- Selecionar Curso --</option>
                        {filteredCourses.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Class select */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Turma *</label>
                      <select
                        value={repClassId}
                        onChange={(e) => {
                          const classId = e.target.value;
                          setRepClassId(classId);
                          const matchedCl = classes.find(c => c.id === classId);
                          if (matchedCl) {
                            setRepTitle(`Relatório de Rendimento Acadêmico - ${matchedCl.name}`);
                          }
                        }}
                        className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2.5 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-emerald-500"
                        disabled={!repCourseId}
                        required
                      >
                        <option value="">-- Selecionar Turma --</option>
                        {classes.filter(cl => !repCourseId || cl.courseId === repCourseId).map(cl => (
                          <option key={cl.id} value={cl.id}>{cl.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Autocomputed live Preview stats block for quick feedback */}
                    {repClassId && (() => {
                      const classStudentsList = students.filter(s => s.classId === repClassId);
                      if (classStudentsList.length === 0) return null;

                      const avgPresence = Math.round(classStudentsList.reduce((acc, curr) => acc + getStudentPresenceRate(curr.id, repClassId), 0) / classStudentsList.length);
                      const avgGrade = Math.round(classStudentsList.reduce((acc, curr) => acc + getStudentAverageGrade(curr.id), 0) / classStudentsList.length * 10) / 10;

                      return (
                        <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/10 rounded-xl border border-indigo-100 dark:border-indigo-950/30 text-[11px] space-y-1 animate-in fade-in font-sans">
                          <p className="font-extrabold text-[10px] text-indigo-700 dark:text-indigo-450 tracking-wider uppercase">Métricas Consolidadas da Turma:</p>
                          <div className="grid grid-cols-3 gap-2 pt-1 font-bold">
                            <div>Alunos: <span className="text-slate-900 dark:text-white font-black">{classStudentsList.length}</span></div>
                            <div>Presença: <span className="text-emerald-600 dark:text-emerald-400 font-black">{avgPresence}%</span></div>
                            <div>Média: <span className="text-indigo-600 dark:text-indigo-400 font-black">{avgGrade} val</span></div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Title */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Título do Relatório *</label>
                      <input
                        type="text"
                        value={repTitle}
                        onChange={(e) => setRepTitle(e.target.value)}
                        placeholder="Ex: Rendimento Acadêmico Trimestral"
                        className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2.5 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-emerald-500"
                        required
                      />
                    </div>

                    {/* Notes */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Observações & Notas Pedagógicas</label>
                      <textarea
                        rows={4}
                        value={repNotes}
                        onChange={(e) => setRepNotes(e.target.value)}
                        placeholder="Adicione considerações sobre comportamento, dificuldades de aprendizagem ou recomendações curriculares..."
                        className="w-full bg-slate-50 dark:bg-slate-950 border dark:border-white/10 px-3 py-2 rounded-xl text-xs text-slate-800 dark:text-slate-150 outline-none focus:border-emerald-500 resize-none"
                      />
                    </div>

                    {/* PDF Attachment Option */}
                    <div className="space-y-1.5 border-t pt-3">
                      <label className="text-[10px] font-black text-slate-400 tracking-wider uppercase block">Anexar Documento PDF (Opcional)</label>
                      <div className="flex items-center gap-3">
                        <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-white/10 rounded-xl p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
                          <Paperclip className="w-4 h-4 text-slate-400 mb-1" />
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-center">
                            {pdfName ? `Anexado: ${pdfName}` : 'Selecione ou arraste um PDF (Máx. 2MB)'}
                          </span>
                          <input 
                            type="file" 
                            accept="application/pdf" 
                            onChange={handlePdfUpload} 
                            className="hidden" 
                          />
                        </label>
                        {pdfName && (
                          <button
                            type="button"
                            onClick={() => {
                              setPdfName('');
                              setPdfUrl('');
                            }}
                            className="bg-rose-50 text-rose-600 hover:bg-rose-100 p-2.5 rounded-xl transition-all cursor-pointer"
                            title="Remover anexo"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Enviar Relatório ao Administrador
                    </button>
                  </form>
                </div>
              )}

              {/* List of active school activities and teacher reports */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-3 dark:border-white/10">
                  <h4 className="font-extrabold text-xs text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4" />
                    Mural de Atividades & Relatórios
                  </h4>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded font-mono">
                    {teacherReports.filter(rep => {
                      const isRelatorio = rep.title.startsWith('[Relatório]');
                      if (isRelatorio) {
                        return currentUser?.role === 'admin' || rep.teacherEmail.toLowerCase() === currentUser?.email?.toLowerCase();
                      }
                      return true;
                    }).length} Ativos
                  </span>
                </div>

                {(() => {
                  const filteredMuralReports = teacherReports.filter(rep => {
                    const isRelatorio = rep.title.startsWith('[Relatório]');
                    if (isRelatorio) {
                      return currentUser?.role === 'admin' || rep.teacherEmail.toLowerCase() === currentUser?.email?.toLowerCase();
                    }
                    return true; // Admin guidelines are visible to everyone
                  });

                  if (filteredMuralReports.length === 0) {
                    return (
                      <div className="text-center py-16">
                        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2 animate-bounce" />
                        <p className="text-xs text-slate-500 font-bold">Nenhum item publicado ou compartilhado no mural ainda.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
                      {filteredMuralReports.map(rep => {
                        const isRelatorio = rep.title.startsWith('[Relatório]');
                        
                        let displayTitle = rep.title;
                        let category = isRelatorio ? "Relatório" : "Geral";
                        let priority = isRelatorio ? "Docência" : "Média";

                        const categoryMatch = rep.title.match(/^\[(.*?)\]/);
                        if (categoryMatch) {
                          category = categoryMatch[1];
                          displayTitle = displayTitle.replace(/^\[.*?\]/, '').trim();
                        }

                        const priorityMatch = displayTitle.match(/^\[(.*?)\]/);
                        if (priorityMatch) {
                          priority = priorityMatch[1];
                          displayTitle = displayTitle.replace(/^\[.*?\]/, '').trim();
                        }

                        const totalTasks = rep.studentStats.length;
                        const completedTasks = rep.studentStats.filter(t => t.presenceRate === 100 || t.status === 'Concluído').length;
                        const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

                        return (
                          <div
                            key={rep.id}
                            className={`p-4 border dark:border-white/5 rounded-2xl hover:border-slate-300 dark:hover:border-white/10 transition-all flex flex-col justify-between space-y-3.5 ${
                              isRelatorio 
                                ? 'bg-gradient-to-br from-emerald-50/20 to-teal-50/10 dark:from-emerald-950/5 dark:to-transparent border-emerald-100/50 dark:border-emerald-950/20' 
                                : 'bg-slate-50/50 dark:bg-slate-950/20'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 dark:border-white/5">
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                                  isRelatorio
                                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                                    : priority === 'Alta' 
                                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400' 
                                    : priority === 'Média'
                                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                                }`}>
                                  {isRelatorio ? 'Classe: Rendimento' : `Urgência: ${priority}`}
                                </span>
                                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                                  isRelatorio 
                                    ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400'
                                    : 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
                                }`}>
                                  {category}
                                </span>
                                {rep.pdfUrl && (
                                  <span className="bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1">
                                    <Paperclip className="w-2.5 h-2.5" />
                                    PDF
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-450 font-bold font-mono">
                                {isRelatorio ? 'Enviado em' : 'Prazo'}: {rep.dateSent.split('-').reverse().join('/')}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <h5 className="font-black text-xs text-slate-800 dark:text-slate-100 line-clamp-2">
                                {isRelatorio ? displayTitle.replace(/^\[Rendimento\]\s*/, '') : displayTitle}
                              </h5>
                              {isRelatorio && (
                                <p className="text-[10px] text-slate-450 font-bold">
                                  Turma: <span className="text-slate-650">{getClassName(rep.classId)}</span> • Curso: <span className="text-slate-650">{getCourseName(rep.courseId)}</span>
                                </p>
                              )}
                            </div>

                            {/* Render different stats/progress based on type */}
                            {isRelatorio ? (
                              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 bg-white/60 dark:bg-slate-900/40 p-2.5 rounded-xl border dark:border-white/5">
                                <span>Presença Média: <span className="text-emerald-600 dark:text-emerald-400 font-black">{Math.round(rep.studentStats.reduce((acc, curr) => acc + curr.presenceRate, 0) / (rep.studentStats.length || 1))}%</span></span>
                                <span>Média Notas: <span className="text-indigo-600 dark:text-indigo-400 font-black">{Math.round(rep.studentStats.reduce((acc, curr) => acc + curr.averageGrade, 0) / (rep.studentStats.length || 1) * 10) / 10} val</span></span>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                                  <span>Tarefas: {completedTasks}/{totalTasks}</span>
                                  <span className="text-emerald-600 dark:text-emerald-400">{progressPercent}%</span>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5">
                                  <div 
                                    className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300" 
                                    style={{ width: `${progressPercent}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            <div className="flex items-center justify-between pt-1">
                              <p className="text-[9px] text-slate-400 font-mono">
                                {isRelatorio ? 'Por Docente:' : 'Por:'} <span className="font-bold">{rep.teacherName}</span>
                              </p>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => setSelectedReportIdForDetail(rep.id)}
                                  className={`font-extrabold text-[10.5px] py-1.5 px-3 rounded-lg transition-colors cursor-pointer ${
                                    isRelatorio
                                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                                      : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                                  }`}
                                >
                                  {isRelatorio ? 'Analisar Relatório' : 'Ver Detalhes & Checklist'}
                                </button>
                                {(currentUser?.role === 'admin' || currentUser?.role === 'professor') && (
                                  <button
                                    onClick={() => {
                                      if (confirm(isRelatorio ? 'Deseja excluir este relatório permanentemente?' : 'Deseja excluir esta atividade permanentemente?')) {
                                        onDeleteTeacherReport(rep.id);
                                      }
                                    }}
                                    className="text-rose-600 hover:text-rose-800 dark:text-rose-450 p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                                    title={isRelatorio ? "Remover Relatório" : "Remover Atividade"}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
