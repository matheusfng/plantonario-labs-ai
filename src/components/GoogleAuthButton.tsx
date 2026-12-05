import React, { useState } from 'react';
import { UserSession } from '../types';
import { LogIn, LogOut, User, ShieldCheck } from 'lucide-react';

interface GoogleAuthButtonProps {
  session: UserSession;
  onLogin: (session: UserSession) => void;
  onLogout: () => void;
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({ session, onLogin, onLogout }) => {
  const [showModal, setShowModal] = useState(false);
  const [doctorName, setDoctorName] = useState(session.doctorName || 'Dr. Matheus Conforto');
  const [crm, setCrm] = useState(session.crm || '123456/SP');
  const [specialty, setSpecialty] = useState(session.specialty || 'Medicina Intensiva / UTI');

  const handleSimulatedGoogleLogin = () => {
    onLogin({
      isAuthenticated: true,
      doctorName,
      doctorEmail: `${doctorName.toLowerCase().replace(/\s+/g, '.')}@hospital.com.br`,
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
      crm,
      specialty,
    });
    setShowModal(false);
  };

  if (session.isAuthenticated) {
    return (
      <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 rounded-lg p-1.5 pr-3 transition-all">
        <img
          src={session.avatarUrl}
          alt={session.doctorName}
          className="w-8 h-8 rounded-full ring-2 ring-emerald-500/50 object-cover"
        />
        <div className="text-left hidden sm:block">
          <div className="text-xs font-semibold text-slate-200 flex items-center gap-1">
            {session.doctorName}
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-[10px] text-slate-400">
            CRM: {session.crm} • {session.specialty}
          </div>
        </div>
        <button
          onClick={onLogout}
          title="Sair da Conta"
          className="ml-1 text-slate-400 hover:text-rose-400 p-1 rounded hover:bg-slate-800 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-500/50 text-slate-200 text-xs font-medium py-1.5 px-3 rounded-lg transition-all shadow-sm"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Entrar com Google</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">Autenticação Médica (Google OAuth)</h3>
                <p className="text-xs text-slate-400">Identificação para registro de auditoria e relatórios de plantão</p>
              </div>
            </div>

            <div className="space-y-4 my-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Nome do Médico(a)</label>
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="Ex: Dr. Carlos Mendes"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">CRM / UF</label>
                <input
                  type="text"
                  value={crm}
                  onChange={(e) => setCrm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="Ex: 123456/SP"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Especialidade / Lotação</label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="Ex: UTI Geral / Emergência"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSimulatedGoogleLogin}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors shadow-lg shadow-emerald-500/20"
              >
                <LogIn className="w-3.5 h-3.5" />
                Confirmar Login
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
