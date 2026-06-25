/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { 
  Award, 
  TrendingUp, 
  AlertTriangle, 
  Database, 
  Download, 
  Upload, 
  BookOpen, 
  X 
} from 'lucide-react';
import { Subject, Grade, Absence, StudentTask, AppSettings, BackupData } from '../types';
import { COLOR_MAP } from '../utils/storage';

interface StatPanelProps {
  subjects: Subject[];
  grades: Grade[];
  absences: Absence[];
  tasks: StudentTask[];
  settings: AppSettings;
  onRestoreBackup: (data: BackupData) => void;
  onResetToDefaults: () => void;
  onUpdateSettings: (settings: AppSettings) => void;
}

export default function StatPanel({
  subjects,
  grades,
  absences,
  tasks,
  settings,
  onRestoreBackup,
  onResetToDefaults,
  onUpdateSettings
}: StatPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // local settings forms state
  const [passingGradeInput, setPassingGradeInput] = useState(settings.minPassingGrade.toString());
  const [maxAbsencesInput, setMaxAbsencesInput] = useState(settings.maxAbsencesPercent.toString());

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // 1. Averages calculations
  const calculateAverage = (subId: string): number | null => {
    const subGrades = grades.filter(g => g.subjectId === subId);
    if (subGrades.length === 0) return null;
    let sum = 0;
    let totalWeight = 0;
    subGrades.forEach(g => {
      sum += g.value * g.weight;
      totalWeight += g.weight;
    });
    return totalWeight > 0 ? Number((sum / totalWeight).toFixed(2)) : null;
  };

  const getAbsenceCount = (subId: string): number => {
    return absences
      .filter(a => a.subjectId === subId)
      .reduce((acc, curr) => acc + curr.count, 0);
  };

  const subjectMetrics = subjects.map(s => {
    const avg = calculateAverage(s.id);
    const absencesCount = getAbsenceCount(s.id);
    const limit = s.totalHours ? Math.round(s.totalHours * (settings.maxAbsencesPercent / 100)) : 10;
    return {
      ...s,
      avg,
      absencesCount,
      limit,
      isPassing: avg === null || avg >= s.minGradeNeeded,
      isCloseAbsence: limit > 0 && absencesCount / limit > 0.8
    };
  });

  // Global counts
  const overallAverage = (() => {
    const avgs = subjectMetrics.map(m => m.avg).filter(a => a !== null) as number[];
    if (avgs.length === 0) return null;
    return Number((avgs.reduce((acc, c) => acc + c, 0) / avgs.length).toFixed(2));
  })();

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const taskPercent = totalTasks > 0 ? (completedTasks / totalTasks) : 0;

  // 2. Backup features
  const handleExportDataClick = () => {
    try {
      // Build backup structure
      const backup: BackupData = {
        students: [],
        courses: [],
        classes: [],
        attendances: [],
        tuitions: [],
        subjects,
        grades,
        absences,
        schedules: [], // will get updated in main App state
        tasks,
        widgets: [],
        settings
      };
      
      // Grab schedules and widgets from localStorage if needed, or send structural ones from memory
      const fullLocalSchedules = localStorage.getItem('edugestor_data_schedules');
      const fullLocalWidgets = localStorage.getItem('edugestor_data_widgets');
      
      if (fullLocalSchedules) backup.schedules = JSON.parse(fullLocalSchedules);
      if (fullLocalWidgets) backup.widgets = JSON.parse(fullLocalWidgets);

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(backup, null, 2))}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', 'edugestor_backup.json');
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showNotification('Backup "edugestor_backup.json" baixado com sucesso!');
    } catch (err) {
      console.error(err);
      showNotification('Erro ao exportar os dados do backup.');
    }
  };

  const handleImportDataClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Basic validation check
        if (parsed.subjects && parsed.grades && parsed.absences) {
          onRestoreBackup(parsed);
          showNotification('Backup restaurado! Todos os dados foram atualizados.');
        } else {
          showNotification('Formato de arquivo incompatível. Escolha um arquivo .json do EduGestor válido.');
        }
      } catch (err) {
        showNotification('Erro ao analisar os dados do arquivo JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset
  };

  const handleResetClick = () => {
    if (confirm('Tem certeza absoluta de que deseja resetar TODOS OS DADOS do EduGestor? Isso irá redefinir suas matérias, notas, faltas e restaurar as configurações demonstrativas padrão da plataforma.')) {
      onResetToDefaults();
      showNotification('Aplicativo redefinido para o estado original demonstrativo!');
    }
  };

  const handleUpdateSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minPassing = parseFloat(passingGradeInput);
    const maxAbsences = parseFloat(maxAbsencesInput);

    if (isNaN(minPassing) || minPassing < 1 || minPassing > 10) {
      showNotification('Média padrão deve ser um valor entre 1.0 e 10.0.');
      return;
    }

    if (isNaN(maxAbsences) || maxAbsences < 5 || maxAbsences > 100) {
      showNotification('O limite de faltas deve ser uma porcentagem de 5% a 100%.');
      return;
    }

    onUpdateSettings({
      minPassingGrade: minPassing,
      maxAbsencesPercent: maxAbsences,
      language: 'pt-BR'
    });
    showNotification('Diretrizes educacionais salvas com sucesso!');
  };

  // Circular gauge parameter calculations
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (taskPercent * circumference);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 py-3.5 px-5 glass-panel shadow-2xl rounded-2xl flex items-center gap-3 text-zinc-90 text-sm select-none animate-slide-in font-sans">
          <Database className="w-4 h-4 text-sky-500 shrink-0" />
          <span className="dark:text-white text-zinc-900">{notification}</span>
          <button onClick={() => setNotification(null)} className="ml-2 hover:text-zinc-350 text-zinc-500 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header text */}
      <div>
        <h2 className="text-xl md:text-2xl font-black font-sans text-zinc-900 dark:text-zinc-50 tracking-tight">Desempenho & Configurações</h2>
        <p className="text-zinc-400 text-xs md:text-sm">Analise as estatísticas completas das disciplinas e gerencie backups locais.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 columns - Stats Charts & metrics */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Chart Card */}
          <div className="glass-panel border border-slate-200/40 dark:border-white/5 rounded-3xl p-6 shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-5 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-500 animate-pulse" />
              Gráfico Comparativo de Médias Atuais
            </h3>

            {subjects.length === 0 ? (
              <div className="text-center py-10 text-zinc-450 text-xs font-medium">
                Nenhuma matéria cadastrada para gerar gráficos de rendimento.
              </div>
            ) : (
              <div className="space-y-6 font-sans">
                {/* SVG Beautiful custom bar chart */}
                <div className="w-full bg-slate-100/30 dark:bg-zinc-950/20 p-4 rounded-2xl border border-slate-200/40 dark:border-white/5">
                  <svg viewBox="0 0 500 240" className="w-full h-auto overflow-visible select-none">
                    
                    {/* Grid Lines for reference: 2, 4, 6, 8, 10 grades */}
                    {[2, 4, 6, 8, 10].map((val) => {
                      const yValue = 200 - (val * 18);
                      return (
                        <g key={val}>
                          <line 
                            x1="40" 
                            y1={yValue} 
                            x2="480" 
                            y2={yValue} 
                            className="stroke-slate-205 dark:stroke-zinc-800" 
                            strokeDasharray="4 4"
                          />
                          <text 
                            x="25" 
                            y={yValue + 3} 
                            className="fill-zinc-400 dark:fill-zinc-500 text-[10px] font-bold font-mono text-right"
                          >
                            {val.toFixed(1)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Minimum Passing Grade guidelines rule line */}
                    {(() => {
                      const passY = 200 - (settings.minPassingGrade * 18);
                      return (
                        <g>
                          <line 
                            x1="45" 
                            y1={passY} 
                            x2="480" 
                            y2={passY} 
                            className="stroke-indigo-500/80" 
                            strokeWidth="1.5"
                          />
                          <text 
                            x="485" 
                            y={passY + 3} 
                            className="fill-indigo-600 dark:fill-indigo-400 text-[9px] font-black"
                          >
                            Meta: {settings.minPassingGrade.toFixed(1)}
                          </text>
                        </g>
                      );
                    })()}

                    {/* Chart columns bars map */}
                    {subjectMetrics.map((sm, index) => {
                      const barWidth = 32;
                      const space = (420 / Math.max(1, subjects.length));
                      const xCoordinate = 50 + (index * space) + (space - barWidth) / 2;
                      
                      // Calculate height based on grade (cap at 10)
                      const barGrade = sm.avg !== null ? Math.min(sm.avg, 10) : 0;
                      const barHeight = barGrade * 18;
                      const yCoordinate = 200 - barHeight;

                      const colors = COLOR_MAP[sm.color] || COLOR_MAP.violet;

                      return (
                        <g key={sm.id}>
                          {/* Animated Pillar bar block */}
                          <rect 
                            x={xCoordinate}
                            y={yCoordinate}
                            width={barWidth}
                            height={Math.max(2, barHeight)}
                            rx="6"
                            className={`fill-${colors.accent}-500 dark:fill-${colors.accent}-600/80`}
                          />

                          {/* Float value text label */}
                          <text 
                            x={xCoordinate + barWidth / 2}
                            y={sm.avg !== null ? yCoordinate - 6 : 190}
                            className="text-[10px] uppercase font-black font-sans text-center fill-zinc-805 dark:fill-zinc-50"
                            textAnchor="middle"
                          >
                            {sm.avg !== null ? sm.avg.toFixed(1) : 'S/N'}
                          </text>

                          {/* Horizontal Subject label (truncated text) */}
                          <text 
                            x={xCoordinate + barWidth / 2}
                            y="222"
                            className="text-[9px] font-bold fill-zinc-400 dark:fill-zinc-400"
                            textAnchor="middle"
                          >
                            {sm.name.length > 7 ? `${sm.name.slice(0, 6)}.` : sm.name}
                          </text>
                        </g>
                      );
                    })}

                    {/* Base floor horizontal line */}
                    <line x1="40" y1="200" x2="480" y2="200" className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>
            )}
          </div>

          {/* Active warnings list - Fail, absences, overdue items */}
          <div className="glass-panel border border-slate-205/30 dark:border-white/5 rounded-3xl p-6 shadow-md space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce" />
              Linha de Atenção & Alertas Acadêmicos
            </h3>

            {subjectMetrics.filter(sm => !sm.isPassing || sm.isCloseAbsence).length === 0 ? (
              <div className="text-center py-6 bg-zinc-50 dark:bg-zinc-955/10 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                <span className="text-zinc-400 text-xs font-medium">Existem 0 alertas emitidos! Continue com o ótimo desempenho escolar. ✨</span>
              </div>
            ) : (
              <div className="space-y-3">
                {subjectMetrics.map((sm) => {
                  if (sm.isPassing && !sm.isCloseAbsence) return null;

                  return (
                    <div 
                      key={sm.id}
                      className="p-4 rounded-2xl glass-item border border-slate-200/40 dark:border-white/5 flex items-start gap-4"
                    >
                      <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h4 className="font-bold text-xs text-zinc-850 dark:text-zinc-150">
                          Atenção na disciplina: {sm.name}
                        </h4>
                        
                        <div className="text-xs text-zinc-450 space-y-1 dark:text-zinc-400">
                          {sm.avg !== null && sm.avg < sm.minGradeNeeded && (
                            <p>• <strong>Média abaixo da meta:</strong> sua nota {sm.avg} está abaixo do mínimo exigido de {sm.minGradeNeeded.toFixed(1)} configurado para aprovação.</p>
                          )}
                          {sm.isCloseAbsence && (
                            <p>• <strong>Risco de frequência:</strong> você acumulou {sm.absencesCount} faltas de um limite regulamentar estrito de {sm.limit} aulas permitidas.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right side static modules - settings, import/export backup */}
        <div className="space-y-6">
          
          {/* Performance Circle Gauge Component */}
          <div className="glass-panel border border-slate-205/30 dark:border-white/5 rounded-3xl p-6 shadow-md text-center flex flex-col items-center justify-between min-h-[220px]">
            <div className="text-center">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-0.5">Indicador de Compromisso</span>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Tarefas Resolvidas</h4>
            </div>

            <div className="relative w-24 h-24 my-4">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background Ring */}
                <circle 
                  cx="48" 
                  cy="48" 
                  r={radius} 
                  className="stroke-slate-200 dark:stroke-zinc-800"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Colored Progress meter ring */}
                <circle 
                  cx="48" 
                  cy="48" 
                  r={radius} 
                  className="stroke-indigo-650 dark:stroke-indigo-400 transition-all duration-300"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              {/* Internal index number */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center font-bold font-sans">
                <span className="text-xl text-zinc-900 dark:text-zinc-100">
                  {Math.round(taskPercent * 100)}%
                </span>
                <span className="text-[9px] text-zinc-400 uppercase">Feito</span>
              </div>
            </div>

            <p className="text-xs text-zinc-400">
              Você resolveu {completedTasks} de um total de {totalTasks} obrigações registradas.
            </p>
          </div>

          {/* Educational criteria guidelines edit form */}
          <div className="glass-panel border border-slate-205/30 dark:border-white/5 rounded-3xl p-6 shadow-md space-y-4">
            <div className="flex items-center gap-1.5 border-b border-slate-200/20 dark:border-white/5 pb-3">
              <BookOpen className="w-4.5 h-4.5 text-indigo-505 shrink-0" />
              <h3 className="font-bold text-xs text-zinc-850 dark:text-zinc-200 uppercase tracking-wider">Diretrizes Escolares</h3>
            </div>

            <form onSubmit={handleUpdateSettingsSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 block uppercase">Média Geral Padrão (Meta)</label>
                <input 
                  type="number" 
                  step="0.1"
                  min="1"
                  max="10"
                  value={passingGradeInput}
                  onChange={(e) => setPassingGradeInput(e.target.value)}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-800 rounded-xl text-zinc-850 dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 block uppercase">Limite de Faltas Escolar (%)</label>
                <input 
                  type="number" 
                  min="5"
                  max="100"
                  value={maxAbsencesInput}
                  onChange={(e) => setMaxAbsencesInput(e.target.value)}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-800 rounded-xl text-zinc-850 dark:text-white"
                  required
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-bold transition-all text-xs cursor-pointer"
              >
                Salvar Diretrizes
              </button>
            </form>
          </div>

          {/* Cloud SQL Backup & Restore module */}
          <div className="glass-panel border border-slate-255/15 dark:border-white/5 rounded-3xl p-6 shadow-md space-y-3.5">
            <div className="flex items-center gap-1.5 border-b border-slate-200/20 dark:border-white/5 pb-3">
              <Database className="w-4.5 h-4.5 text-indigo-505 shrink-0" />
              <h3 className="font-bold text-xs text-zinc-855 dark:text-zinc-200 uppercase tracking-wider">Segurança & Importar Dados</h3>
            </div>

            <p className="text-[11px] text-zinc-400 leading-normal">
              Seus dados estão em sandbox local. Faça exportação do backup em JSON para manter uma cópia física das suas notas ou importar dados em outro navegador.
            </p>

            <div className="space-y-2 text-xs">
              <button 
                onClick={handleExportDataClick}
                className="w-full py-2 px-3 border border-slate-200/40 dark:border-white/5 rounded-xl hover:bg-white/10 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-200 font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Exportar Backup JSON
              </button>

              <button 
                onClick={handleImportDataClick}
                className="w-full py-2 px-3 border border-slate-200/40 dark:border-white/5 rounded-xl hover:bg-white/10 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-200 font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Restaurar Backup JSON
              </button>

              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden" 
              />

              <button 
                onClick={handleResetClick}
                className="w-full py-1.5 text-[10px] text-rose-500 hover:text-rose-600 transition-colors font-medium text-center cursor-pointer"
              >
                Zerar Todos os Registros do App
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
