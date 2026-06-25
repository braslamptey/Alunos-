/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  AlertCircle, 
  CheckCircle2 
} from 'lucide-react';
import { SavedUser } from '../types';

interface LoginProps {
  onLoginSuccess: (user: { name: string; email: string; role: 'admin' | 'professor' | 'aluno'; studentId?: string }) => void;
  defaultEmail?: string;
}

export default function Login({ onLoginSuccess, defaultEmail }: LoginProps) {
  const [email, setEmail] = useState(defaultEmail || 'admin@edugestor.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Initialize registered users lists with roles if not present
  useEffect(() => {
    const existingUsersRaw = localStorage.getItem('edugestor_registered_users');
    let existingUsers: SavedUser[] = [];
    if (existingUsersRaw) {
      try {
        existingUsers = JSON.parse(existingUsersRaw);
      } catch (e) {
        existingUsers = [];
      }
    }

    let updated = false;

    // Force default roles validation on existing profiles
    existingUsers = existingUsers.map(u => {
      if (!u.role) {
        u.role = 'professor';
        updated = true;
      }
      return u;
    });

    // Seed Admin account with password admin123
    const adminUser = existingUsers.find(u => u.email.toLowerCase() === 'admin@edugestor.com');
    if (!adminUser) {
      existingUsers.push({
        name: 'Administrador Geral',
        email: 'admin@edugestor.com',
        passwordHash: 'admin123',
        role: 'admin'
      });
      updated = true;
    } else if (adminUser.passwordHash !== 'admin123') {
      adminUser.passwordHash = 'admin123';
      updated = true;
    }

    // Seed Bras Lamptey (Professor)
    const hasDefaultUser = existingUsers.some(u => u.email.toLowerCase() === 'braslamptey18@gmail.com');
    if (!hasDefaultUser) {
      existingUsers.push({
        name: 'Prof. Bras Lamptey',
        email: 'braslamptey18@gmail.com',
        passwordHash: '123',
        role: 'professor'
      });
      updated = true;
    }

    // Seed Aluno account
    const hasStudentUser = existingUsers.some(u => u.email.toLowerCase() === 'aluno@edugestor.com');
    if (!hasStudentUser) {
      existingUsers.push({
        name: 'Jandira Aluna',
        email: 'aluno@edugestor.com',
        passwordHash: '123',
        role: 'aluno',
        studentId: 'std-2' // Links with standard seeded student
      });
      updated = true;
    }

    // Clean up requested custom admin@gmail.com to restore original pristine storage
    const customAdminIndex = existingUsers.findIndex(u => u.email.toLowerCase() === 'admin@gmail.com');
    if (customAdminIndex !== -1) {
      existingUsers.splice(customAdminIndex, 1);
      updated = true;
    }

    if (updated || !existingUsersRaw) {
      localStorage.setItem('edugestor_registered_users', JSON.stringify(existingUsers));
    }
  }, []);

  const handleAction = () => {
    setError(null);
    setSuccess(null);

    if (!email) {
      setError('Por favor, digite o e-mail do usuário.');
      return;
    }

    if (!password) {
      setError('Por favor, digite sua senha.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const usersRaw = localStorage.getItem('edugestor_registered_users') || '[]';
      let registeredUsers: SavedUser[] = [];
      try {
        registeredUsers = JSON.parse(usersRaw);
      } catch (e) {
        registeredUsers = [];
      }

      const match = registeredUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === password
      );
      setLoading(false);

      if (match) {
        const finalRole = match.role || 'professor';
        setSuccess(`Bem-vindo (${finalRole.toUpperCase()}), ${match.name}!`);
        setTimeout(() => {
          onLoginSuccess({ 
            name: match.name, 
            email: match.email, 
            role: finalRole, 
            studentId: match.studentId 
          });
        }, 600);
      } else {
        setError('Usuário ou senha incorretos.');
      }
    }, 500);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      <div className="w-full max-w-sm flex flex-col items-center">
        
        {/* Top school illustration using beautiful SVGs based on image 1 */}
        <div className="w-64 h-48 mb-6 relative flex items-center justify-center">
          <svg viewBox="0 0 400 300" className="w-full h-full text-blue-500" fill="none">
            {/* Background laptop/tablet */}
            <rect x="80" y="40" width="240" height="170" rx="12" fill="#e2e8f0" className="dark:fill-slate-800" />
            <rect x="90" y="50" width="220" height="150" rx="6" fill="#1e293b" />
            {/* Laptop stand */}
            <path d="M140 210 L260 210 L270 230 L130 230 Z" fill="#64748b" />
            
            {/* A Letter Card */}
            <rect x="180" y="70" width="40" height="50" rx="4" fill="#3b82f6" opacity="0.15" />
            <text x="190" y="108" fill="#3b82f6" fontSize="36" fontWeight="bold" fontFamily="sans-serif">A</text>
            
            {/* School girl studying */}
            <circle cx="280" cy="110" r="16" fill="#fca5a5" />
            <path d="M260 150 Q280 126 300 150 Q280 170 260 150 Z" fill="#f43f5e" />
            <circle cx="280" cy="98" r="4" fill="#1e293b" /> {/* hair */}
            <path d="M265 106 L278 122" stroke="#e2e8f0" strokeWidth="2" />
            
            {/* School boy studying */}
            <circle cx="120" cy="140" r="14" fill="#fed7aa" />
            <path d="M105 175 Q120 155 135 175 Q120 195 105 175 Z" fill="#eab308" />
            
            {/* Light bulb ideas and letters floating */}
            <path d="M200 160 L200 180" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="200" cy="150" r="12" fill="#fef08a" />
            
            <text x="130" y="85" fill="#f43f5e" fontSize="20" fontWeight="extrabold">B</text>
            <text x="270" y="75" fill="#10b981" fontSize="18" fontWeight="bold">C</text>
            <circle cx="230" cy="150" r="5" fill="#a855f7" />
            <polygon points="150,110 155,120 145,120" fill="#3b82f6" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-extrabold text-blue-600 dark:text-blue-500 font-sans tracking-tight mb-1">
          Alunos App
        </h1>
        <p className="text-base font-bold text-slate-700 dark:text-slate-350 tracking-wide mb-6">
          Gestão e Controle de Alunos
        </p>

        {/* Smaller instructions text */}
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 antialiased">
          Entre com sua conta administrativa ou de docente
        </span>

        {/* Form */}
        <div className="w-full space-y-4">
          
          {/* Email / User Outlined Floating label Input */}
          <div className="relative">
            <input
              type="email"
              id="user-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="peer w-full h-12 px-3 pt-4 pb-1 border-2 border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-transparent placeholder-transparent focus:border-blue-500 focus:outline-none transition-colors text-slate-800 dark:text-slate-100"
              placeholder="Usuário (E-mail cadastrado)"
            />
            <label
              htmlFor="user-email"
              className="absolute left-3 top-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3.5 peer-focus:top-1 peer-focus:text-[11px] peer-focus:text-blue-500 pointer-events-none select-none"
            >
              Usuário (E-mail cadastrado)
            </label>
          </div>

          {/* Password Outlined Input */}
          <div className="relative">
            <input
              type="password"
              id="user-pass"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="peer w-full h-12 px-3 pt-4 pb-1 border-2 border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-transparent placeholder-transparent focus:border-blue-500 focus:outline-none transition-colors text-slate-800 dark:text-slate-100"
              placeholder="Senha"
            />
            <label
              htmlFor="user-pass"
              className="absolute left-3 top-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3.5 peer-focus:top-1 peer-focus:text-[11px] peer-focus:text-blue-500 pointer-events-none select-none"
            >
              Senha
            </label>
          </div>

          {/* Errors Tray */}
          {error && (
            <div className="flex items-center gap-1.5 p-2.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 text-xs rounded-lg border border-rose-200 dark:border-rose-900/60 font-medium font-bold">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-1.5 p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-lg border border-emerald-200 dark:border-emerald-900/60 font-medium font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Action buttons matching exact layout from Screen 1 */}
          <div className="pt-2 space-y-3.5">
            {/* LOGIN Button (Sky/Bright Blue) */}
            <button
              onClick={handleAction}
              disabled={loading}
              className="w-full h-12 bg-[#2196f3] hover:bg-[#1a73e8] active:scale-[0.99] font-black tracking-wider text-sm text-white rounded-lg shadow-md transition-all uppercase flex items-center justify-center cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
              ) : (
                'ENTRAR NO SISTEMA'
              )}
            </button>
          </div>

          {/* Footer build version watermark as requested on Screen 1 */}
          <div className="pt-8 text-center">
            <p className="text-[10px] font-semibold text-slate-400 tracking-wider">
              Build Version 1.0.48 @ AlunosApp
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
