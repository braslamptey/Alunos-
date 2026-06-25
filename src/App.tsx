/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Home, 
  Users, 
  BookOpen, 
  Layers, 
  CalendarDays, 
  CreditCard, 
  UserCheck, 
  SlidersHorizontal,
  Moon, 
  Sun, 
  Menu,
  X,
  LogOut,
  Info,
  Notebook,
  Laptop
} from 'lucide-react';
import { 
  Student, 
  Course, 
  ClassGroup, 
  Attendance, 
  Tuition, 
  Subject,
  SubjectColor,
  AppSettings, 
  BackupData,
  TeacherAttendance,
  Teacher,
  SavedUser,
  StudentGrade,
  TeacherReport
} from './types';
import { 
  getStoredData, 
  saveStoredData, 
  clearLocalStorage,
  DEFAULT_SETTINGS 
} from './utils/storage';

// Main interactive school modules
import Dashboard from './components/Dashboard';
import AlunosModule from './components/AlunosModule';
import ProfessoresModule from './components/ProfessoresModule';
import CursosModule from './components/CursosModule';
import TurmasModule from './components/TurmasModule';
import PresencaModule from './components/PresencaModule';
import UsuariosModule from './components/UsuariosModule';
import ConfiguracoesModule from './components/ConfiguracoesModule';
import Login from './components/Login';

