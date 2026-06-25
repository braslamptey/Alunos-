/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Student, 
  Course, 
  ClassGroup, 
  Attendance, 
  Tuition, 
  Subject, 
  Grade, 
  Absence, 
  ClassSchedule, 
  StudentTask, 
  WidgetOption, 
  AppSettings, 
  BackupData 
} from '../types';

// Let's keep initial default items fully empty to be "tudo zerado" as requested!
export const INITIAL_STUDENTS: Student[] = [];
export const INITIAL_COURSES: Course[] = [];
export const INITIAL_CLASSES: ClassGroup[] = [];
export const INITIAL_ATTENDANCES: Attendance[] = [];
export const INITIAL_TUITIONS: Tuition[] = [];

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'sub-log', name: 'Lógica de Programação', teacher: 'Prof. Lucas Santos', color: 'violet', minGradeNeeded: 6.0, totalHours: 80, room: 'Lab de Informática 1' },
  { id: 'sub-arq', name: 'Arquitetura de Computadores', teacher: 'Prof. Ana Kiala', color: 'emerald', minGradeNeeded: 6.0, totalHours: 60, room: 'Sala 14' },
  { id: 'sub-req', name: 'Engenharia de Requisitos', teacher: 'Prof. Carlos Neto', color: 'sky', minGradeNeeded: 6.5, totalHours: 40, room: 'Sala 12' }
];
export const INITIAL_GRADES: Grade[] = [];
export const INITIAL_ABSENCES: Absence[] = [];
export const INITIAL_SCHEDULES: ClassSchedule[] = [];
export const INITIAL_TASKS: StudentTask[] = [];

export const DEFAULT_WIDGETS: WidgetOption[] = [
  { id: 'stats', title: 'Resumo do App', enabled: true, order: 1 },
  { id: 'recent-students', title: 'Alunos Recentes', enabled: true, order: 2 },
  { id: 'recent-tuitions', title: 'Mensalidades Recentes', enabled: true, order: 3 },
];

export const DEFAULT_SETTINGS: AppSettings = {
  minPassingGrade: 6.0,
  maxAbsencesPercent: 25.0,
  language: 'pt-BR',
};

const STORAGE_KEY_PREFIX = 'edugestor_data_';

function getKeyPrefix(email?: string): string {
  // To allow a fully shared school database across admin, professors, and students,
  // we use a single unified prefix. We use the admin's default prefix to preserve existing data.
  return `${STORAGE_KEY_PREFIX}admin_edugestor_com_`;
}

