import React from 'react';
import { CriticalAlert } from '../types';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

interface CriticalAlertsBarProps {
  alerts: CriticalAlert[];
}

export const CriticalAlertsBar: React.FC<CriticalAlertsBarProps> = ({ alerts }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="bg-rose-950/80 border-2 border-rose-500/60 rounded-2xl p-4 shadow-2xl shadow-rose-900/30 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl animate-pulse">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-sm font-bold text-rose-200 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              ALERTA CRÍTICO: VALORES DE PÂNICO DETECTADOS ({alerts.length})
            </h3>
            <span className="text-[10px] font-mono font-bold bg-rose-500/30 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded-full uppercase">
              Ação Imediata Requerida
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-slate-950/80 border border-rose-500/40 rounded-xl p-2.5 flex items-start gap-2.5"
              >
                <span className="text-xs font-mono font-extrabold px-2 py-1 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                  {alert.symbol}: {alert.value} {alert.unit}
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-100 mb-0.5">{alert.paramName}</p>
                  <p className="text-[11px] text-rose-300/90 leading-tight">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
