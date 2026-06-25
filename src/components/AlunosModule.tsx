/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  UserPlus, 
  Search, 
  Trash2, 
  FileText, 
  Users, 
  MapPin, 
  Phone, 
  Mail, 
  Layers, 
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  UserCheck
} from 'lucide-react';
import { Student, Course, ClassGroup } from '../types';

interface AlunosModuleProps {
  students: Student[];
  courses: Course[];
  classes: ClassGroup[];
  onAddStudent: (student: Omit<Student, 'id'>) => void;
  onDeleteStudent: (id: string) => void;
}

export default function AlunosModule({ 
  students, 
  courses, 
  classes, 
  onAddStudent, 
  onDeleteStudent 
}: AlunosModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'cadastrar' | 'pesquisar' | 'relatorio'>('pesquisar');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('');
  
  // Registration Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [document, setDocument] = useState('');
  const [address, setAddress] = useState('');
  const [legalGuardians, setLegalGuardians] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');

  const [notification, setNotification] = useState<string | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

  // Filter classes according to selected course
  const filteredClasses = classes.filter(c => c.courseId === selectedCourseId);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showNotice('Por favor, informe o nome do aluno.');
      return;
    }
    onAddStudent({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || 'Sem fone',
      document: document.trim() || 'N/A',
      address: address.trim() || 'N/A',
      legalGuardians: legalGuardians.trim() || 'Sem responsável cadastrado',
      courseId: selectedCourseId,
      classId: selectedClassId,
    });

    // Reset Form
    setName('');
    setEmail('');
    setPhone('');
    setDocument('');
    setAddress('');
    setLegalGuardians('');
    setSelectedCourseId('');
    setSelectedClassId('');
    
    showNotice('Aluno cadastrado com sucesso!');
    setActiveSubTab('pesquisar');
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const getCourseName = (id: string) => {
    const matched = courses.find(c => c.id === id);
    return matched ? matched.name : 'Curso não selecionado';
  };

  const getClassName = (id: string) => {
    const matched = classes.find(c => c.id === id);
    if (!matched) return 'Turma não selecionada';
    return matched.grade ? `${matched.name} (${matched.grade})` : matched.name;
  };

  const matchedStudents = students.filter(student => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = (
      student.name.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.document.toLowerCase().includes(query)
    );
    if (!selectedGradeFilter) return matchesSearch;
    const studentClass = classes.find(cl => cl.id === student.classId);
    return matchesSearch && studentClass?.grade === selectedGradeFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl -mr-10 -mt-10" />
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tight">Módulo de Alunos</h2>
            <p className="text-xs text-blue-100 font-medium">Cadastre, localize e emita relatórios sobre a vida acadêmica dos discentes</p>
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
          onClick={() => { setActiveSubTab('pesquisar'); setViewingStudent(null); }}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'pesquisar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Pesquisar Alunos ({students.length})
        </button>
        <button
          onClick={() => { setActiveSubTab('cadastrar'); setViewingStudent(null); }}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'cadastrar' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Cadastrar Novo Aluno
        </button>
        <button
          onClick={() => { setActiveSubTab('relatorio'); setViewingStudent(null); }}
          className={`pb-2.5 px-4 font-bold text-xs tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'relatorio' 
              ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Relatório Geral
        </button>
      </div>

      {/* Tab: Form Cadastro */}
      {activeSubTab === 'cadastrar' && (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* DADOS DO ALUNO */}
            <div className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/5 pb-2">
                <UserCheck className="w-4 h-4" />
                Dados do Aluno
              </h3>
              
              {/* Nome */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Nome do Aluno *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome completo do estudante"
                  className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                />
              </div>

              {/* Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">E-mail para Recibos</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aluno@escola.com"
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Telefone de Contato</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="ex: (92) 98533-3196"
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Course and Class Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Selecione o Curso</label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => { setSelectedCourseId(e.target.value); setSelectedClassId(''); }}
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none"
                  >
                    <option value="">-- Selecione um Curso --</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-zinc-100">{c.name} ({c.code})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Selecione a Turma</label>
                  <select
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    disabled={!selectedCourseId}
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 outline-none disabled:opacity-50"
                  >
                    <option value="">-- Selecione uma Turma --</option>
                    {filteredClasses.map(cl => (
                      <option key={cl.id} value={cl.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-zinc-100">{cl.name}</option>
                    ))}
                  </select>
                </div>
              </div>

            </div>

            {/* DOCUMENTOS, ENDEREÇOS E RESPONSÁVEIS */}
            <div className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4">
              <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 dark:border-white/5 pb-2">
                <FileText className="w-4 h-4" />
                Matrícula, Endereço & Responsáveis
              </h3>

              {/* Document/ID */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Documento (BI / RG / CPF / Nº Inscrição)</label>
                <input
                  type="text"
                  value={document}
                  onChange={(e) => setDocument(e.target.value)}
                  placeholder="Nº de Identificação civil ou Fiscal"
                  className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                />
              </div>

              {/* Endereço */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Endereço Residencial</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rua, Bairro, Cidade e País"
                  className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                />
              </div>

              {/* Responsáveis Legais */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Responsáveis Legais (Mãe, Pai ou Tutor)</label>
                <input
                  type="text"
                  value={legalGuardians}
                  onChange={(e) => setLegalGuardians(e.target.value)}
                  placeholder="Nome completo do Encarregado de Educação"
                  className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
                />
              </div>

            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-[#2196f3] text-white font-black text-xs tracking-wider uppercase rounded-xl hover:bg-blue-600 transition-colors shadow-md flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              CONCLUIR CADASTRO DO ALUNO
            </button>
          </div>
        </form>
      )}

      {/* Tab: Pesquisa / List */}
      {activeSubTab === 'pesquisar' && !viewingStudent && (
        <div className="space-y-4">
          
          {/* Filter Bar */}
          <div className="flex bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200/40 dark:border-white/5 items-center gap-3">
            <Search className="w-5 h-5 text-slate-450 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por nome, matricula, email ou documentos..."
              className="bg-transparent w-full text-xs outline-none text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Filtros rápidos por Classe (Focado Ensino Médio) */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900/30 rounded-xl">
            <button
              onClick={() => setSelectedGradeFilter('')}
              className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                selectedGradeFilter === ''
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
              }`}
            >
              Qualquer Classe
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

          {matchedStudents.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900/30 rounded-2xl border border-slate-200/50 dark:border-white/5">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-xs text-slate-450 font-bold">Nenhum aluno encontrado ou cadastrado com esta classe/filtro.</p>
              <button 
                onClick={() => { setSelectedGradeFilter(''); setSearchQuery(''); }} 
                className="mt-3 text-xs text-blue-500 font-bold underline cursor-pointer"
              >
                Limpar filtros de classe
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matchedStudents.map((stud) => (
                <div 
                  key={stud.id}
                  className="bg-white dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {/* Circle initial letter avatar */}
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400 text-sm">
                          {(stud.name || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{stud.name}</h4>
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 rounded text-slate-500">
                            Matrícula: {stud.id.split('-')[1] || stud.id}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => onDeleteStudent(stud.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                        title="Deletar aluno"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-slate-600 dark:text-slate-400 font-semibold">
                      <div className="flex items-center gap-1.5 truncate">
                        <Phone className="w-3.5 h-3.5 text-blue-550 shrink-0" />
                        <span className="truncate">{stud.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-blue-550 shrink-0" />
                        <span className="truncate">{stud.email || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate">
                        <Layers className="w-3.5 h-3.5 text-blue-550 shrink-0" />
                        <span className="truncate">{getCourseName(stud.courseId)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate">
                        <BookOpen className="w-3.5 h-3.5 text-blue-550 shrink-0" />
                        <span className="truncate">{getClassName(stud.classId)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex justify-end gap-2">
                    <button
                      onClick={() => setViewingStudent(stud)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-[11px] font-bold text-blue-500 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Ficha Individual
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Relatório Geral de Alunos */}
      {activeSubTab === 'relatorio' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5 rounded-2xl p-6 shadow-sm space-y-6 animate-fade-in">
          {/* Header block with statistics indicator */}
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-white/5 pb-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-2xl text-blue-600 dark:text-blue-400 select-none">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Relatório Geral sobre o Corpo Docente / Estudantil</h3>
              <p className="text-[11px] text-slate-450 font-medium">Contagem de matrículas ativas, segmentação acadêmica e consolidação por curso e turno</p>
            </div>
          </div>

          {/* Quick core metrics badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/40 rounded-2xl space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Total de Alunos</span>
              <div className="text-3xl font-black text-blue-600 dark:text-blue-405 font-mono">{students.length}</div>
              <p className="text-[10px] text-slate-400 font-semibold">Alunos matriculados no Alunos App</p>
            </div>
            
            <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/40 rounded-2xl space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Cursos Oferecidos</span>
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-405 font-mono">{courses.length}</div>
              <p className="text-[10px] text-slate-400 font-semibold">Frentes letivas em vigor</p>
            </div>

            <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/40 rounded-2xl space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Turmas Formadas</span>
              <div className="text-3xl font-black text-emerald-600 dark:text-emerald-405 font-mono">{classes.length}</div>
              <p className="text-[10px] text-slate-400 font-semibold">Salas de diário de classe ativos</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Split by Course */}
            <div className="p-5 border border-slate-100 dark:border-white/5 bg-slate-50/20 dark:bg-slate-950/10 rounded-2xl space-y-3.5">
              <h4 className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5 dark:border-white/5">
                <BookOpen className="w-4 h-4 text-blue-500" />
                Matrículas por Curso
              </h4>

              {courses.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">Nenhum curso registrado no sistema.</p>
              ) : (
                <div className="space-y-3">
                  {courses.map(course => {
                    const studentCount = students.filter(s => s.courseId === course.id).length;
                    const percent = students.length > 0 ? (studentCount / students.length) * 100 : 0;

                    return (
                      <div key={course.id} className="space-y-1 font-semibold text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-700 dark:text-slate-355 truncate">{course.name} ({course.code})</span>
                          <span className="font-mono text-slate-550 text-[11px] font-bold">{studentCount} {studentCount === 1 ? 'aluno' : 'alunos'} ({percent.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-slate-200/50 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div className="bg-blue-500 h-full rounded-full transition-all" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Split by Class/Turma */}
            <div className="p-5 border border-slate-100 dark:border-white/5 bg-slate-50/20 dark:bg-slate-950/10 rounded-2xl space-y-3.5">
              <h4 className="text-xs font-black text-slate-700 dark:text-slate-355 uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5 dark:border-white/5">
                <Layers className="w-4 h-4 text-blue-500" />
                Matrículas por Turma
              </h4>

              {classes.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">Nenhuma turma registrada no sistema.</p>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {classes.map(cl => {
                    const studentCount = students.filter(s => s.classId === cl.id).length;
                    
                    return (
                      <div key={cl.id} className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-white/5 flex justify-between items-center text-xs font-semibold">
                        <div>
                          <p className="text-slate-850 dark:text-slate-200">{cl.name}</p>
                          <span className="text-[10px] text-slate-450 font-bold uppercase">{getCourseName(cl.courseId)}</span>
                        </div>
                        <span className="font-mono text-xs text-indigo-650 dark:text-indigo-400 font-extrabold">{studentCount} {studentCount === 1 ? 'aluno' : 'alunos'}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* Demographic contacts coverage analysis */}
          <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between gap-4 text-xs font-semibold">
            <div>
              <p className="text-slate-750 dark:text-slate-300">Análise de qualidade dos dados cadastrais:</p>
              <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Percentual de discentes com contatos e responsáveis totalmente cadastrados</p>
            </div>
            <div className="flex gap-4 font-mono font-bold">
              <div className="text-center p-2 border rounded-xl bg-white dark:bg-slate-900 shrink-0 min-w-24 border-slate-200">
                <div className="text-blue-500 text-sm">
                  {students.filter(s => s.email && s.email.includes('@')).length} / {students.length}
                </div>
                <span className="text-[9px] text-slate-400">Com E-mail</span>
              </div>
              <div className="text-center p-2 border rounded-xl bg-white dark:bg-slate-900 shrink-0 min-w-24 border-slate-200">
                <div className="text-emerald-500 text-sm">
                  {students.filter(s => s.phone && s.phone !== 'Sem fone').length} / {students.length}
                </div>
                <span className="text-[9px] text-slate-400">Com Telefone</span>
              </div>
              <div className="text-center p-2 border rounded-xl bg-white dark:bg-slate-900 shrink-0 min-w-24 border-slate-200">
                <div className="text-purple-500 text-sm">
                  {students.filter(s => s.legalGuardians && s.legalGuardians !== 'Sem responsável cadastrado').length} / {students.length}
                </div>
                <span className="text-[9px] text-slate-400">Com Responsável</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Ficha Individual Overview Overlay */}
      {viewingStudent && (
        <div className="bg-white dark:bg-slate-900 border border-slate-350 dark:border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 shadow-xl relative animate-fade-in">
          <button 
            onClick={() => setViewingStudent(null)}
            className="absolute top-4 right-4 text-xs font-bold text-slate-450 hover:text-slate-800 border px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-850 cursor-pointer"
          >
            Fechar Ficha ✕
          </button>

          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-dashed border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold">
                {(viewingStudent.name || 'A').charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-blue-600 dark:text-blue-500">{viewingStudent.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wide">RA: {viewingStudent.id.toUpperCase()}</p>
              </div>
            </div>
            
            <div className="bg-slate-50 dark:bg-slate-850 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-500 text-right">
              <div>Matrícula Ativa: {viewingStudent.id.split('-')[1] || 'S/N'}</div>
              <div className="text-blue-500 mt-1">Escola Oficial AlunosApp</div>
            </div>
          </div>

          {/* Grid Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700 dark:text-slate-300">
            <div className="space-y-3.5 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-xl border">
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider text-blue-500 border-b pb-1">Acadêmico & Cadastro</h4>
              <p><strong>Curso Associado:</strong> {getCourseName(viewingStudent.courseId)}</p>
              <p><strong>Turma Vigente:</strong> {getClassName(viewingStudent.classId)}</p>
              <p><strong>Documento / RG:</strong> {viewingStudent.document}</p>
            </div>

            <div className="space-y-3.5 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-xl border">
              <h4 className="font-extrabold text-[11px] uppercase tracking-wider text-blue-500 border-b pb-1">Contatos, Endereço & Tutores</h4>
              <p><strong>E-mail:</strong> {viewingStudent.email || 'N/A'}</p>
              <p><strong>Telefone:</strong> {viewingStudent.phone || 'N/A'}</p>
              <p className="flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span><strong>Residência:</strong> {viewingStudent.address}</span>
              </p>
              <p><strong>Encarregado de Educação:</strong> {viewingStudent.legalGuardians}</p>
            </div>
          </div>

          {/* Printable visual footer */}
          <div className="flex justify-between items-center text-[10px] text-slate-400 pt-6 border-t font-semibold">
            <span>EduGestor Build 1.0.48</span>
            <span>Documento Oficial Certificado</span>
          </div>
        </div>
      )}

    </div>
  );
}
