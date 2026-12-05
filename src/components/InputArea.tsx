import React, { useState } from 'react';
import { SampleCase } from '../types';
import { Sparkles, Trash2, FileText, ChevronDown, ChevronUp, Stethoscope, Zap } from 'lucide-react';

interface InputAreaProps {
  rawLabsText: string;
  setRawLabsText: (text: string) => void;
  culturesText: string;
  setCulturesText: (text: string) => void;
  onProcess: () => void;
  onClear: () => void;
  isProcessing: boolean;
}

const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'sepsis',
    title: 'UTI Sepsis Pulmonar',
    description: 'Choque Séptico, Leucocitose com Desvio e Hipokalemia',
    rawText: `PACIENTE: João da Silva, CPF: 123.456.789-00, LEITO: 104-A, DN: 12/05/1965, PRONT: 987654
LAUDO LABORATORIAL (SISTEMA MV) - DATA: 29/07/2026

HB: 7,4 g/dL
HT: 22,1 %
LEUCOCITOS: 38.880 /mm³ (BASTOES: 12%, SEGMENTADOS: 78%, LINFOCITOS: 6%)
PLAQUETAS: 521.000 /mm³
URÉIA: 27 mg/dL
CREATININA: 0,22 mg/dL
SÓDIO: 148,7 mEq/L
POTÁSSIO: 2,6 mEq/L
MAGNÉSIO: 1,40 mg/dL
CALCIO IONICO: 0,93 mmol/L
PROTEINA C REATIVA (PCR): 12,20 mg/dL
GLICOSE: 240 mg/dL
LACTATO: 4,8 mmol/L
GASOMETRIA ARTERIAL: PH 7,28 // PCO2 30 // PO2 70 // HCO3 14 // BE -8 // SATO2 92% // FIO2 50%`,
  },
  {
    id: 'cad',
    title: 'Cetoacidose Diabética (CAD)',
    description: 'Hiperglicemia Severa, Acidose Metabólica HAGMA',
    rawText: `LAUDO LABORATORIAL (TASY) - PACIENTE: Maria Souza, LEITO: 202-B, PRONT: 456789
DATA: 29/07/2026

GLICOSE: 480 mg/dL
SODIO: 128,0 mEq/L
POTASSIO: 5,8 mEq/L
CLORO: 92 mEq/L
BICARBONATO: 8 mEq/L
URÉIA: 110 mg/dL
CREATININA: 2,4 mg/dL
HB: 14,2 g/dL
LEUCOCITOS: 18.500 /mm³
PLAQUETAS: 280.000 /mm³
PH: 7,12
PCO2: 22
PO2: 95
BE: -16
LACTATO: 2,1 mmol/L`,
  },
  {
    id: 'cirrose',
    title: 'Cirrose & Bicitopenia',
    description: 'Hiperbilirrubinemia, Coagulopatia e Plaquetopenia',
    rawText: `EPIMED / SOUL MV - PACIENTE: Roberto Lima, LEITO: 305
DATA: 29/07/2026

HB: 9,9
HT: 30,5
ERITRÓCITOS: 3,19
LEUCO: 7.035
PLAQ: 72.000
URE: 125
CRE: 0,84
NA+: 140,6
K+: 3,1
MAG: 1,90
PCR: 13,80
CA IÔNICO: 1,01
TGO/AST: 727,10
TGP/ALT: 256,20
GGT: 1811
BT: 23,80
BD: 20,49
BI: 3,31
FAL: 675
TP: 20,9 s
INR: 2,19
TTPA: 47,1 s`,
  },
];

const SAMPLE_CULTURES = `25/07: Hemocultura 1/2: cocos Gram-positivos (parcial).
25/07: Hemocultura 2/2: cocos Gram-positivos + bacilos Gram-negativos (parcial).
25/07: Urocultura: provável contaminação; sugerida nova coleta
26/07: TC Tórax: opacidade em vidro fosco bilateral com consolidação basal direita.
28/07: Swab Nasal COVID-19 Ag / Influenza A/B: NÃO REAGENTE`;

export const InputArea: React.FC<InputAreaProps> = ({
  rawLabsText,
  setRawLabsText,
  culturesText,
  setCulturesText,
  onProcess,
  onClear,
  isProcessing,
}) => {
  const [showCulturesInput, setShowCulturesInput] = useState(true);

  const handleLoadSample = (sample: SampleCase) => {
    setRawLabsText(sample.rawText);
    setCulturesText(SAMPLE_CULTURES);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl transition-all">
      {/* Header & Presets */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-400" />
          <h2 className="text-sm font-bold text-slate-100">1. Cole os Laudos do PEP (MV, Tasy, Epimed)</h2>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" /> Casos UTI:
          </span>
          {SAMPLE_CASES.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleLoadSample(sample)}
              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-400 transition-all"
              title={sample.description}
            >
              {sample.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Textarea for Raw Labs */}
      <div className="relative mb-4">
        <textarea
          value={rawLabsText}
          onChange={(e) => setRawLabsText(e.target.value)}
          placeholder="Cole aqui o texto bruto dos exames de laboratório do sistema hospitalar (ex: HB: 7.4, LEUCO: 38880, URE: 27, CRE: 0.22, NA: 148.7, K: 2.6)..."
          className="w-full h-48 sm:h-56 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl p-3.5 text-xs text-slate-100 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all resize-y"
        />
        {rawLabsText && (
          <div className="absolute bottom-3 right-3 text-[10px] text-slate-500 font-mono">
            {rawLabsText.length} caracteres
          </div>
        )}
      </div>

      {/* Optional Secondary Textarea for Cultures/Image */}
      <div className="border-t border-slate-800/80 pt-3">
        <button
          type="button"
          onClick={() => setShowCulturesInput(!showCulturesInput)}
          className="flex items-center justify-between w-full text-xs font-semibold text-slate-300 hover:text-slate-100 py-1 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-cyan-400" />
            Caixa Opcional: Imagem, Culturas & Pareceres por Data (DD/MM)
          </span>
          {showCulturesInput ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showCulturesInput && (
          <textarea
            value={culturesText}
            onChange={(e) => setCulturesText(e.target.value)}
            placeholder="Cole aqui laudos de Imagem, Culturas ou Pareceres com data (ex: 25/07: Hemocultura 1/2: cocos Gram-positivos)..."
            className="w-full h-24 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 mt-2 text-xs text-slate-100 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all resize-y"
          />
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-800">
        <button
          onClick={onClear}
          disabled={!rawLabsText && !culturesText}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <Trash2 className="w-4 h-4" />
          <span>Limpar</span>
        </button>

        <button
          onClick={onProcess}
          disabled={isProcessing || (!rawLabsText.trim() && !culturesText.trim())}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all active:scale-95"
        >
          {isProcessing ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Analisando Exames...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Processar Laudos & Formatar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
