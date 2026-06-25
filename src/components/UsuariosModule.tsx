/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  UserCheck, 
  ShieldAlert, 
  Trash2, 
  Compass, 
  ArrowRight,
  Shield,
  KeyRound,
  Users
} from 'lucide-react';

interface SavedUser {
  name: string;
  email: string;
  passwordHash: string;
}

interface UsuariosModuleProps {
  currentUser: { name: string; email: string };
}

export default function UsuariosModule({ currentUser }: UsuariosModuleProps) {
  const [operatorList, setOperatorList] = useState<SavedUser[]>([]);
  const [showConfirmWipe, setShowConfirmWipe] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('edugestor_registered_users') || '[]';
    try {
      const parsed = JSON.parse(raw);
      setOperatorList(parsed);
    } catch (e) {
      setOperatorList([]);
    }
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Title banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tight">Operadores de Sistema</h2>
            <p className="text-xs text-blue-100 font-medium font-sans">Visualização e monitoramento de contas cadastradas com acesso a este terminal acadêmico</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Active operator card */}
        <div className="md:col-span-1 bg-gradient-to-b from-blue-50 to-indigo-50 dark:from-slate-900/60 dark:to-slate-950/40 border border-blue-200 dark:border-white/5 p-6 rounded-2xl text-center space-y-4 shadow-sm flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-blue-600 border-4 border-white dark:border-slate-800 text-white font-black text-xl flex items-center justify-center shadow-lg animate-pulse">
            {(currentUser?.name || 'A').charAt(0).toUpperCase()}
          </div>
          
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest bg-blue-150 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 px-2 py-0.5 rounded-full">
              Sessão Ativa Atualmente
            </span>
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mt-2">{currentUser?.name || 'Operador'}</h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{currentUser?.email || ''}</p>
          </div>

          <div className="pt-4 border-t border-dashed border-slate-200 dark:border-white/5 w-full text-left text-[11px] font-semibold text-slate-500 space-y-2">
            <div className="flex items-center gap-1.5 justify-center text-blue-500">
              <Shield className="w-4 h-4" />
              <span>Privilégio: Administrador Total</span>
            </div>
            <div className="text-center text-[10px] text-slate-400">UUID: {(currentUser?.name || '').replace(/\s+/g, '_').toLowerCase()}</div>
          </div>
        </div>

        {/* Other registered accounts */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4">
          <h3 className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
            <KeyRound className="w-4 h-4" />
            Operadores Escolares Salvos Neste Terminal ({operatorList.length})
          </h3>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {operatorList.map((op, i) => {
              const isActive = currentUser?.email && op.email.toLowerCase() === currentUser.email.toLowerCase();

              return (
                <div 
                  key={i} 
                  className={`p-3.5 rounded-xl border flex justify-between items-center transition-all ${
                    isActive 
                      ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/10' 
                      : 'border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-950/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center ${isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-350'}`}>
                      {op.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">{op.name}</h4>
                      <p className="text-[10px] text-slate-500 font-mono">{op.email}</p>
                    </div>
                  </div>

                  <div>
                    {isActive ? (
                      <span className="text-[9px] font-black tracking-widest text-emerald-500 border border-emerald-500/50 px-2 py-0.5 rounded-full uppercase">
                        Sua Sessão
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded">
                        Offline
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[10.5px] text-slate-400 font-medium">
            ⚠️ Para cadastrar novas contas ou trocar de usuário ativo, utilize o botão de **Sair da Conta (Logout)** no cabeçalho ou nas gavetas do aplicativo.
          </p>
        </div>

      </div>

      {/* Danger Zone: Wipe all users */}
      <div id="danger-wipe-users" className="bg-rose-50/50 dark:bg-rose-950/10 border border-rose-150 dark:border-rose-950/30 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm text-rose-700 dark:text-rose-450 uppercase tracking-wide">Zona de Perigo: Remover Todos os Utilizadores</h4>
            <p className="text-xs text-slate-605 dark:text-slate-400 font-medium leading-relaxed">
              Esta ação apagará permanentemente todos os utilizadores (operadores) cadastrados no terminal. Sua sessão ativa será desconectada imediatamente para que você possa repetir o registro do zero totalmente limpo.
            </p>
          </div>
        </div>
        {showConfirmWipe ? (
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-205 dark:border-white/10 p-2 rounded-xl">
            <span className="text-[10px] font-extrabold text-rose-600 dark:text-rose-450 uppercase mr-1">Excluir Tudo?</span>
            <button
              onClick={() => {
                localStorage.removeItem('edugestor_registered_users');
                localStorage.removeItem('edugestor_current_user');
                window.location.reload();
              }}
              className="px-3 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-extrabold rounded-lg text-xs transition-colors cursor-pointer"
            >
              Sim, Apagar
            </button>
            <button
              onClick={() => setShowConfirmWipe(false)}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-extrabold rounded-lg text-xs transition-colors cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            id="btn-wipe-users"
            onClick={() => setShowConfirmWipe(true)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-extrabold rounded-xl text-xs transition-colors flex items-center gap-1.5 shrink-0 select-none shadow-sm cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Remover Todos os Utilizadores e Sair
          </button>
        )}
      </div>

    </div>
  );
}
