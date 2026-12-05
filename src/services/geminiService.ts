import { AppSettings, ProcessResult } from '../types';
import { processLocalRegex } from '../utils/localRegexParser';
import { sanitizePHI } from '../utils/phiSanitizer';

/**
 * Service Layer para integração híbrida entre Gemini AI e Local Regex Fallback
 */

export async function processLabReports(
  rawText: string,
  culturesText: string,
  settings: AppSettings
): Promise<ProcessResult> {
  const combinedText = culturesText
    ? `${rawText}\n\n[LAUDOS DE IMAGEM / CULTURAS / PARECERES]:\n${culturesText}`
    : rawText;

  // Etapa 1: Sanitização LGPD / PHI
  let textToProcess = combinedText;
  let sanitizedCount = 0;

  if (settings.autoSanitizePHI) {
    const phiResult = sanitizePHI(combinedText);
    textToProcess = phiResult.sanitizedText;
    sanitizedCount = phiResult.removedItemsCount;
  }

  // Se o modo offline estiver forçado ou o usuário preferir fallback local
  if (settings.isOfflineMode) {
    const localRes = processLocalRegex(textToProcess, culturesText);
    localRes.sanitizedTextCount = sanitizedCount;
    return localRes;
  }

  // Etapa 2: Tenta enviar para a API do Gemini via backend server
  try {
    const response = await fetch('/api/gemini/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rawText: textToProcess,
        customApiKey: settings.geminiApiKey || undefined,
        modelChoice: settings.modelChoice || 'gemini-3.6-flash',
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.warn('Backend Gemini call returned error, using local fallback:', errData);
      const fallbackRes = processLocalRegex(textToProcess, culturesText);
      fallbackRes.sanitizedTextCount = sanitizedCount;
      return fallbackRes;
    }

    const data = await response.json();

    if (data.success && data.output) {
      // O Gemini retornou o texto formatado.
      // Processamos também com a lógica local para extrair com precisão numções para as calculadoras
      const localAnalysis = processLocalRegex(textToProcess, culturesText);

      // Separamos exames de laboratório e o bloco de culturas do output do Gemini
      const parts = data.output.split('\n\n');
      const labsLine = parts[0] || localAnalysis.labsLine;
      const culturesBlock = parts.slice(1).join('\n\n') || localAnalysis.culturesBlock;

      return {
        formattedOutput: data.output,
        systemsOutput: localAnalysis.systemsOutput, // Gerado de forma estruturada
        labsLine,
        culturesBlock,
        alteredExamsCount: localAnalysis.alteredExamsCount,
        totalExamsCount: localAnalysis.totalExamsCount,
        criticalAlerts: localAnalysis.criticalAlerts,
        derivedCalcs: localAnalysis.derivedCalcs,
        sanitizedTextCount: sanitizedCount,
        engineUsed: settings.geminiApiKey ? 'gemini_custom_key' : 'gemini',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
    }
  } catch (err) {
    console.warn('Erro ao chamar API Gemini, acionando fallback local instantâneo:', err);
  }

  // Etapa 3: Fallback Local Instantâneo em caso de erro na rede
  const fallbackResult = processLocalRegex(textToProcess, culturesText);
  fallbackResult.sanitizedTextCount = sanitizedCount;
  return fallbackResult;
}
