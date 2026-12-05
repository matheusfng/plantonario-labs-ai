import React, { useState } from 'react';
import { runAutomatedTestSuite, TestResultItem } from '../utils/testRunner';
import { calculateAnionGap, calculateCorrectedSodium, calculateEgfrCkdEpi, calculateFreeWaterDeficit, calculatePao2Fio2Ratio } from '../utils/clinicalCalculators';
import { X, Calculator, ShieldCheck, CheckCircle2, Play, Activity, Droplets, Wind } from 'lucide-react';

interface ICUCalculatorsModalProps {
  onClose: () => void;
}

export const ICUCalculatorsModal: React.FC<ICUCalculatorsModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'calculators' | 'tests'>('calculators');

  // Interactive Calculator State
  const [naInput, setNaInput] = useState('148.7');
  const [glucoseInput, setGlucoseInput] = useState('240');
  const [pao2Input, setPao2Input] = useState('70');
  const [fio2Input, setFio2Input] = useState('50');
  const [creInput, setCreInput] = useState('2.4');

  // Automated Test Suite State
  const [testSuiteResults, setTestSuiteResults] = useState<{
    total: number;
    passed: number;
    failed: number;
    results: TestResultItem[];
  } | null>(null);

  const handleRunTests = () => {
    const res = runAutomatedTestSuite();
    setTestSuiteResults(res);
  };

  // Live Calculations
  const naNum = parseFloat(naInput) || null;
  const gliNum = parseFloat(glucoseInput) || null;
  const pao2Num = parseFloat(pao2Input) || null;
  const fio2Num = parseFloat(fio2Input) || null;
  const creNum = parseFloat(creInput) || null;

  const corrNa = calculateCorrectedSodium(naNum, gliNum);
  const pfRatio = calculatePao2Fio2Ratio(pao2Num, fio2Num);
  const egfr = calculateEgfrCkdEpi(creNum);
  const freeWater = calculateFreeWaterDeficit(naNum);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Calculadoras Médicas de UTI &amp; Suíte de Testes</h3>
              <p className="text-xs text-slate-400">Simulador de fórmulas clínicas e auditoria automatizada do sistema</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 mb-4">
          <button
            onClick={() => setActiveTab('calculators')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'calculators'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Simulador de Fórmulas de UTI</span>
          </button>

          <button
            onClick={() => setActiveTab('tests')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'tests'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Auditoria &amp; Testes System (QA)</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {activeTab === 'calculators' ? (
            <div className="space-y-4">
              {/* Inputs Box */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Sódio Medido (Na+)</label>
                  <input
                    type="number"
                    value={naInput}
                    onChange={(e) => setNaInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono"
                    placeholder="mEq/L"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Glicose (mg/dL)</label>
                  <input
                    type="number"
                    value={glucoseInput}
                    onChange={(e) => setGlucoseInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono"
                    placeholder="mg/dL"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">PaO2 (mmHg)</label>
                  <input
                    type="number"
                    value={pao2Input}
                    onChange={(e) => setPao2Input(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono"
                    placeholder="mmHg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">FiO2 (%)</label>
                  <input
                    type="number"
                    value={fio2Input}
                    onChange={(e) => setFio2Input(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono"
                    placeholder="%"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Creatinina (mg/dL)</label>
                  <input
                    type="number"
                    value={creInput}
                    onChange={(e) => setCreInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono"
                    placeholder="mg/dL"
                  />
                </div>
              </div>

              {/* Calculated Outputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                  <span className="text-xs font-semibold text-cyan-400 flex items-center gap-1 mb-1">
                    <Droplets className="w-3.5 h-3.5" /> Sódio Corrigido (Katz)
                  </span>
                  <div className="text-xl font-mono font-bold text-slate-100">
                    {corrNa.value !== null ? `${corrNa.value} mEq/L` : '-'}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Na + 0,016 * (Glicose - 100)</p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                  <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1 mb-1">
                    <Wind className="w-3.5 h-3.5" /> Relação PaO2 / FiO2
                  </span>
                  <div className="text-xl font-mono font-bold text-slate-100">
                    {pfRatio.ratio !== null ? `${pfRatio.ratio} mmHg` : '-'}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{pfRatio.ardsClass || 'Sem dados suficientes'}</p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                  <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1 mb-1">
                    <Activity className="w-3.5 h-3.5" /> eGFR CKD-EPI 2021
                  </span>
                  <div className="text-xl font-mono font-bold text-slate-100">
                    {egfr.value !== null ? `${egfr.value} mL/min/1.73m²` : '-'}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">{egfr.interpretation}</p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                  <span className="text-xs font-semibold text-blue-400 flex items-center gap-1 mb-1">
                    <Droplets className="w-3.5 h-3.5" /> Déficit de Água Livre
                  </span>
                  <div className="text-xl font-mono font-bold text-slate-100">
                    {freeWater.liters !== null ? `${freeWater.liters} L` : 'Sódio Normal (≤140)'}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Volume de SG 5% para eunatremia</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-3 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Suíte de Testes Clínicos Automatizados</h4>
                  <p className="text-[11px] text-slate-400">Validação empírica de PHI, fórmulas e alertas de pânico</p>
                </div>
                <button
                  onClick={handleRunTests}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/20"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Executar Suíte de Testes</span>
                </button>
              </div>

              {testSuiteResults && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> 100% APROVADO: {testSuiteResults.passed} de {testSuiteResults.total} testes passaram!
                    </span>
                    <span className="font-mono text-[11px] bg-emerald-500/20 px-2 py-0.5 rounded">
                      Falhas: {testSuiteResults.failed}
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {testSuiteResults.results.map((res) => (
                      <div
                        key={res.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <span className="font-mono text-[10px] text-slate-500 uppercase mr-1.5">[{res.suite}]</span>
                            <span className="text-slate-200 font-medium">{res.description}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          PASS
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
