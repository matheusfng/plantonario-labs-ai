import React, { useState } from 'react';
import { AppSettings } from '../types';
import { X, Key, Cpu, ShieldCheck, Wifi, Save, HelpCircle } from 'lucide-react';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onSave, onClose }) => {
  const [apiKey, setApiKey] = useState(settings.geminiApiKey || '');
  const [modelChoice, setModelChoice] = useState(settings.modelChoice || 'gemini-3.6-flash');
  const [isOfflineMode, setIsOfflineMode] = useState(settings.isOfflineMode || false);
  const [autoSanitize, setAutoSanitize] = useState(settings.autoSanitizePHI ?? true);

  const handleSave = () => {
    onSave({
      ...settings,
      geminiApiKey: apiKey.trim(),
      modelChoice,
      isOfflineMode,
      autoSanitizePHI: autoSanitize,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Configurações de IA &amp; Motor do Plantão</h3>
              <p className="text-xs text-slate-400">Ajuste de chave do Gemini AI, modelo e modo offline</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Options */}
        <div className="space-y-5">
          {/* 1. Custom Gemini API Key */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-emerald-400" />
              Sua Chave API do Google AI Studio (Opcional)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Cole sua API Key do Gemini (AI Studio)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-500 transition-all"
            />
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              Se deixado em branco, a aplicação utilizará a chave do servidor ou o modo local.
            </p>
          </div>

          {/* 2. Model Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">Modelo do Google Gemini</label>
            <select
              value={modelChoice}
              onChange={(e: any) => setModelChoice(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
            >
              <option value="gemini-3.6-flash">Gemini 3.6 Flash (Recomendado - Ultra Rápido)</option>
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
            </select>
          </div>

          {/* 3. Toggles */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            {/* Toggle Offline Mode */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all">
              <div className="flex items-center gap-2.5">
                <Wifi className={`w-4 h-4 ${isOfflineMode ? 'text-amber-400' : 'text-slate-500'}`} />
                <div>
                  <div className="text-xs font-semibold text-slate-200">Forçar Modo Local Offline (Regex)</div>
                  <div className="text-[11px] text-slate-400">Processa 100% no navegador sem chamadas de rede</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isOfflineMode}
                onChange={(e) => setIsOfflineMode(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </label>

            {/* Toggle LGPD Auto Sanitize */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className={`w-4 h-4 ${autoSanitize ? 'text-emerald-400' : 'text-slate-500'}`} />
                <div>
                  <div className="text-xs font-semibold text-slate-200">Sanitização Automática LGPD / PHI</div>
                  <div className="text-[11px] text-slate-400">Remove nomes, CPFs, leitos e prontuários antes do envio</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={autoSanitize}
                onChange={(e) => setAutoSanitize(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-5 mt-5 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
          >
            Cancelar
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Configurações</span>
          </button>
        </div>
      </div>
    </div>
  );
};