export function getStoredData(email?: string): BackupData {
  try {
    const prefix = getKeyPrefix(email);
    
    // Run self-healing database migration if the unified database is currently empty
    // but data exists in other prefixes (guest or user-specific)
    const targetStudentsRaw = localStorage.getItem(`${prefix}students`);
    if (!targetStudentsRaw || targetStudentsRaw === '[]') {
      const possiblePrefixes = [
        STORAGE_KEY_PREFIX, // guest / default prefix
      ];
      if (email) {
        const userPrefix = `${STORAGE_KEY_PREFIX}${email.toLowerCase().replace(/[@.]/g, '_')}_`;
        if (userPrefix !== prefix) {
          possiblePrefixes.push(userPrefix);
        }
      }
      
      for (const srcPrefix of possiblePrefixes) {
        const srcStudentsRaw = localStorage.getItem(`${srcPrefix}students`);
        if (srcStudentsRaw && srcStudentsRaw !== '[]') {
          const keysToMigrate = [
            'students', 'courses', 'classes', 'attendances', 'tuitions', 
            'teacher_attendances', 'teachers', 'subjects', 'grades', 
            'absences', 'schedules', 'tasks', 'widgets', 'settings',
            'student_grades', 'teacher_reports'
          ];
          for (const key of keysToMigrate) {
            const val = localStorage.getItem(`${srcPrefix}${key}`);
            if (val) {
              localStorage.setItem(`${prefix}${key}`, val);
            }
          }
          console.log(`Migrated school data from ${srcPrefix} to unified database ${prefix}`);
          break; // Stop after first successful migration source
        }
      }
    }
    
    // Core Alunos App assets
    const studentsRaw = localStorage.getItem(`${prefix}students`);
    const coursesRaw = localStorage.getItem(`${prefix}courses`);
    const classesRaw = localStorage.getItem(`${prefix}classes`);
    const attendancesRaw = localStorage.getItem(`${prefix}attendances`);
    const tuitionsRaw = localStorage.getItem(`${prefix}tuitions`);
    const teacherAttendancesRaw = localStorage.getItem(`${prefix}teacher_attendances`);
    const teachersRaw = localStorage.getItem(`${prefix}teachers`);
    const studentGradesRaw = localStorage.getItem(`${prefix}student_grades`);
    const teacherReportsRaw = localStorage.getItem(`${prefix}teacher_reports`);

    // Individual standard academic assets
    const subjectsRaw = localStorage.getItem(`${prefix}subjects`);
    const gradesRaw = localStorage.getItem(`${prefix}grades`);
    const absencesRaw = localStorage.getItem(`${prefix}absences`);
    const schedulesRaw = localStorage.getItem(`${prefix}schedules`);
    const tasksRaw = localStorage.getItem(`${prefix}tasks`);
    const widgetsRaw = localStorage.getItem(`${prefix}widgets`);
    const settingsRaw = localStorage.getItem(`${prefix}settings`);

    return {
      students: studentsRaw ? JSON.parse(studentsRaw) : INITIAL_STUDENTS,
      courses: coursesRaw ? JSON.parse(coursesRaw) : INITIAL_COURSES,
      classes: classesRaw ? JSON.parse(classesRaw) : INITIAL_CLASSES,
      attendances: attendancesRaw ? JSON.parse(attendancesRaw) : INITIAL_ATTENDANCES,
      tuitions: tuitionsRaw ? JSON.parse(tuitionsRaw) : INITIAL_TUITIONS,
      teacherAttendances: teacherAttendancesRaw ? JSON.parse(teacherAttendancesRaw) : [],
      teachers: teachersRaw ? JSON.parse(teachersRaw) : [],
      studentGrades: studentGradesRaw ? JSON.parse(studentGradesRaw) : [],
      teacherReports: teacherReportsRaw ? JSON.parse(teacherReportsRaw) : [],
      
      subjects: subjectsRaw ? JSON.parse(subjectsRaw) : INITIAL_SUBJECTS,
      grades: gradesRaw ? JSON.parse(gradesRaw) : INITIAL_GRADES,
      absences: absencesRaw ? JSON.parse(absencesRaw) : INITIAL_ABSENCES,
      schedules: schedulesRaw ? JSON.parse(schedulesRaw) : INITIAL_SCHEDULES,
      tasks: tasksRaw ? JSON.parse(tasksRaw) : INITIAL_TASKS,
      widgets: widgetsRaw ? JSON.parse(widgetsRaw) : DEFAULT_WIDGETS,
      settings: settingsRaw ? JSON.parse(settingsRaw) : DEFAULT_SETTINGS,
    };
  } catch (error) {
    console.error('Falha ao ler dados do localStorage:', error);
    return {
      students: INITIAL_STUDENTS,
      courses: INITIAL_COURSES,
      classes: INITIAL_CLASSES,
      attendances: INITIAL_ATTENDANCES,
      tuitions: INITIAL_TUITIONS,
      teacherAttendances: [],
      teachers: [],
      studentGrades: [],
      teacherReports: [],
      
      subjects: INITIAL_SUBJECTS,
      grades: INITIAL_GRADES,
      absences: INITIAL_ABSENCES,
      schedules: INITIAL_SCHEDULES,
      tasks: INITIAL_TASKS,
      widgets: DEFAULT_WIDGETS,
      settings: DEFAULT_SETTINGS,
    };
  }
}

export function saveStoredData(data: Partial<BackupData>, email?: string): void {
  try {
    const prefix = getKeyPrefix(email);
    
    // Core Alunos App saves
    if (data.students !== undefined) localStorage.setItem(`${prefix}students`, JSON.stringify(data.students));
    if (data.courses !== undefined) localStorage.setItem(`${prefix}courses`, JSON.stringify(data.courses));
    if (data.classes !== undefined) localStorage.setItem(`${prefix}classes`, JSON.stringify(data.classes));
    if (data.attendances !== undefined) localStorage.setItem(`${prefix}attendances`, JSON.stringify(data.attendances));
    if (data.tuitions !== undefined) localStorage.setItem(`${prefix}tuitions`, JSON.stringify(data.tuitions));
    if (data.teacherAttendances !== undefined) localStorage.setItem(`${prefix}teacher_attendances`, JSON.stringify(data.teacherAttendances));
    if (data.teachers !== undefined) localStorage.setItem(`${prefix}teachers`, JSON.stringify(data.teachers));
    if (data.studentGrades !== undefined) localStorage.setItem(`${prefix}student_grades`, JSON.stringify(data.studentGrades));
    if (data.teacherReports !== undefined) localStorage.setItem(`${prefix}teacher_reports`, JSON.stringify(data.teacherReports));

    // Secondary items
    if (data.subjects !== undefined) localStorage.setItem(`${prefix}subjects`, JSON.stringify(data.subjects));
    if (data.grades !== undefined) localStorage.setItem(`${prefix}grades`, JSON.stringify(data.grades));
    if (data.absences !== undefined) localStorage.setItem(`${prefix}absences`, JSON.stringify(data.absences));
    if (data.schedules !== undefined) localStorage.setItem(`${prefix}schedules`, JSON.stringify(data.schedules));
    if (data.tasks !== undefined) localStorage.setItem(`${prefix}tasks`, JSON.stringify(data.tasks));
    if (data.widgets !== undefined) localStorage.setItem(`${prefix}widgets`, JSON.stringify(data.widgets));
    if (data.settings !== undefined) localStorage.setItem(`${prefix}settings`, JSON.stringify(data.settings));
  } catch (e) {
    console.error('Falha ao gravar dados no localStorage:', e);
  }
}

