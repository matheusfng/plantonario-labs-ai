import { CriticalAlert, DerivedCalcs, ParsedLabItem, ProcessResult } from '../types';
import {
  calculateAnionGap,
  calculateCorrectedSodium,
  calculateEgfrCkdEpi,
  calculateFreeWaterDeficit,
  calculatePao2Fio2Ratio,
  extractValuesForCalculators,
  scanCriticalAlerts
} from './clinicalCalculators';
import { formatBrNumber, parseBrNumber } from './numberFormatter';

interface LabRef {
  keys: string[];
  displayName: string;
  min: number;
  max: number;
  unit: string;
  category: 'hematology' | 'renal' | 'hepatic' | 'coagulation' | 'gasometry' | 'other';
}

const ADULT_REF_RANGES: LabRef[] = [
  // Hematologia
  { keys: ['HB', 'HEMOGLOBINA'], displayName: 'HB', min: 12.0, max: 17.5, unit: 'g/dL', category: 'hematology' },
  { keys: ['HT', 'HEMATÓCRITO', 'HEMATOCRITO'], displayName: 'HT', min: 36.0, max: 52.0, unit: '%', category: 'hematology' },
  { keys: ['LEUCO', 'LEUCÓCITOS', 'LEUCOCITOS'], displayName: 'LEUCO', min: 4000, max: 11000, unit: '/mm³', category: 'hematology' },
  { keys: ['PLAQ', 'PLAQUETAS'], displayName: 'PLAQ', min: 150000, max: 450000, unit: '/mm³', category: 'hematology' },
  { keys: ['BASTÕES', 'BASTOES'], displayName: 'BASTÕES', min: 0, max: 5, unit: '%', category: 'hematology' },
  { keys: ['SEGMENTADOS', 'SEGS'], displayName: 'SEGMENTADOS', min: 45, max: 70, unit: '%', category: 'hematology' },
  { keys: ['LINFÓCITOS', 'LINFOCITOS'], displayName: 'LINFÓCITOS', min: 20, max: 45, unit: '%', category: 'hematology' },

  // Renal & Eletrolíticos
  { keys: ['URE', 'URÉIA', 'UREIA'], displayName: 'URE', min: 15, max: 45, unit: 'mg/dL', category: 'renal' },
  { keys: ['CRE', 'CREATININA'], displayName: 'CRE', min: 0.6, max: 1.2, unit: 'mg/dL', category: 'renal' },
  { keys: ['NA+', 'SODIO', 'SÓDIO'], displayName: 'NA+', min: 135, max: 145, unit: 'mEq/L', category: 'renal' },
  { keys: ['K+', 'POTASSIO', 'POTÁSSIO'], displayName: 'K+', min: 3.5, max: 5.0, unit: 'mEq/L', category: 'renal' },
  { keys: ['MAG', 'MAGNÉSIO', 'MAGNESIO'], displayName: 'MAG', min: 1.6, max: 2.6, unit: 'mg/dL', category: 'renal' },
  { keys: ['CA IÔNICO', 'CA IONICO', 'CALCIO IONICO'], displayName: 'CA IÔNICO', min: 1.15, max: 1.32, unit: 'mmol/L', category: 'renal' },
  { keys: ['CL-', 'CLORO'], displayName: 'CL-', min: 98, max: 107, unit: 'mEq/L', category: 'renal' },
  { keys: ['GLI', 'GLICOSE'], displayName: 'GLICOSE', min: 70, max: 99, unit: 'mg/dL', category: 'renal' },

  // Marcadores Inflamatórios & Hepáticos
  { keys: ['PCR', 'PROTEINA C REATIVA'], displayName: 'PCR', min: 0, max: 0.5, unit: 'mg/dL', category: 'hepatic' },
  { keys: ['TGO', 'AST'], displayName: 'TGO/AST', min: 0, max: 40, unit: 'U/L', category: 'hepatic' },
  { keys: ['TGP', 'ALT'], displayName: 'TGP/ALT', min: 0, max: 41, unit: 'U/L', category: 'hepatic' },
  { keys: ['GGT', 'GAMA GT'], displayName: 'GGT', min: 0, max: 60, unit: 'U/L', category: 'hepatic' },
  { keys: ['FAL', 'FOSFATASE ALCALINA'], displayName: 'FAL', min: 40, max: 129, unit: 'U/L', category: 'hepatic' },
  { keys: ['BT', 'BILIRRUBINA TOTAL'], displayName: 'BT', min: 0.2, max: 1.2, unit: 'mg/dL', category: 'hepatic' },
  { keys: ['BD', 'BILIRRUBINA DIRETA'], displayName: 'BD', min: 0, max: 0.3, unit: 'mg/dL', category: 'hepatic' },
  { keys: ['BI', 'BILIRRUBINA INDIRETA'], displayName: 'BI', min: 0.1, max: 0.9, unit: 'mg/dL', category: 'hepatic' },

  // Coagulação
  { keys: ['INR', 'RNI'], displayName: 'INR', min: 0.8, max: 1.2, unit: '', category: 'coagulation' },
  { keys: ['TP', 'TEMPO PROTROMBINA'], displayName: 'TP', min: 10, max: 14, unit: 's', category: 'coagulation' },
  { keys: ['TTPA', 'KTTP'], displayName: 'TTPA', min: 25, max: 38, unit: 's', category: 'coagulation' },

  // Gasometria
  { keys: ['PH'], displayName: 'PH', min: 7.35, max: 7.45, unit: '', category: 'gasometry' },
  { keys: ['PCO2'], displayName: 'PCO2', min: 35, max: 45, unit: 'mmHg', category: 'gasometry' },
  { keys: ['PO2', 'PAO2'], displayName: 'PO2', min: 80, max: 100, unit: 'mmHg', category: 'gasometry' },
  { keys: ['HCO3', 'BICARBONATO'], displayName: 'HCO3', min: 22, max: 26, unit: 'mEq/L', category: 'gasometry' },
  { keys: ['BE', 'BASE EXCESS'], displayName: 'BE', min: -2, max: 2, unit: 'mEq/L', category: 'gasometry' },
  { keys: ['SATO2', 'SATURACAO'], displayName: 'SATO2', min: 95, max: 100, unit: '%', category: 'gasometry' },
  { keys: ['LACTATO', 'LAC'], displayName: 'LACTATO', min: 0.5, max: 2.0, unit: 'mmol/L', category: 'gasometry' },
];

