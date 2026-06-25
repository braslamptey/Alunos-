/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  SlidersHorizontal, 
  Trash2, 
  Sparkles, 
  Globe, 
  BookOpen,
  CheckCircle2,
  AlertTriangle 
} from 'lucide-react';
import { AppSettings } from '../types';

interface ConfiguracoesModuleProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onResetToDefaults: () => void;
  onPopulateDummyData: () => void;
}

export default function ConfiguracoesModule({
  settings,
  onUpdateSettings,
  onResetToDefaults,
  onPopulateDummyData
}: ConfiguracoesModuleProps) {
  const [minPassingGrade, setMinPassingGrade] = useState(settings.minPassingGrade.toString());
  const [notification, setNotification] = useState<string | null>(null);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(minPassingGrade);
    if (isNaN(parsed) || parsed < 0 || parsed > 20) {
      showNotice('A média para aprovação deve ser um número válido.');
      return;
    }
    onUpdateSettings({
      ...settings,
      minPassingGrade: parsed
    });
    showNotice('Configurações salvas!');
  };

  const handleSeed = () => {
    onPopulateDummyData();
    showNotice('Dados demonstrativos da escola carregados com sucesso!');
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">

      {/* Title banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md">
        <div className="flex items-center gap-3">
          <SlidersHorizontal className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tight">Painel de Configurações</h2>
            <p className="text-xs text-blue-100 font-medium font-sans">Ajuste regras de aprovação escolar, apague dados locais do terminal ou popule tabelas letivas</p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl border border-emerald-200 dark:border-emerald-900/40 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{notification}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Core settings */}
        <form onSubmit={handleUpdate} className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4">
          <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
            <Globe className="w-4 h-4" />
            Parâmetros de Nota & Idioma
          </h3>

          {/* Passing grade */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Média de Aprovação Padrão da Escola</label>
            <input
              type="number"
              step="0.1"
              required
              value={minPassingGrade}
              onChange={(e) => setMinPassingGrade(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-blue-500"
            />
          </div>

          {/* Languages selection view */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Idioma do Terminal</label>
            <select
              disabled
              className="w-full bg-slate-100 dark:bg-slate-850 border border-slate-250 dark:border-white/5 rounded-xl px-3 py-2.5 text-xs text-slate-500 outline-none"
            >
              <option value="pt-BR">Português (Brasil/Angola) - Padrão</option>
            </select>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#2196f3] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer hover:bg-blue-600 transition-colors"
            >
              SALVAR PARÂMETROS
            </button>
          </div>
        </form>

        {/* Database administration (HARD RESET & SEEDING) */}
        <div className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-5">
          <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
            <BookOpen className="w-4 h-4" />
            Manutenção do Banco de Dados
          </h3>

          <div className="space-y-4">
            {/* Seed Demo Action */}
            <div className="p-4 bg-blue-50/45 dark:bg-blue-950/15 border border-dashed rounded-xl flex items-start gap-3 flex-col justify-between sm:flex-row">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Carregar Amostras Escolares</h4>
                <p className="text-[10px] text-slate-450 leading-relaxed">Cria instantaneamente Cursos fictícios, Turmas acadêmicas e Alunos virtuais para verificar os relatórios em menos de um segundo.</p>
              </div>
              <button
                onClick={handleSeed}
                className="px-3.5 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-[10px] uppercase rounded-lg shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                Popular Amostras
              </button>
            </div>

            {/* Clear database action */}
            <div className="p-4 bg-rose-50/45 dark:bg-rose-950/15 border border-dashed border-rose-250 rounded-xl flex items-start gap-4 flex-col justify-between sm:flex-row">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-rose-600 dark:text-rose-450">Hard Reset ("Deixar tudo zerado")</h4>
                <p className="text-[10px] text-slate-455 dark:text-slate-400 leading-relaxed">Apaga e extermina permanentemente todas as suas persistências escolares criadas para este usuário no banco local d'AlunosApp.</p>
              </div>
              {showConfirmReset ? (
                <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-2 border border-slate-205 dark:border-white/10 rounded-xl max-w-full">
                  <span className="text-[9px] font-black text-rose-600 dark:text-rose-455 uppercase whitespace-nowrap">Tem certeza?</span>
                  <button
                    onClick={() => {
                      onResetToDefaults();
                      setShowConfirmReset(false);
                      showNotice('Sessão redefinida! Tudo limpo ("tudo zerado").');
                    }}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10px] uppercase rounded-lg shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    Sim, Zerar!
                  </button>
                  <button
                    onClick={() => setShowConfirmReset(false)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-extrabold text-[10px] uppercase rounded-lg shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowConfirmReset(true)}
                  className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[10.5px] uppercase rounded-lg shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  Zerar Tudo Letivo
                </button>
              )}
            </div>
          </div>
          
        </div>

      </div>

    </div>
  );
}
