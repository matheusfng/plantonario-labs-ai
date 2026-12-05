import React, { useState, useEffect } from 'react';
import { AppSettings, ProcessResult, UserSession } from './types';
import {
  clearUserSession,
  loadAppSettings,
  loadUserSession,
  saveAppSettings,
  saveUserSession,
} from './services/authService';
import { processLabReports } from './services/geminiService';
import { Header } from './components/Header';
import { CriticalAlertsBar } from './components/CriticalAlertsBar';
import { DerivedCalcsCard } from './components/DerivedCalcsCard';
import { InputArea } from './components/InputArea';
import { OutputArea } from './components/OutputArea';
import { SettingsModal } from './components/SettingsModal';
import { ICUCalculatorsModal } from './components/ICUCalculatorsModal';
import { PhiPreviewModal } from './components/PhiPreviewModal';
import { sanitizePHI } from './utils/phiSanitizer';
import { HeartPulse, Stethoscope, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

const INITIAL_LABS_DEMO = `PACIENTE: João da Silva, CPF: 123.456.789-00, LEITO: 104-A, DN: 12/05/1965, PRONT: 987654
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
GASOMETRIA ARTERIAL: PH 7,28 // PCO2 30 // PO2 70 // HCO3 14 // BE -8 // SATO2 92% // FIO2 50%`;

const INITIAL_CULTURES_DEMO = `25/07: Hemocultura 1/2: cocos Gram-positivos (parcial).
25/07: Hemocultura 2/2: cocos Gram-positivos + bacilos Gram-negativos (parcial).
25/07: Urocultura: provável contaminação; sugerida nova coleta
26/07: TC Tórax: opacidade em vidro fosco bilateral com consolidação basal direita.
28/07: Swab Nasal COVID-19 Ag / Influenza A/B: NÃO REAGENTE`;

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadAppSettings());
  const [session, setSession] = useState<UserSession>(loadUserSession());

  const [rawLabsText, setRawLabsText] = useState(INITIAL_LABS_DEMO);
  const [culturesText, setCulturesText] = useState(INITIAL_CULTURES_DEMO);

  const [isProcessing, setIsProcessing] = useState(false);
  const [processResult, setProcessResult] = useState<ProcessResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCalculatorsModal, setShowCalculatorsModal] = useState(false);
  const [preview, setPreview] = useState<{ text: string; details: string[]; count: number } | null>(null);

  // Caso demo inicial: processado só localmente, nada é enviado à IA sem conferência.
  useEffect(() => {
    runProcess({ ...settings, isOfflineMode: true });
  }, []);

  // Antes de enviar à IA, mostra o texto exatamente como sairá do aparelho.
  const handleProcess = () => {
    if (!rawLabsText.trim() && !culturesText.trim()) return;

    if (settings.isOfflineMode) {
      runProcess(settings);
      return;
    }

    const combinedText = culturesText
      ? `${rawLabsText}\n\n[LAUDOS DE IMAGEM / CULTURAS / PARECERES]:\n${culturesText}`
      : rawLabsText;
    if (settings.autoSanitizePHI) {
      const phi = sanitizePHI(combinedText);
      setPreview({ text: phi.sanitizedText, details: phi.details, count: phi.removedItemsCount });
    } else {
      setPreview({ text: combinedText, details: [], count: 0 });
    }
  };

  const runProcess = async (activeSettings: AppSettings) => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const res = await processLabReports(rawLabsText, culturesText, activeSettings);
      setProcessResult(res);
    } catch (err: any) {
      console.error('Process error:', err);
      setErrorMsg('Ocorreu um erro ao processar os laudos. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    setRawLabsText('');
    setCulturesText('');
    setProcessResult(null);
    setErrorMsg(null);
  };

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    saveUserSession(newSession);
  };

  const handleLogout = () => {
    clearUserSession();
    const guest = loadUserSession();
    setSession(guest);
  };

  const handleSaveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveAppSettings(newSettings);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Bar Header */}
      <Header
        settings={settings}
        session={session}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenCalculators={() => setShowCalculatorsModal(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Error Alert Toast */}
        {errorMsg && (
          <div className="bg-rose-950/80 border border-rose-500/50 rounded-xl p-3 text-xs text-rose-200 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              {errorMsg}
            </span>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-rose-400 hover:text-rose-200 text-xs underline font-semibold"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Critical Panic Alerts Banner */}
        {processResult && <CriticalAlertsBar alerts={processResult.criticalAlerts} />}

        {/* Derived Calculations Card */}
        {processResult && <DerivedCalcsCard calcs={processResult.derivedCalcs} />}

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Column 1: Input Panel */}
          <InputArea
            rawLabsText={rawLabsText}
            setRawLabsText={setRawLabsText}
            culturesText={culturesText}
            setCulturesText={setCulturesText}
            onProcess={handleProcess}
            onClear={handleClear}
            isProcessing={isProcessing}
          />

          {/* Column 2: Output Panel */}
          <OutputArea result={processResult} />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-4 text-center text-[11px] text-slate-500 mt-8 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-slate-400">Plantonário Labs AI — UTI &amp; Emergência</span>
            <span>• Suporte LGPD/PHI • Google Gemini 2.5/3.6 Flash</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <span className="flex items-center gap-1 text-emerald-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" /> LGPD Safe
            </span>
            <span>Ferramenta de Apoio à Decisão Médica</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showSettingsModal && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {preview && (
        <PhiPreviewModal
          text={preview.text}
          details={preview.details}
          removedCount={preview.count}
          sanitizeEnabled={settings.autoSanitizePHI}
          onCancel={() => setPreview(null)}
          onConfirm={() => {
            setPreview(null);
            runProcess(settings);
          }}
        />
      )}

      {showCalculatorsModal && (
        <ICUCalculatorsModal onClose={() => setShowCalculatorsModal(false)} />
      )}
    </div>
  );
}