/**
 * Parser Local Inteligente via Expressões Regulares
 */
export function processLocalRegex(rawText: string, culturesText = ''): ProcessResult {
  const parsedItems: ParsedLabItem[] = [];
  const lines = rawText.split('\n');

  // Regex para extrair exames no formato "EXAME: 12.3" ou "EXAME 12.3 mg/dL"
  const examLineRegex = /([A-Za-z0-9ÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇ\+#/\-\s]{2,25})\s*[:\=\-]?\s*([#]?\d+[\.,]?\d*)\s*([A-Za-z%/\³³\s]*)/i;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length < 3) continue;

    // Desponta se a linha tem pareamento de exame
    for (const ref of ADULT_REF_RANGES) {
      const matchedKey = ref.keys.find((key) => {
        const reg = new RegExp(`\\b${key.replace('+', '\\+')}\\b`, 'i');
        return reg.test(trimmed);
      });

      if (matchedKey) {
        // Tenta extrair o valor numérico
        const valMatch = trimmed.match(/[:=]?\s*\(?\s*([#]?\d+[\.,]?\d*)\s*\)?/);
        if (valMatch && valMatch[1]) {
          const numStr = valMatch[1].replace('#', '');
          const numericValue = parseBrNumber(numStr);

          if (numericValue !== null) {
            // Verifica se está alterado
            let isAltered = false;

            // Trata plaquetas e leucócitos se vieram sem multiplicador de milhar
            let checkVal = numericValue;
            if (ref.displayName === 'PLAQ' && checkVal < 1000) checkVal *= 1000;
            if (ref.displayName === 'LEUCO' && checkVal < 100) checkVal *= 1000;

            if (checkVal < ref.min || checkVal > ref.max) {
              isAltered = true;
            }

            // Evita duplicatas do mesmo exame
            const exists = parsedItems.some((i) => i.name === ref.displayName);
            if (!exists) {
              parsedItems.push({
                name: ref.displayName,
                value: formatBrNumber(numericValue, numericValue % 1 === 0 ? 0 : 1),
                numericValue,
                unit: ref.unit,
                isAltered,
                refRange: `${ref.min} - ${ref.max} ${ref.unit}`,
              });
            }
          }
        }
        break;
      }
    }
  }

  // Se nenhum exame padrão foi pego, tenta um rastreio genérico
  if (parsedItems.length === 0) {
    const genericMatches = Array.from(rawText.matchAll(/([A-Z0-9\+]{2,10})\s*[:\=]?\s*\(?([0-9\.,]+)\)?/gi));
    for (const g of genericMatches) {
      const name = g[1].toUpperCase();
      const num = parseBrNumber(g[2]);
      if (num !== null && !parsedItems.some((i) => i.name === name)) {
        parsedItems.push({
          name,
          value: formatBrNumber(num),
          numericValue: num,
          isAltered: false,
        });
      }
    }
  }

  // Gera a linha única de exames no formato exigido: "#HB (7,4) // URE (27)"
  const formattedExamsList = parsedItems.map((item) => {
    const valFormatted = item.value;
    if (item.isAltered) {
      return `#${item.name} (${valFormatted})`;
    }
    return `${item.name} (${valFormatted})`;
  });

  const labsLine = formattedExamsList.join(' // ');

  // Processa texto de culturas/imagem
  const culturesBlock = parseCulturesAndImageBlock(rawText + '\n' + culturesText);

  // Saída Passagem Rápida
  const formattedOutput = culturesBlock ? `${labsLine}\n\n${culturesBlock}` : labsLine;

  // Saída SOAP por Sistemas
  const systemsOutput = generateSOAPSystemsView(parsedItems, culturesBlock);

  // Cálculos Derivados
  const extracted = extractValuesForCalculators(parsedItems);
  const derivedCalcs: DerivedCalcs = {
    correctedSodium: calculateCorrectedSodium(extracted.na, extracted.glucose),
    pao2Fio2: calculatePao2Fio2Ratio(extracted.pao2, extracted.fio2),
    egfrCkdEpi: calculateEgfrCkdEpi(extracted.cre),
    anionGap: calculateAnionGap(extracted.na, extracted.cl, extracted.hco3),
    freeWaterDeficit: calculateFreeWaterDeficit(extracted.na),
  };

  // Alertas Críticos
  const criticalAlerts = scanCriticalAlerts(parsedItems);

  return {
    formattedOutput,
    systemsOutput,
    labsLine,
    culturesBlock,
    alteredExamsCount: parsedItems.filter((i) => i.isAltered).length,
    totalExamsCount: parsedItems.length,
    criticalAlerts,
    derivedCalcs,
    sanitizedTextCount: 0,
    engineUsed: 'local_regex',
    timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  };
}

/**
 * Organiza exames de imagem, culturas e pareceres por data no formato DD/MM: Exame: Resultado
 */
function parseCulturesAndImageBlock(text: string): string {
  if (!text.trim()) return '';

  const lines = text.split('\n');
  const results: string[] = [];

  const datePattern = /(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Procura se a linha traz Hemocultura, Urocultura, RX, TC, COVID, Sorologia, Parecer
    const isSpecialLine = /(hemocultura|urocultura|cultura|swab|covid|influenza|rx|tc|tomografia|ultrassom|usg|ressonância|sorologia|hbsag|hiv|parecer|laudo)/i.test(trimmed);

    if (isSpecialLine) {
      const matchDate = trimmed.match(datePattern);
      const dateStr = matchDate ? matchDate[1].substring(0, 5) : new Date().toLocaleDateString('pt-BR').substring(0, 5);

      let cleanContent = trimmed.replace(datePattern, '').replace(/^[:\-\s]+/, '');
      if (cleanContent) {
        results.push(`${dateStr}: ${cleanContent}`);
      }
    }
  }

  return results.join('\n');
}

/**
 * Gera a visão SOAP agrupada por sistemas
 */
function generateSOAPSystemsView(items: ParsedLabItem[], culturesBlock: string): string {
  const getByCategory = (cat: LabRef['category']) => {
    return items
      .filter((i) => {
        const found = ADULT_REF_RANGES.find((r) => r.displayName === i.name);
        return found ? found.category === cat : cat === 'other';
      })
      .map((i) => `${i.isAltered ? '#' : ''}${i.name}: ${i.value} ${i.unit || ''}`)
      .join(' // ');
  };

  const hemato = getByCategory('hematology');
  const renal = getByCategory('renal');
  const hepatic = getByCategory('hepatic');
  const coag = getByCategory('coagulation');
  const gaso = getByCategory('gasometry');

  let soap = '📋 EVOLUÇÃO E PARECER POR SISTEMAS (SOAP)\n\n';

  if (hemato) soap += `🔴 HEMATOLÓGICO / INFECCIOSO:\n${hemato}\n\n`;
  if (renal) soap += `💧 RENAL / ELETROLÍTICO:\n${renal}\n\n`;
  if (gaso) soap += `🫁 GASOMETRIA / VENTILATÓRIO:\n${gaso}\n\n`;
  if (hepatic) soap += `🟡 HEPÁTICO / METABÓLICO:\n${hepatic}\n\n`;
  if (coag) soap += `🩸 COAGULAÇÃO:\n${coag}\n\n`;
  if (culturesBlock) soap += `🧪 IMAGEM, CULTURAS E PARECERES:\n${culturesBlock}\n`;

  return soap.trim();
}
