import React from 'react';
import { ShieldCheck, AlertTriangle, X } from 'lucide-react';

interface PhiPreviewModalProps {
  text: string;
  details: string[];
  removedCount: number;
  sanitizeEnabled: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Prévia obrigatória do texto que será enviado à IA.
 * O filtro automático não reconhece todo nome; o usuário confere e confirma.
 */
export const PhiPreviewModal: React.FC<PhiPreviewModalProps> = ({
  text,
  details,
  removedCount,
  sanitizeEnabled,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Conferir texto antes de enviar à IA">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Confira o texto que será enviado à IA
          </h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-200" aria-label="Cancelar">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-y-auto">
          {sanitizeEnabled ? (
            <p className="text-xs text-slate-300">
              {removedCount} item(ns) protegido(s){details.length ? `: ${details.join(', ')}` : ''}.
              O filtro automático não reconhece todo nome. Se ainda houver qualquer dado que identifique o paciente,
              cancele e apague antes de enviar.
            </p>
          ) : (
            <p className="text-xs text-amber-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              O filtro de dados do paciente está desligado nas configurações. O texto abaixo será enviado como está.
            </p>
          )}
          <pre className="whitespace-pre-wrap text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200">
            {text}
          </pre>
        </div>

        <div className="flex justify-end gap-2 p-4 border-t border-slate-800">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400"
          >
            Conferi, enviar à IA
          </button>
        </div>
      </div>
    </div>
  );
};