export default function App() {
  // Session Authentication & Multi-user state
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: 'admin' | 'professor' | 'aluno'; studentId?: string } | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  // Alunos App Core State Collections
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teacherAttendances, setTeacherAttendances] = useState<TeacherAttendance[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [studentGrades, setStudentGrades] = useState<StudentGrade[]>([]);
  const [teacherReports, setTeacherReports] = useState<TeacherReport[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  // Preselected Course and Class for Teacher direct attendance launch
  const [preselectedCourseId, setPreselectedCourseId] = useState<string>('');
  const [preselectedClassId, setPreselectedClassId] = useState<string>('');

  // Layout Routing State Controls
  const [activeTab, setActiveTab] = useState<'home' | 'alunos' | 'professores' | 'cursos' | 'turmas' | 'presenca' | 'usuarios' | 'configuracoes' | 'sobre'>('home');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  // 1. Restore auth state & theme choice on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('edugestor_current_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setCurrentUser(parsed);
        setActiveTab('home');
      } catch (e) {
        console.error('Falha ao restaurar sessão:', e);
      }
    }
    setAuthChecked(true);

    const savedTheme = localStorage.getItem('edugestor_theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // 2. Load scoped data whenever the logged-in session changes
  useEffect(() => {
    if (!authChecked) return;

    const data = getStoredData(currentUser?.email);
    setStudents(data.students || []);
    setCourses(data.courses || []);
    setClasses(data.classes || []);
    setAttendances(data.attendances || []);
    setTuitions(data.tuitions || []);
    setSubjects(data.subjects || []);
    setTeacherAttendances(data.teacherAttendances || []);
    setTeachers(data.teachers || []);
    setStudentGrades(data.studentGrades || []);
    setTeacherReports(data.teacherReports || []);
    setSettings(data.settings || DEFAULT_SETTINGS);
  }, [currentUser, authChecked]);

  const syncToLocalStorage = (updatedData: Partial<BackupData>) => {
    saveStoredData(updatedData, currentUser?.email);
  };

  // CALLBACK WRAPPERS: Teachers
  const handleAddTeacher = (newTeacher: Omit<Teacher, 'id'>) => {
    const teacherId = `tch-${Date.now()}`;
    const teacher: Teacher = {
      ...newTeacher,
      id: teacherId
    };
    const updated = [...teachers, teacher];
    setTeachers(updated);
    syncToLocalStorage({ teachers: updated });

    // Synchronize to the central registered users list so they can log in
    const usersRaw = localStorage.getItem('edugestor_registered_users') || '[]';
    let registeredUsers: SavedUser[] = [];
    try {
      registeredUsers = JSON.parse(usersRaw);
    } catch (e) {
      registeredUsers = [];
    }

    const exists = registeredUsers.some(u => u.email.toLowerCase() === teacher.email.toLowerCase());
    if (!exists) {
      registeredUsers.push({
        name: teacher.name,
        email: teacher.email.toLowerCase(),
        passwordHash: teacher.password || '123',
        role: 'professor'
      });
      localStorage.setItem('edugestor_registered_users', JSON.stringify(registeredUsers));
    }
  };

  const handleDeleteTeacher = (id: string) => {
    const teacher = teachers.find(t => t.id === id);
    const updated = teachers.filter(t => t.id !== id);
    setTeachers(updated);
    syncToLocalStorage({ teachers: updated });

    if (teacher) {
      const usersRaw = localStorage.getItem('edugestor_registered_users') || '[]';
      let registeredUsers: SavedUser[] = [];
      try {
        registeredUsers = JSON.parse(usersRaw);
      } catch (e) {
        registeredUsers = [];
      }
      const filteredUsers = registeredUsers.filter(u => u.email.toLowerCase() !== teacher.email.toLowerCase());
      localStorage.setItem('edugestor_registered_users', JSON.stringify(filteredUsers));
    }
  };

  const handleStartTeacherRollCall = (courseId: string, classId: string) => {
    setPreselectedCourseId(courseId);
    setPreselectedClassId(classId);
    setActiveTab('presenca');
  };

  // CALLBACK WRAPPERS: Teacher Attendance
  const handleAddTeacherAttendance = (newAtt: Omit<TeacherAttendance, 'id'>) => {
    const att: TeacherAttendance = {
      ...newAtt,
      id: `tatt-${Date.now()}`
    };
    const updated = [...teacherAttendances, att];
    setTeacherAttendances(updated);
    syncToLocalStorage({ teacherAttendances: updated });
  };

  const handleDeleteTeacherAttendance = (id: string) => {
    const updated = teacherAttendances.filter(a => a.id !== id);
    setTeacherAttendances(updated);
    syncToLocalStorage({ teacherAttendances: updated });
  };

  // Toggle color theme
  const toggleTheme = () => {
    const nextVal = !isDarkMode;
    setIsDarkMode(nextVal);
    if (nextVal) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('edugestor_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('edugestor_theme', 'light');
    }
  };

  // CALLBACK WRAPPERS: Alunos/Students
  const handleAddStudent = (newStud: Omit<Student, 'id'>) => {
    const student: Student = {
      ...newStud,
      id: `std-${Date.now()}`
    };
    const updated = [...students, student];
    setStudents(updated);
    syncToLocalStorage({ students: updated });
  };

  const handleDeleteStudent = (id: string) => {
    // Delete associated bills
    const cleanTuitions = tuitions.filter(t => t.studentId !== id);
    setTuitions(cleanTuitions);

    const updated = students.filter(s => s.id !== id);
    setStudents(updated);
    syncToLocalStorage({ students: updated, tuitions: cleanTuitions });
  };

  // CALLBACK WRAPPERS: Cursos
  const handleAddCourse = (
    newCourse: Omit<Course, 'id'>, 
    courseSubjects?: { name: string; teacher?: string; room?: string; hours?: number }[]
  ) => {
    const courseId = `crs-${Date.now()}`;
    const course: Course = {
      ...newCourse,
      id: courseId
    };
    const updatedCourses = [...courses, course];
    setCourses(updatedCourses);

    if (courseSubjects && courseSubjects.length > 0) {
      const colors: SubjectColor[] = ['violet', 'emerald', 'sky', 'rose', 'amber', 'indigo', 'teal', 'orange', 'fuchsia'];
      const newSubjects: Subject[] = courseSubjects.map((sub, idx) => ({
        id: `sub-${Date.now()}-${idx}`,
        name: sub.name,
        teacher: sub.teacher || undefined,
        room: sub.room || undefined,
        color: colors[idx % colors.length],
        minGradeNeeded: 6.0,
        totalHours: sub.hours || 60,
        courseId: courseId
      }));
      const updatedSubjects = [...subjects, ...newSubjects];
      setSubjects(updatedSubjects);
      syncToLocalStorage({ courses: updatedCourses, subjects: updatedSubjects });
    } else {
      syncToLocalStorage({ courses: updatedCourses });
    }
  };

  const handleDeleteCourse = (id: string) => {
    // Cascade-delete matching classes, students, and subjects
    const cleanClasses = classes.filter(cl => cl.courseId !== id);
    setClasses(cleanClasses);

    const cleanStudents = students.filter(s => s.courseId !== id);
    setStudents(cleanStudents);

    const cleanSubjects = subjects.filter(sub => sub.courseId !== id);
    setSubjects(cleanSubjects);

    const updated = courses.filter(c => c.id !== id);
    setCourses(updated);
    syncToLocalStorage({ 
      courses: updated, 
      classes: cleanClasses, 
      students: cleanStudents, 
      subjects: cleanSubjects 
    });
  };

  // CALLBACK WRAPPERS: Turmas
  const handleAddClass = (newClass: Omit<ClassGroup, 'id'>) => {
    const classGroup: ClassGroup = {
      ...newClass,
      id: `cls-${Date.now()}`
    };
    const updated = [...classes, classGroup];
    setClasses(updated);
    syncToLocalStorage({ classes: updated });
  };

  const handleDeleteClass = (id: string) => {
    const updated = classes.filter(cl => cl.id !== id);
    setClasses(updated);
    syncToLocalStorage({ classes: updated });
  };

  // CALLBACK WRAPPERS: Presenças
  const handleAddAttendance = (newAtt: Omit<Attendance, 'id'>) => {
    const att: Attendance = {
      ...newAtt,
      id: `att-${Date.now()}`
    };
    const updated = [...attendances, att];
    setAttendances(updated);
    syncToLocalStorage({ attendances: updated });
  };

  const handleDeleteAttendance = (id: string) => {
    const updated = attendances.filter(a => a.id !== id);
    setAttendances(updated);
    syncToLocalStorage({ attendances: updated });
  };

  // CALLBACK WRAPPERS: Notas e Relatórios
  const handleAddStudentGrade = (newGrade: Omit<StudentGrade, 'id'>) => {
    const grade: StudentGrade = {
      ...newGrade,
      id: `std-grd-${Date.now()}`
    };
    const updated = [...studentGrades, grade];
    setStudentGrades(updated);
    syncToLocalStorage({ studentGrades: updated });
  };

  const handleDeleteStudentGrade = (id: string) => {
    const updated = studentGrades.filter(g => g.id !== id);
    setStudentGrades(updated);
    syncToLocalStorage({ studentGrades: updated });
  };

  const handleAddTeacherReport = (newReport: Omit<TeacherReport, 'id'> & { id?: string }) => {
    const report: TeacherReport = {
      ...newReport,
      id: newReport.id || `rep-${Date.now()}`
    };
    const exists = teacherReports.some(r => r.id === report.id);
    const updated = exists
      ? teacherReports.map(r => r.id === report.id ? report : r)
      : [...teacherReports, report];
    setTeacherReports(updated);
    syncToLocalStorage({ teacherReports: updated });
  };

  const handleDeleteTeacherReport = (id: string) => {
    const updated = teacherReports.filter(r => r.id !== id);
    setTeacherReports(updated);
    syncToLocalStorage({ teacherReports: updated });
  };

  // Seeding/Populating realistic school mockup entries instantly
  const handlePopulateDummyData = () => {
    const seededCourses: Course[] = [
      { id: 'crs-web', name: 'Desenvolvimento Web Front-End', code: 'WEB', durationHours: 120, description: 'Engloba HTML5, CSS3, ES6+, Tailwind e frameworks reativos.' },
      { id: 'crs-inf', name: 'Técnico em Informática Geral', code: 'INF', durationHours: 850, description: 'Aborda redes, suporte, hardware, banco de dados corporativos e lógica.' },
    ];

    const seededClasses: ClassGroup[] = [
      { id: 'cls-alpha', name: 'Web Designer - Turma Alpha', courseId: 'crs-web', description: 'Sala de multimídia número 14, bloco acadêmico central.' },
      { id: 'cls-beta', name: 'Hardware Avançado - Turma Beta', courseId: 'crs-inf', description: 'Laboratório avançado de infraestrutura de redes 3.' },
    ];

    const seededStudents: Student[] = [
      { id: 'std-1', name: 'Brás Lamptey', email: 'braslamptey18@gmail.com', phone: '(92) 98533-3196', document: 'BI002931XA3', address: 'Bairro Palanca, Luanda, Angola', legalGuardians: 'James Lamptey (Encarregado)', courseId: 'crs-web', classId: 'cls-alpha' },
      { id: 'std-2', name: 'Jandira Silva', email: 'jandira@alunosapp.com', phone: '(92) 95112-2342', document: 'BI8291039L9', address: 'Luanda Centro, Angola', legalGuardians: 'Maria Silva (Mãe)', courseId: 'crs-inf', classId: 'cls-beta' },
    ];

    const seededTuitions: Tuition[] = [
      { id: 'tu-1', studentId: 'std-1', courseId: 'crs-web', dueDate: '2026-07-10', installmentsCount: 3, amount: 25000, status: 'pending', description: 'Mensalidade Escolar Julho - Parcela 1' },
      { id: 'tu-2', studentId: 'std-2', courseId: 'crs-inf', dueDate: '2026-07-10', installmentsCount: 1, amount: 18000, status: 'paid', description: 'Matrícula Inicial Informática Geral' },
    ];

    const seededSubjects: Subject[] = [
      { id: 'sub-log', name: 'Lógica de Programação', teacher: 'Prof. Lucas Santos', color: 'violet', minGradeNeeded: 6.0, totalHours: 80, room: 'Lab de Informática 1' },
      { id: 'sub-arq', name: 'Arquitetura de Computadores', teacher: 'Prof. Ana Kiala', color: 'emerald', minGradeNeeded: 6.0, totalHours: 60, room: 'Sala 14' },
      { id: 'sub-req', name: 'Engenharia de Requisitos', teacher: 'Prof. Carlos Neto', color: 'sky', minGradeNeeded: 6.5, totalHours: 40, room: 'Sala 12' }
    ];

    const seededTeachers: Teacher[] = [
      {
        id: 'tch-bras',
        name: 'Prof. Bras Lamptey',
        email: 'braslamptey18@gmail.com',
        phone: '(92) 98533-3196',
        password: '123',
        courseIds: ['crs-web'],
        classIds: ['cls-alpha']
      }
    ];

    setCourses(seededCourses);
    setClasses(seededClasses);
    setStudents(seededStudents);
    setTuitions(seededTuitions);
    setSubjects(seededSubjects);
    setTeachers(seededTeachers);

    saveStoredData({
      courses: seededCourses,
      classes: seededClasses,
      students: seededStudents,
      tuitions: seededTuitions,
      subjects: seededSubjects,
      teachers: seededTeachers,
      attendances: []
    }, currentUser?.email);
  };

  const handleUpdateSettings = (newSet: AppSettings) => {
    setSettings(newSet);
    syncToLocalStorage({ settings: newSet });
  };

  const handleResetToDefaults = () => {
    clearLocalStorage(currentUser?.email);
    setStudents([]);
    setCourses([]);
    setClasses([]);
    setAttendances([]);
    setTuitions([]);
    setSubjects([]);
    setTeachers([]);
    setSettings(DEFAULT_SETTINGS);
  };

  const handleLogout = () => {
    localStorage.removeItem('edugestor_current_user');
    setCurrentUser(null);
    setActiveTab('home');
    setDrawerOpen(false);
  };

  const handleNavigateToTab = (tabId: 'home' | 'alunos' | 'professores' | 'cursos' | 'turmas' | 'presenca' | 'usuarios' | 'configuracoes' | 'sobre') => {
    setActiveTab(tabId);
    setDrawerOpen(false);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  // If no user, show the high-fidelity school Login screen
  if (currentUser === null) {
    return (
      <Login 
        onLoginSuccess={(user) => {
          setCurrentUser(user as any);
          localStorage.setItem('edugestor_current_user', JSON.stringify(user));
          setActiveTab('home');
        }}
        defaultEmail="admin@edugestor.com"
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 relative overflow-hidden pb-20 md:pb-8">
      
      {/* Dynamic Background decor */}
      <div className="absolute top-[-5%] left-[-5%] w-[40vw] h-[40vw] rounded-full bg-blue-500/5 dark:bg-blue-500/2 filter blur-3xl pointer-events-none" />
      
      {/* Navigation Header bar matching exact screenshots */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200/40 dark:border-white/5 px-4 md:px-8 py-3.5 flex items-center justify-between">
        
        {/* Logo and App Title */}
        <div className="flex items-center gap-2.5">
          <button 
            type="button" 
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-655 mr-1 cursor-pointer flex items-center justify-center"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow shadow-blue-505/20 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight flex items-center gap-1.5">
              Alunos App
              <span className="text-[10px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-950 px-2 py-0.5 rounded-full">
                v1.0.48
              </span>
            </h1>
            <p className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wide">Gestão Escolar Oficial</p>
          </div>
        </div>

        {/* Desktop Quick Nav bar linking standard triggers (hidden on mobile sizing) */}
        <nav className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-slate-500">
          <button 
            onClick={() => handleNavigateToTab('home')}
            className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'home' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
          >
            Início
          </button>

          {currentUser?.role === 'admin' ? (
            <>
              <button 
                onClick={() => handleNavigateToTab('alunos')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'alunos' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Alunos
              </button>
              <button 
                onClick={() => handleNavigateToTab('professores')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'professores' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Professores
              </button>
              <button 
                onClick={() => handleNavigateToTab('cursos')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'cursos' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Cursos
              </button>
              <button 
                onClick={() => handleNavigateToTab('turmas')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'turmas' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Turmas
              </button>
              <button 
                onClick={() => handleNavigateToTab('presenca')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'presenca' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Presenças/Notas
              </button>
              <button 
                onClick={() => handleNavigateToTab('usuarios')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'usuarios' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Usuários
              </button>
              <button 
                onClick={() => handleNavigateToTab('configuracoes')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'configuracoes' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Configurações
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => handleNavigateToTab('presenca')}
                className={`px-3 py-2 rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5 ${activeTab === 'presenca' ? 'text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
              >
                Presença
              </button>
            </>
          )}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          
          {/* Theme toggler */}
          <button 
            onClick={toggleTheme}
            className="p-2 border border-slate-200 dark:border-white/5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 text-slate-450 cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-blue-500" />}
          </button>

          {/* Active operator quick badge */}
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 border border-slate-200 dark:border-white/5 rounded-full text-xs font-bold text-slate-600 bg-slate-50 dark:bg-slate-900/80">
            <UserCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="truncate max-w-[125px]">{currentUser?.name || currentUser?.email || 'Usuário'}</span>
          </div>

          <button 
            onClick={handleLogout}
            className="p-2 border border-slate-200 dark:border-white/5 rounded-xl hover:bg-rose-50 text-slate-450 hover:text-rose-500 cursor-pointer"
            title="Sair do terminal"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* THE SCREEN 3 LEFT SIDEBAR DRAWER PANEL (Overlays and glides open) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex animate-fade-in bg-black/60 backdrop-blur-xs select-none">
          
          <div className="w-72 bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col justify-between animate-slide-in relative">
            
            <button 
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 text-white hover:text-slate-200 pointer z-40"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Blue profile banner matching Screen 3 precisely */}
            <div className="bg-[#2196f3] text-white p-6 pt-10 flex flex-col items-center text-center space-y-3 shrink-0">
              {/* Profile Avatar with first letter */}
              <div className="w-16 h-16 rounded-full bg-white text-blue-600 flex items-center justify-center font-black text-2xl shadow-md border-4 border-blue-400">
                {(currentUser?.name || 'A').charAt(0).toUpperCase()}
              </div>
              
              <div className="space-y-0.5">
                <h3 className="font-extrabold text-sm tracking-wide leading-tight">{currentUser?.name || 'Usuário'}</h3>
                <p className="text-[10.5px] text-blue-100 font-mono tracking-wide">{currentUser?.email || ''}</p>
              </div>
              
              <span className="text-[9px] font-bold bg-blue-700/60 px-2 py-0.5 rounded-full uppercase my-1 text-blue-50">
                {currentUser?.role === 'admin' ? 'Administrador Geral' : 'Professor Docente'}
              </span>
            </div>

            {/* Menu options list */}
            <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 font-bold text-xs text-slate-605">
              
              <button 
                onClick={() => handleNavigateToTab('home')}
                className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'home' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
              >
                <Home className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                Início (Menu Grid)
              </button>

              {currentUser?.role === 'admin' ? (
                <>
                  <button 
                    onClick={() => handleNavigateToTab('alunos')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'alunos' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <Users className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Alunos
                  </button>

                  <button 
                    onClick={() => handleNavigateToTab('professores')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'professores' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <UserCheck className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Professores
                  </button>

                  <button 
                    onClick={() => handleNavigateToTab('cursos')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'cursos' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <BookOpen className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Cursos
                  </button>

                  <button 
                    onClick={() => handleNavigateToTab('turmas')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'turmas' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <Layers className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Turmas
                  </button>

                  <button 
                    onClick={() => handleNavigateToTab('presenca')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'presenca' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <CalendarDays className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Presenças/Notas
                  </button>

                  <button 
                    onClick={() => handleNavigateToTab('usuarios')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'usuarios' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <UserCheck className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Usuários
                  </button>

                  <button 
                    onClick={() => handleNavigateToTab('configuracoes')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'configuracoes' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <SlidersHorizontal className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Configurações
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => handleNavigateToTab('presenca')}
                    className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'presenca' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
                  >
                    <CalendarDays className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                    Presença Alunos
                  </button>
                </>
              )}

              <button 
                onClick={() => handleNavigateToTab('sobre')}
                className={`w-full py-3 px-4 rounded-xl text-left flex items-center gap-3.5 ${activeTab === 'sobre' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'hover:bg-slate-50 dark:hover:bg-white/5'}`}
              >
                <Laptop className="w-4.5 h-4.5 shrink-0 text-slate-400" />
                Sobre o App
              </button>

            </div>

            {/* Logout drawer button */}
            <div className="p-4 border-t border-slate-100 dark:border-white/5">
              <button
                onClick={handleLogout}
                className="w-full py-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 text-rose-600 dark:text-rose-450 flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sair da Conta
              </button>
            </div>

          </div>
          
          {/* Back click close zone */}
          <div onClick={() => setDrawerOpen(false)} className="flex-1 h-full" />
        </div>
      )}

      {/* CORE FRAMEWORK WORKSPACE INNER CONTENT */}
      <main id="app-workspace-flow" className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 lg:py-10">
        
        {activeTab === 'home' && (
          <Dashboard 
            students={students}
            courses={courses}
            classes={classes}
            tuitions={tuitions}
            attendances={attendances}
            teachers={teachers}
            currentUser={currentUser}
            onNavigateToTab={handleNavigateToTab}
            onPopulateDummyData={handlePopulateDummyData}
            onStartTeacherRollCall={handleStartTeacherRollCall}
          />
        )}

        {activeTab === 'alunos' && (
          <AlunosModule 
            students={students}
            courses={courses}
            classes={classes}
            onAddStudent={handleAddStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        )}

        {activeTab === 'professores' && (
          <ProfessoresModule 
            teachers={teachers}
            courses={courses}
            classes={classes}
            students={students}
            attendances={attendances}
            onAddTeacher={handleAddTeacher}
            onDeleteTeacher={handleDeleteTeacher}
          />
        )}

        {activeTab === 'cursos' && (
          <CursosModule 
            courses={courses}
            subjects={subjects}
            onAddCourse={handleAddCourse}
            onDeleteCourse={handleDeleteCourse}
          />
        )}

        {activeTab === 'turmas' && (
          <TurmasModule 
            classes={classes}
            courses={courses}
            onAddClass={handleAddClass}
            onDeleteClass={handleDeleteClass}
          />
        )}

        {activeTab === 'presenca' && (
          <PresencaModule 
            attendances={attendances}
            students={students}
            classes={classes}
            courses={courses}
            subjects={subjects}
            onAddAttendance={handleAddAttendance}
            onDeleteAttendance={handleDeleteAttendance}
            teacherProfile={teachers.find(t => t.email.toLowerCase() === currentUser?.email?.toLowerCase())}
            currentUser={currentUser}
            preselectedCourseId={preselectedCourseId}
            preselectedClassId={preselectedClassId}
            onClearPreselected={() => {
              setPreselectedCourseId('');
              setPreselectedClassId('');
            }}
            studentGrades={studentGrades}
            teacherReports={teacherReports}
            onAddStudentGrade={handleAddStudentGrade}
            onDeleteStudentGrade={handleDeleteStudentGrade}
            onAddTeacherReport={handleAddTeacherReport}
            onDeleteTeacherReport={handleDeleteTeacherReport}
          />
        )}

        {activeTab === 'usuarios' && (
          <UsuariosModule 
            currentUser={currentUser}
          />
        )}

        {activeTab === 'configuracoes' && (
          <ConfiguracoesModule 
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetToDefaults={handleResetToDefaults}
            onPopulateDummyData={handlePopulateDummyData}
          />
        )}

        {activeTab === 'sobre' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-2xl p-6 md:p-8 space-y-4 max-w-lg mx-auto text-center relative shadow-sm">
            <GraduationCap className="w-12 h-12 text-blue-600 mx-auto animate-bounce" />
            <div>
              <h3 className="font-extrabold text-lg text-slate-800 dark:text-slate-100">AlunosApp • EduGestor</h3>
              <p className="text-xs text-slate-450 mt-1">Plataforma Inteligente de Gestão Acadêmica Integrada</p>
            </div>
            
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold pt-2 border-t font-sans">
              Versão oficial de Sandbox compilada como **Build 1.0.48**. Desenvolvido com carinho para suprir o controle letivo pessoal, andamento curricular de turmas acadêmicas e diários para chamada do Alunos App.
            </p>

            <div className="pt-4 text-[10px] text-slate-400 font-mono flex items-center justify-between">
              <span>Licença: Ativo Premium</span>
              <span>© 2026 AlunosApp Inc.</span>
            </div>
          </div>
        )}

      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR matching exact layouts screen 2 & others */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200/50 dark:border-white/5 py-2 px-6 flex justify-between items-center z-40 shadow-lg">
        <button 
          onClick={() => handleNavigateToTab('home')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors ${activeTab === 'home' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-450'}`}
        >
          <Home className="w-5 h-5" />
          <span>Início</span>
        </button>

        <button 
          onClick={() => handleNavigateToTab('alunos')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors ${activeTab === 'alunos' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-450'}`}
        >
          <Users className="w-5 h-5" />
          <span>Alunos</span>
        </button>

        {/* Tab: Drawer Toggle */}
        <button 
          onClick={() => setDrawerOpen(true)}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors ${drawerOpen ? 'text-blue-600 dark:text-blue-400' : 'text-slate-450'}`}
        >
          <Menu className="w-5 h-5" />
          <span>Menu</span>
        </button>

        {/* Tab: Sobre */}
        <button 
          onClick={() => handleNavigateToTab('sobre')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors ${activeTab === 'sobre' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-450'}`}
        >
          <Laptop className="w-5 h-5" />
          <span>Sobre App</span>
        </button>
      </footer>

    </div>
  );
}
