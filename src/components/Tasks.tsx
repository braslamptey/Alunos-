/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  BookOpen, 
  FileText, 
  Layers, 
  Tv, 
  Info,
  X 
} from 'lucide-react';
import { Subject, StudentTask, TaskType, TaskPriority } from '../types';
import { COLOR_MAP, TASK_TYPE_MAP, TASK_PRIORITY_MAP } from '../utils/storage';

interface TasksProps {
  subjects: Subject[];
  tasks: StudentTask[];
  onAddTask: (task: Omit<StudentTask, 'id'>) => void;
  onDeleteTask: (id: string) => void;
  onToggleTaskComplete: (id: string) => void;
  onClearCompletedTasks: () => void;
}

export default function Tasks({
  subjects,
  tasks,
  onAddTask,
  onDeleteTask,
  onToggleTaskComplete,
  onClearCompletedTasks
}: TasksProps) {
  const [filterSubjectId, setFilterSubjectId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('pending');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority'>('dueDate');

  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskSubjectId, setNewTaskSubjectId] = useState<string>('all');
  const [newTaskType, setNewTaskType] = useState<TaskType>('homework');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('medium');
  const [newTaskDueDate, setNewTaskDueDate] = useState(new Date().toISOString().split('T')[0]);

  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    onAddTask({
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || undefined,
      subjectId: newTaskSubjectId === 'all' ? 'all' : newTaskSubjectId,
      type: newTaskType,
      priority: newTaskPriority,
      dueDate: newTaskDueDate,
      completed: false
    });

    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskSubjectId('all');
    setNewTaskType('homework');
    setNewTaskPriority('medium');
    setNewTaskDueDate(new Date().toISOString().split('T')[0]);
    setIsAddingTask(false);
    showNotification('Tarefa criada com sucesso!');
  };

  const getFilteredTasks = () => {
    let list = [...tasks];

    // Status filtering
    if (filterStatus === 'pending') {
      list = list.filter(t => !t.completed);
    } else if (filterStatus === 'completed') {
      list = list.filter(t => t.completed);
    }

    // Subject filtering
    if (filterSubjectId !== 'all') {
      list = list.filter(t => t.subjectId === filterSubjectId);
    }

    // Sorting logic
    if (sortBy === 'dueDate') {
      list.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    } else if (sortBy === 'priority') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      list.sort((a, b) => {
        const diff = (priorityWeights[b.priority] || 2) - (priorityWeights[a.priority] || 2);
        if (diff !== 0) return diff;
        return a.dueDate.localeCompare(b.dueDate);
      });
    }

    return list;
  };

  const filteredTasks = getFilteredTasks();

  const handleClearCompleted = () => {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      showNotification('Nenhuma tarefa concluída para limpar!');
      return;
    }
    if (confirm(`Excluir permanentemente todas as ${completedCount} tarefas concluídas?`)) {
      onClearCompletedTasks();
      showNotification('Tarefas concluídas deletadas com sucesso!');
    }
  };

  const renderTaskTypeIcon = (type: TaskType) => {
    switch (type) {
      case 'homework': return <BookOpen className="w-4 h-4 text-violet-500" />;
      case 'exam': return <FileText className="w-4 h-4 text-rose-500" />;
      case 'project': return <Layers className="w-4 h-4 text-emerald-500" />;
      case 'presentation': return <Tv className="w-4 h-4 text-sky-500" />;
      default: return <Calendar className="w-4 h-4 text-zinc-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Dynamic toast alerts */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 py-3.5 px-5 glass-panel shadow-2xl rounded-2xl flex items-center gap-3 text-zinc-90 text-sm select-none animate-slide-in font-sans">
          <Info className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="dark:text-white text-zinc-900">{notification}</span>
          <button onClick={() => setNotification(null)} className="ml-2 hover:text-zinc-350 text-zinc-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header section with controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black font-sans text-zinc-900 dark:text-zinc-50 tracking-tight">Tarefas, Provas & Trabalhos</h2>
          <p className="text-zinc-400 text-xs md:text-sm">Agende datas de entrega, provas, projetos e classifique por prioridade.</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          {tasks.filter(t => t.completed).length > 0 && (
            <button
              onClick={handleClearCompleted}
              className="px-4 py-2.5 rounded-2xl border border-slate-205/30 dark:border-white/5 hover:bg-white/10 dark:hover:bg-white/5 text-zinc-650 dark:text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Limpar Concluídas
            </button>
          )}

          <button
            onClick={() => setIsAddingTask(true)}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nova Tarefa
          </button>
        </div>
      </div>

      {/* FILTERS & SORTERS BAR */}
      <div className="glass-panel border border-slate-200/40 dark:border-white/5 rounded-3xl p-5 shadow-md flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between text-xs text-zinc-650 dark:text-zinc-400">
        
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          {/* Status selector */}
          <div className="space-y-1 sm:w-44">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Status</span>
            <div className="flex bg-slate-200/50 dark:bg-zinc-850 p-0.5 rounded-xl">
              <button 
                onClick={() => setFilterStatus('pending')}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer ${filterStatus === 'pending' ? 'bg-white dark:bg-zinc-900 shadow-sm text-indigo-650 dark:text-indigo-400' : 'text-zinc-500 hover:text-zinc-800'}`}
              >
                Ativas
              </button>
              <button 
                onClick={() => setFilterStatus('completed')}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer ${filterStatus === 'completed' ? 'bg-white dark:bg-zinc-900 shadow-sm text-indigo-650 dark:text-indigo-400' : 'text-zinc-500 hover:text-zinc-800'}`}
              >
                Resolvidas
              </button>
              <button 
                onClick={() => setFilterStatus('all')}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer ${filterStatus === 'all' ? 'bg-white dark:bg-zinc-900 shadow-sm text-indigo-650 dark:text-indigo-400' : 'text-zinc-500 hover:text-zinc-800'}`}
              >
                Todas
              </button>
            </div>
          </div>

          {/* Subject Filter dropdown */}
          <div className="space-y-1 flex-1 sm:max-w-[200px]">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Filtrar por Matéria</label>
            <select
              value={filterSubjectId}
              onChange={(e) => setFilterSubjectId(e.target.value)}
              className="w-full p-2.5 bg-white/40 dark:bg-zinc-800 border border-slate-200/40 dark:border-zinc-700 rounded-xl font-medium outline-none text-zinc-850 dark:text-white"
            >
              <option value="all">Todas as Disciplinas</option>
              <option value="all-general">Geral (Sem matéria)</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Sorters Selection */}
        <div className="space-y-1 sm:w-44 self-start md:self-center">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">Ordenar por</span>
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="w-full p-2.5 bg-white/40 dark:bg-zinc-805 border border-slate-200/40 dark:border-zinc-700 rounded-xl font-medium outline-none text-zinc-855 dark:text-white"
          >
            <option value="dueDate">Data de Prazo</option>
            <option value="priority">Prioridade</option>
          </select>
        </div>
      </div>

      {/* TASKS LIST BOARD */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-16 px-6 glass-panel rounded-3xl border border-dashed border-slate-200/40 dark:border-white/5 shadow-md">
          <CheckCircle2 className="w-12 h-12 text-zinc-400 mx-auto mb-4" />
          <h3 className="font-extrabold text-zinc-850 dark:text-zinc-300">Nenhuma tarefa encontrada!</h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">Parabéns! Suas obrigações estão em dia de acordo com os filtros selecionados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((task) => {
            const sub = subjects.find(s => s.id === task.subjectId);
            const subColors = sub ? COLOR_MAP[sub.color] : null;
            const priorityInfo = TASK_PRIORITY_MAP[task.priority] || { label: 'Baixa', colorClass: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-350' };

            // Calculate alert triggers
            const today = new Date();
            today.setHours(0,0,0,0);
            const due = new Date(task.dueDate + 'T12:00:00');
            due.setHours(0,0,0,0);
            const diffTime = due.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let alertStyle = '';
            let statusText = '';
            if (task.completed) {
              statusText = 'Concluída';
            } else if (diffDays === 0) {
              statusText = 'Entrega HOJE! 🚨';
              alertStyle = 'bg-rose-50/70 border-rose-350 dark:bg-rose-950/10 dark:border-rose-900';
            } else if (diffDays === 1) {
              statusText = 'Entrega amanhã ⚠️';
              alertStyle = 'bg-amber-50/40 border-amber-300 dark:bg-amber-955/10 dark:border-amber-900/40';
            } else if (diffDays < 0) {
              statusText = `ATRASADA há ${Math.abs(diffDays)} dias ❌`;
              alertStyle = 'bg-red-50/70 border-red-350 dark:bg-red-955/10 dark:border-red-900';
            } else {
              statusText = `Prazo: ${diffDays} dias`;
            }

            return (
              <div 
                key={task.id}
                className={`p-5 rounded-3xl glass-panel border border-slate-205/40 dark:border-white/5 shadow-md flex flex-col justify-between gap-4 group transition-all hover:border-zinc-300 dark:hover:border-zinc-700 ${alertStyle} ${task.completed ? 'opacity-65' : ''} hover:translate-y-[-1px]`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 w-full">
                    {/* Tick box */}
                    <button 
                      onClick={() => onToggleTaskComplete(task.id)}
                      className="mt-1 shrink-0 text-zinc-400 hover:text-indigo-650 transition-colors cursor-pointer"
                      title={task.completed ? 'Reabrir tarefa' : 'Marcar concluída'}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5.5 h-5.5 text-indigo-650 dark:text-indigo-400" />
                      ) : (
                        <Circle className="w-5.5 h-5.5 text-zinc-300 dark:text-zinc-600 hover:text-zinc-500" />
                      )}
                    </button>

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="p-1 rounded bg-white/30 dark:bg-zinc-800 shrink-0">
                          {renderTaskTypeIcon(task.type)}
                        </span>
                        {sub ? (
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${subColors?.lightBg} ${subColors?.text}`}>
                            {sub.name}
                          </span>
                        ) : (
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100/50 text-slate-650 dark:bg-zinc-800 dark:text-zinc-300">
                            Geral
                          </span>
                        )}
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${priorityInfo.colorClass}`}>
                          {priorityInfo.label}
                        </span>
                      </div>

                      <h4 className={`font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-snug truncate ${task.completed ? 'line-through text-zinc-400 dark:text-zinc-500' : ''}`}>
                        {task.title}
                      </h4>

                      {task.description && (
                        <p className={`text-xs text-zinc-450 dark:text-zinc-400 line-clamp-2 ${task.completed ? 'line-through' : ''}`}>
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Task footer metrics */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-150/15 dark:border-white/5 text-[11px] text-zinc-450 mt-1 pl-9">
                  <div className="flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{task.dueDate.split('-').reverse().join('/')}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`font-semibold ${task.completed ? 'text-zinc-400' : 'text-zinc-650 dark:text-zinc-300'}`}>
                      {statusText}
                    </span>
                    <button 
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 text-zinc-450 hover:text-red-600 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer"
                      title="Excluir tarefa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* CREATE TASK DIALOG MODAL LAYOUT */}
      {isAddingTask && (
        <div className="fixed inset-0 z-50 bg-black/40 dark:bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-panel bg-white/70 dark:bg-slate-900/70 border border-slate-200/40 dark:border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-scale-up backdrop-blur-3xl">
            <button 
              onClick={() => setIsAddingTask(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-zinc-450 hover:bg-white/20 dark:hover:bg-white/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black font-sans text-zinc-900 dark:text-zinc-55 tracking-tight flex items-center gap-2 mb-1">
              <Calendar className="w-5 h-5 text-indigo-500" />
              Lançar Nova Atividade
            </h3>
            <p className="text-zinc-400 text-xs mb-5">Adicione avaliações, projetos extracurriculares ou deveres de casa à sua agenda.</p>

            <form onSubmit={handleCreateTaskSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-450 block">Título / Nome</label>
                <input 
                  type="text" 
                  placeholder="Ex: Trabalho de Física II, Estudar P1 Química" 
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-805 rounded-xl text-zinc-850 dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-450 block">Descrição / Notas de Estudo</label>
                <textarea 
                  placeholder="Ex: Resolver lista de exercícios de isomeria cis-trans no capítulo 4." 
                  rows={2}
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-805 rounded-xl text-zinc-850 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-450 block">Vincular Matéria</label>
                  <select 
                    value={newTaskSubjectId}
                    onChange={(e) => setNewTaskSubjectId(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-800 rounded-xl text-zinc-855 dark:text-zinc-200"
                  >
                    <option value="all">Geral (Livre)</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-450 block">Data Limite de Entrega</label>
                  <input 
                    type="date" 
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-805 rounded-xl font-mono text-center text-zinc-850 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-450 block">Tipo do Evento</label>
                  <select 
                    value={newTaskType}
                    onChange={(e: any) => setNewTaskType(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-800 rounded-xl text-zinc-850 dark:text-zinc-200"
                  >
                    <option value="homework">Dever de casa (Tarefa)</option>
                    <option value="exam">Prova / Teste de Classe</option>
                    <option value="project">Trabalho Escrito / Projeto</option>
                    <option value="presentation">Seminário / Apresentação</option>
                    <option value="other">Outras obrigações</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-450 block">Nível de Prioridade</label>
                  <select 
                    value={newTaskPriority}
                    onChange={(e: any) => setNewTaskPriority(e.target.value)}
                    className="w-full p-2.5 bg-white/40 dark:bg-zinc-950/45 border border-slate-200/40 dark:border-zinc-800 rounded-xl text-zinc-850 dark:text-zinc-200"
                  >
                    <option value="low">Baixa</option>
                    <option value="medium">Média (Normal)</option>
                    <option value="high">Alta / Urgente</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="flex-1 py-3 border border-slate-200 dark:border-zinc-800 rounded-2xl font-bold bg-white/30 dark:bg-transparent text-zinc-500 dark:text-zinc-400 hover:bg-slate-100/50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-2xl bg-indigo-650 hover:bg-indigo-700 font-bold text-white shadow hover:shadow-lg transition-all cursor-pointer"
                >
                  Salvar Atividade
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
