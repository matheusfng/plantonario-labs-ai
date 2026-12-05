import React from 'react';
import { DerivedCalcs } from '../types';
import { Calculator, Activity, Droplets, Wind, TestTube } from 'lucide-react';

interface DerivedCalcsCardProps {
  calcs: DerivedCalcs;
}

export const DerivedCalcsCard: React.FC<DerivedCalcsCardProps> = ({ calcs }) => {
  const { correctedSodium, pao2Fio2, egfrCkdEpi, anionGap, freeWaterDeficit } = calcs;

  const hasAnyCalc =
    correctedSodium.value !== null ||
    pao2Fio2.ratio !== null ||
    egfrCkdEpi.value !== null ||
    anionGap.value !== null ||
    freeWaterDeficit.liters !== null;

  if (!hasAnyCalc) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl transition-all">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
        <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400">
          <Calculator className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-100">Cálculos Clínicos Automáticos da UTI</h3>
          <p className="text-[11px] text-slate-400">Índices derivados para conduta médica imediata e ajuste de doses</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* 1. Sódio Corrigido */}
        {correctedSodium.value !== null && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-cyan-400" /> Sódio Corrigido (NaCorr)
              </span>
              {correctedSodium.isHyperglycemic && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  Hiperglicemia
                </span>
              )}
            </div>
            <div className="mt-1">
              <div className="text-lg font-mono font-bold text-cyan-300">
                {correctedSodium.value} <span className="text-xs font-sans text-slate-400">mEq/L</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Na Medido: {correctedSodium.measuredNa} | Glicose: {correctedSodium.glucose} mg/dL
              </p>
            </div>
          </div>
        )}

        {/* 2. Relação PaO2 / FiO2 */}
        {pao2Fio2.ratio !== null && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-emerald-400" /> Relação PaO2 / FiO2
              </span>
              <span
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${
                  pao2Fio2.ardsSeverity === 'severe'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : pao2Fio2.ardsSeverity === 'moderate'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : pao2Fio2.ardsSeverity === 'mild'
                    ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}
              >
                {pao2Fio2.ardsClass}
              </span>
            </div>
            <div className="mt-1">
              <div className="text-lg font-mono font-bold text-emerald-300">
                {pao2Fio2.ratio} <span className="text-xs font-sans text-slate-400">mmHg</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                PaO2: {pao2Fio2.pao2} | FiO2: {pao2Fio2.fio2Percent}%
              </p>
            </div>
          </div>
        )}

        {/* 3. CKD-EPI eGFR */}
        {egfrCkdEpi.value !== null && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-indigo-400" /> eGFR (CKD-EPI 2021)
              </span>
            </div>
            <div className="mt-1">
              <div className="text-lg font-mono font-bold text-indigo-300">
                {egfrCkdEpi.value} <span className="text-xs font-sans text-slate-400">mL/min/1.73m²</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{egfrCkdEpi.interpretation}</p>
            </div>
          </div>
        )}

        {/* 4. Anion Gap */}
        {anionGap.value !== null && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <TestTube className="w-4 h-4 text-purple-400" /> Anion Gap
              </span>
            </div>
            <div className="mt-1">
              <div className="text-lg font-mono font-bold text-purple-300">
                {anionGap.value} <span className="text-xs font-sans text-slate-400">mEq/L</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                {anionGap.interpretation} {anionGap.deltaRatio ? `| Delta: ${anionGap.deltaRatio}` : ''}
              </p>
            </div>
          </div>
        )}

        {/* 5. Déficit de Água Livre */}
        {freeWaterDeficit.liters !== null && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-blue-400" /> Déficit Água Livre
              </span>
            </div>
            <div className="mt-1">
              <div className="text-lg font-mono font-bold text-blue-300">
                {freeWaterDeficit.liters} <span className="text-xs font-sans text-slate-400">Litros</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Reposição estipulada em SG 5% em 24h-48h</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
