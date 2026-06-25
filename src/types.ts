/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Colors for branding elements
export type SubjectColor = 'violet' | 'emerald' | 'sky' | 'rose' | 'amber' | 'indigo' | 'teal' | 'orange' | 'fuchsia';

// Alunos App Core Entities
export interface Student {
  id: string;
  name: string;
  phone: string; // e.g. (92) 85333-96
  email: string;
  document: string; // Documento / RG / CPF
  address: string;
  legalGuardians: string; // Responsáveis Legais
  courseId: string; // Linked Course ID
  classId: string; // Linked Class Group ID
}

export interface Course {
  id: string;
  name: string;
  code: string; // e.g. "INF", "MAT"
  description?: string;
  durationHours?: number;
}

export interface ClassGroup {
  id: string;
  name: string;
  description?: string;
  courseId: string; // Linked Course ID
  grade?: string; // Level e.g. '10ª Classe'
}

export interface StudentPresence {
  studentId: string;
  present: boolean;
}

export interface Attendance {
  id: string;
  classId: string;
  courseId?: string;
  subjectId?: string;
  date: string; // YYYY-MM-DD
  studentPresences: StudentPresence[];
  teacherEmail?: string;
  teacherName?: string;
}

export interface Tuition {
  id: string;
  studentId: string;
  courseId: string;
  dueDate: string; // YYYY-MM-DD
  installmentsCount: number; // N° Parcelas
  amount: number; // Valor da Mensalidade (number value)
  status: 'pending' | 'paid' | 'overdue';
  description?: string;
}

// Keep the local personal academic types as optional tools
export interface Subject {
  id: string;
  name: string;
  teacher?: string;
  color: SubjectColor;
  room?: string;
  minGradeNeeded: number;
  totalHours?: number;
  courseId?: string; // Associated Course ID
}

export interface Grade {
  id: string;
  subjectId: string;
  title: string;
  value: number;
  weight: number;
  date: string;
}

export interface Absence {
  id: string;
  subjectId: string;
  date: string;
  count: number;
}

export interface ClassSchedule {
  id: string;
  subjectId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room?: string;
}

export type TaskType = 'homework' | 'exam' | 'project' | 'presentation' | 'other';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface StudentTask {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  dueDate: string;
  type: TaskType;
  priority: TaskPriority;
  completed: boolean;
}

export interface WidgetOption {
  id: string;
  title: string;
  enabled: boolean;
  order: number;
}

export interface AppSettings {
  minPassingGrade: number;
  maxAbsencesPercent: number;
  language: 'pt-BR';
}

export interface SavedUser {
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'professor' | 'aluno';
  studentId?: string; // For linking custom student accounts
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  courseIds: string[]; // Assigned courses
  classIds: string[];  // Assigned classes
}

export interface TeacherPresence {
  teacherEmail: string;
  present: boolean;
}

export interface TeacherAttendance {
  id: string;
  date: string; // YYYY-MM-DD
  teacherPresences: TeacherPresence[];
}

export interface StudentGrade {
  id: string;
  studentId: string;
  courseId: string;
  classId: string;
  subjectName: string; // e.g., "Matemática", "Programação"
  title: string;       // e.g., "Prova 1", "Trabalho"
  value: number;       // score
  maxScore: number;    // e.g., 20 or 10
  date: string;        // YYYY-MM-DD
  teacherEmail?: string;
  teacherName?: string;
}

export interface TeacherReportStudentStat {
  studentId: string;
  studentName: string;
  presenceRate: number;
  absences: number;
  averageGrade: number;
  status: string; // "Aprovado" | "Recuperação" | "Reprovado" | "Sem dados"
}

export interface TeacherReport {
  id: string;
  teacherEmail: string;
  teacherName: string;
  classId: string;
  courseId: string;
  title: string;       // e.g., "Relatório Geral - 10ª Classe"
  dateSent: string;    // YYYY-MM-DD
  notes?: string;      // optional comments
  studentStats: TeacherReportStudentStat[];
  pdfName?: string;
  pdfUrl?: string;
}

export interface BackupData {
  students: Student[];
  courses: Course[];
  classes: ClassGroup[];
  attendances: Attendance[];
  tuitions: Tuition[];
  subjects: Subject[];
  grades: Grade[];
  absences: Absence[];
  schedules: ClassSchedule[];
  tasks: StudentTask[];
  widgets: WidgetOption[];
  settings: AppSettings;
  teacherAttendances?: TeacherAttendance[];
  teachers?: Teacher[];
  studentGrades?: StudentGrade[];
  teacherReports?: TeacherReport[];
}