export function clearLocalStorage(email?: string) {
  const prefix = getKeyPrefix(email);
  localStorage.removeItem(`${prefix}students`);
  localStorage.removeItem(`${prefix}courses`);
  localStorage.removeItem(`${prefix}classes`);
  localStorage.removeItem(`${prefix}attendances`);
  localStorage.removeItem(`${prefix}tuitions`);
  localStorage.removeItem(`${prefix}teacher_attendances`);
  localStorage.removeItem(`${prefix}teachers`);
  localStorage.removeItem(`${prefix}student_grades`);
  localStorage.removeItem(`${prefix}teacher_reports`);
  
  localStorage.removeItem(`${prefix}subjects`);
  localStorage.removeItem(`${prefix}grades`);
  localStorage.removeItem(`${prefix}absences`);
  localStorage.removeItem(`${prefix}schedules`);
  localStorage.removeItem(`${prefix}tasks`);
  localStorage.removeItem(`${prefix}widgets`);
  localStorage.removeItem(`${prefix}settings`);
}

// Map helper colors to Tailwind css styles for easy UI styling
export const COLOR_MAP: Record<string, {
  bg: string;
  text: string;
  border: string;
  accent: string;
  lightBg: string;
  hex: string;
}> = {
  violet: { bg: 'bg-violet-600', text: 'text-violet-600', border: 'border-violet-200', accent: 'violet', lightBg: 'bg-violet-50 dark:bg-violet-950/20', hex: '#8b5cf6' },
  emerald: { bg: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-200', accent: 'emerald', lightBg: 'bg-emerald-50 dark:bg-emerald-950/20', hex: '#10b981' },
  sky: { bg: 'bg-sky-600', text: 'text-sky-600', border: 'border-sky-200', accent: 'sky', lightBg: 'bg-sky-50 dark:bg-sky-950/20', hex: '#0ea5e9' },
  rose: { bg: 'bg-rose-600', text: 'text-rose-600', border: 'border-rose-200', accent: 'rose', lightBg: 'bg-rose-50 dark:bg-rose-950/20', hex: '#f43f5e' },
  amber: { bg: 'bg-amber-600', text: 'text-amber-600', border: 'border-amber-200', accent: 'amber', lightBg: 'bg-amber-50 dark:bg-amber-950/20', hex: '#f59e0b' },
  indigo: { bg: 'bg-indigo-600', text: 'text-indigo-600', border: 'border-indigo-200', accent: 'indigo', lightBg: 'bg-indigo-50 dark:bg-indigo-950/20', hex: '#6366f1' },
  teal: { bg: 'bg-teal-600', text: 'text-teal-600', border: 'border-teal-200', accent: 'teal', lightBg: 'bg-teal-50 dark:bg-teal-950/20', hex: '#14b8a6' },
  orange: { bg: 'bg-orange-600', text: 'text-orange-600', border: 'border-orange-200', accent: 'orange', lightBg: 'bg-orange-50 dark:bg-orange-950/20', hex: '#f97316' },
  fuchsia: { bg: 'bg-fuchsia-600', text: 'text-fuchsia-600', border: 'border-fuchsia-200', accent: 'fuchsia', lightBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/20', hex: '#d946ef' },
};

export const WEEKDAYS_NAMES = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
];

export const TASK_TYPE_MAP: Record<string, { label: string; iconName: string }> = {
  homework: { label: 'Dever de Casa', iconName: 'BookOpen' },
  exam: { label: 'Prova / Exame', iconName: 'Award' },
  project: { label: 'Trabalho / Projeto', iconName: 'Folder' },
  presentation: { label: 'Apresentação', iconName: 'Tv' },
  other: { label: 'Outro', iconName: 'Info' }
};

export const TASK_PRIORITY_MAP: Record<string, { label: string; colorClass: string }> = {
  low: { label: 'Baixa', colorClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450' },
  medium: { label: 'Média', colorClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-450' },
  high: { label: 'Alta', colorClass: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450' }
};
