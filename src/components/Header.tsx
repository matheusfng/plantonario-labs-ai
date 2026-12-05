import React from 'react';
import { AppSettings, UserSession } from '../types';
import { GoogleAuthButton } from './GoogleAuthButton';
import { Settings, Activity, Sparkles, Cpu, WifiOff, Stethoscope } from 'lucide-react';

interface HeaderProps {
  settings: AppSettings;
  session: UserSession;
  onLogin: (session: UserSession) => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  onOpenCalculators: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  session,
  onLogin,
  onLogout,
  onOpenSettings,
  onOpenCalculators,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 rounded-xl shadow-lg shadow-emerald-500/10 text-emerald-400">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">
                Plantonário <span className="text-emerald-400">Labs AI</span>
              </h1>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                v2.5 UTI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden xs:block">
              Produtividade Médica em Plantões & Passagem de Turno
            </p>
          </div>
        </div>

        {/* Action Controls & Badges */}
        <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto justify-between sm:justify-end">
          {/* AI Status Badge */}
          {settings.isOfflineMode ? (
            <div
              onClick={onOpenSettings}
              className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium hover:bg-amber-500/20 transition-colors"
              title="Modo Local Offline ativado (sem internet/chave Gemini)"
            >
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Modo Local (Regex)</span>
              <span className="md:hidden">Local</span>
            </div>
          ) : settings.geminiApiKey ? (
            <div
              onClick={onOpenSettings}
              className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium hover:bg-cyan-500/20 transition-colors"
              title="API Key Personalizada Ativa"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Chave Própria Gemini</span>
              <span className="md:hidden">Gemini Pro</span>
            </div>
          ) : (
            <div
              onClick={onOpenSettings}
              className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 transition-colors shadow-sm shadow-emerald-500/10"
              title="Gemini AI Conectado e Operacional"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span className="hidden md:inline">Gemini AI Conectado</span>
              <span className="md:hidden">Gemini AI</span>
            </div>
          )}

          {/* Calculadoras UTI Modal Trigger */}
          <button
            onClick={onOpenCalculators}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-medium transition-colors"
            title="Abrir Calculadoras Médicas & Testes de Sistema"
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden xs:inline">Escores & Testes</span>
          </button>

          {/* Configurações Modal Trigger */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 transition-colors"
            title="Configurações de IA e Preferências"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Google OAuth Login */}
          <GoogleAuthButton session={session} onLogin={onLogin} onLogout={onLogout} />
        </div>
      </div>
    </header>
  );
};
