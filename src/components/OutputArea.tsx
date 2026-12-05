import React, { useState } from 'react';
import { ProcessResult } from '../types';
import { copyToClipboard, downloadAsTxtFile, exportToWhatsApp, triggerPrintWindow } from '../utils/exportUtils';
import { Copy, Check, Share2, Download, Printer, Layers, Zap, Cpu, Sparkles } from 'lucide-react';

interface OutputAreaProps {
  result: ProcessResult | null;
}

export const OutputArea: React.FC<OutputAreaProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'soap'>('quick');
  const [copied, setCopied] = useState(false);

  if (!result) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 border-dashed rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[320px]">
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl mb-3 text-slate-500">
          <Zap className="w-8 h-8" />
        </div>
        <h3 className="text-sm font-bold text-slate-300">Aguardando Processamento de Laudos</h3>
        <p className="text-xs text-slate-500 max-w-md mt-1">
          Cole os exames de laboratório do PEP no painel acima e clique em &quot;Processar Laudos &amp; Formatar&quot; para obter o resumo pronto para a passagem de plantão.
        </p>
      </div>
    );
  }

  const currentContent = activeTab === 'quick' ? result.formattedOutput : result.systemsOutput;

  const handleCopy = async () => {
    const ok = await copyToClipboard(currentContent);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl transition-all print-card">
      {/* Header Bar with Tabs & Meta */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
        {/* Tab Selection */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 no-print">
          <button
            onClick={() => setActiveTab('quick')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'quick'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Passagem Rápida (Linha Única)</span>
          </button>

          <button
            onClick={() => setActiveTab('soap')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'soap'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Evolução por Sistemas (SOAP)</span>
          </button>
        </div>

        {/* Stats Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {result.sanitizedTextCount > 0 && (
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              LGPD: {result.sanitizedTextCount} itens higienizados
            </span>
          )}

          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-amber-400">
            #{result.alteredExamsCount} Alterados / {result.totalExamsCount} Total
          </span>

          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
            {result.engineUsed.includes('gemini') ? (
              <Sparkles className="w-3 h-3 text-emerald-400" />
            ) : (
              <Cpu className="w-3 h-3 text-amber-400" />
            )}
            {result.timestamp}
          </span>
        </div>
      </div>

      {/* Main Output Box */}
      <div className="relative mb-4">
        <textarea
          readOnly
          value={currentContent}
          className="w-full h-56 sm:h-64 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-100 leading-relaxed focus:outline-none selection:bg-emerald-500 selection:text-slate-950 resize-y"
        />

        {/* Floating Quick Copy Button */}
        <button
          onClick={handleCopy}
          className="no-print absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-slate-200 shadow-lg transition-all active:scale-95"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400">Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-cyan-400" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>

      {/* Usability & Export Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap pt-3 border-t border-slate-800 no-print">
        <div className="flex items-center gap-2">
          {/* WhatsApp Direct Share */}
          <button
            onClick={() => exportToWhatsApp(currentContent)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 font-semibold text-xs rounded-xl transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Enviar no WhatsApp</span>
          </button>

          {/* Download TXT */}
          <button
            onClick={() => downloadAsTxtFile(currentContent)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-xs rounded-xl transition-all"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Baixar TXT</span>
          </button>

          {/* Print / Save as PDF */}
          <button
            onClick={triggerPrintWindow}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-xs rounded-xl transition-all"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Imprimir / PDF</span>
          </button>
        </div>

        {/* Big Copy CTA */}
        <button
          onClick={handleCopy}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-lg active:scale-95 ${
            copied
              ? 'bg-emerald-400 text-slate-950 shadow-emerald-500/20'
              : 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-cyan-500/20'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              <span>Copiado com Sucesso!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copiar para Área de Transferência (1-Clique)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
