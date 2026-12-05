import { CriticalAlert, DerivedCalcs, ParsedLabItem } from '../types';
import { parseBrNumber } from './numberFormatter';

/**
 * Calculadoras Clínicas de UTI e Emergência
 */

export function calculateCorrectedSodium(na: number | null, glucose: number | null): DerivedCalcs['correctedSodium'] {
  if (na === null || glucose === null || isNaN(na) || isNaN(glucose)) {
    return { value: null, measuredNa: na, glucose, isHyperglycemic: false };
  }

  const isHyperglycemic = glucose > 100;
  if (!isHyperglycemic) {
    return { value: na, measuredNa: na, glucose, isHyperglycemic: false };
  }

  // Katz formula: Na + 0.016 * (Glucose - 100)
  const corrected = na + 0.016 * (glucose - 100);
  return {
    value: Number(corrected.toFixed(1)),
    measuredNa: na,
    glucose,
    isHyperglycemic: true,
  };
}

export function calculatePao2Fio2Ratio(pao2: number | null, fio2Percent: number | null): DerivedCalcs['pao2Fio2'] {
  if (pao2 === null || fio2Percent === null || isNaN(pao2) || isNaN(fio2Percent) || fio2Percent <= 0) {
    return { ratio: null, pao2, fio2Percent, ardsClass: null, ardsSeverity: null };
  }

  // Se FiO2 for passada como fração (ex: 0.5 ao invés de 50), converte
  const fio2Decimal = fio2Percent > 1 ? fio2Percent / 100 : fio2Percent;
  const ratio = Math.round(pao2 / fio2Decimal);

  let ardsClass: DerivedCalcs['pao2Fio2']['ardsClass'] = null;
  let ardsSeverity: DerivedCalcs['pao2Fio2']['ardsSeverity'] = null;

  if (ratio <= 100) {
    ardsClass = 'Grave (≤ 100)';
    ardsSeverity = 'severe';
  } else if (ratio <= 200) {
    ardsClass = 'Moderada (101-200)';
    ardsSeverity = 'moderate';
  } else if (ratio <= 300) {
    ardsClass = 'Leve (201-300)';
    ardsSeverity = 'mild';
  } else {
    ardsClass = 'Sem SDRA (>300)';
    ardsSeverity = 'normal';
  }

  return {
    ratio,
    pao2,
    fio2Percent: fio2Decimal * 100,
    ardsClass,
    ardsSeverity,
  };
}

export function calculateEgfrCkdEpi(creatinine: number | null, age = 60, isFemale = false): DerivedCalcs['egfrCkdEpi'] {
  if (creatinine === null || creatinine <= 0 || isNaN(creatinine)) {
    return { value: null, interpretation: null };
  }

  // CKD-EPI 2021 Formula
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const sexFactor = isFemale ? 1.012 : 1.0;

  const scrOverKappa = creatinine / kappa;
  const minPart = Math.min(scrOverKappa, 1) ** alpha;
  const maxPart = Math.max(scrOverKappa, 1) ** -1.200;
  const agePart = 0.9938 ** age;

  const egfr = Math.round(142 * minPart * maxPart * agePart * sexFactor);

  let interpretation = '';
  if (egfr >= 90) interpretation = 'G1 - Função Renal Normal (≥90 mL/min/1.73m²)';
  else if (egfr >= 60) interpretation = 'G2 - Perda Leve (60-89 mL/min/1.73m²)';
  else if (egfr >= 45) interpretation = 'G3a - Perda Leve-Moderada (45-59 mL/min/1.73m²)';
  else if (egfr >= 30) interpretation = 'G3b - Perda Moderada-Grave (30-44 mL/min/1.73m²)';
  else if (egfr >= 15) interpretation = 'G4 - Perda Grave (15-29 mL/min/1.73m²) - Ajustar Doses';
  else interpretation = 'G5 - Falência Renal (<15 mL/min/1.73m²) - Risco Diálise';

  return { value: egfr, interpretation };
}

export function calculateAnionGap(
  na: number | null,
  cl: number | null,
  hco3: number | null,
  albumin: number | null = 4.0
): DerivedCalcs['anionGap'] {
  if (na === null || cl === null || hco3 === null) {
    return { value: null, correctedValue: null, deltaRatio: null, interpretation: null };
  }

  const gap = na - (cl + hco3);
  const correctedGap = albumin !== null ? gap + 0.25 * (4.0 - albumin) : gap;

  // Delta Ratio = (Anion Gap - 12) / (24 - HCO3)
  let deltaRatio: number | null = null;
  if (hco3 < 24) {
    deltaRatio = Number(((gap - 12) / (24 - hco3)).toFixed(2));
  }

  let interpretation = '';
  if (gap > 12) {
    interpretation = 'Acidose Metabólica com Anion Gap Elevado (HAGMA)';
  } else if (gap >= 8) {
    interpretation = 'Anion Gap Normal (8-12 mEq/L)';
  } else {
    interpretation = 'Anion Gap Baixo (<8 mEq/L)';
  }

  return {
    value: Number(gap.toFixed(1)),
    correctedValue: Number(correctedGap.toFixed(1)),
    deltaRatio,
    interpretation,
  };
}

export function calculateFreeWaterDeficit(na: number | null, weightKg = 70, isFemale = false): DerivedCalcs['freeWaterDeficit'] {
  if (na === null || na <= 140) {
    return { liters: null };
  }

  const tbwFactor = isFemale ? 0.5 : 0.6;
  const tbw = weightKg * tbwFactor;
  const deficit = tbw * (na / 140 - 1);

  return { liters: Number(deficit.toFixed(1)) };
}

/**
 * Escaneia a lista de exames extraídos e gera alertas de pânico imediatos
 */
export function scanCriticalAlerts(parsedItems: ParsedLabItem[]): CriticalAlert[] {
  const alerts: CriticalAlert[] = [];

  for (const item of parsedItems) {
    const val = item.numericValue;
    if (val === null || isNaN(val)) continue;

    const nameUpper = item.name.toUpperCase();

    // 1. Potássio (K+) < 2.8 ou > 6.0 mEq/L
    if (nameUpper.includes('K+') || nameUpper.includes('POTÁSSIO') || nameUpper.includes('POTASSIO')) {
      if (val < 2.8) {
        alerts.push({
          id: 'k_low',
          paramName: 'Potássio (K+)',
          symbol: 'K+',
          value: val,
          unit: 'mEq/L',
          threshold: '< 2.8 mEq/L',
          message: 'HIPOKALEMIA GRAVE! Risco iminente de arritmias cardíacas e parada em FV/TV.',
          level: 'critical',
        });
      } else if (val > 6.0) {
        alerts.push({
          id: 'k_high',
          paramName: 'Potássio (K+)',
          symbol: 'K+',
          value: val,
          unit: 'mEq/L',
          threshold: '> 6.0 mEq/L',
          message: 'HIPERKALEMIA CRÍTICA! Risco de ondas T picudadas, bloqueio A-V e assistolia.',
          level: 'critical',
        });
      }
    }

    // 2. Hemoglobina (Hb) < 7.0 g/dL
    if (nameUpper === 'HB' || nameUpper.includes('HEMOGLOBINA') || nameUpper === '#HB') {
      if (val < 7.0) {
        alerts.push({
          id: 'hb_low',
          paramName: 'Hemoglobina (Hb)',
          symbol: 'Hb',
          value: val,
          unit: 'g/dL',
          threshold: '< 7.0 g/dL',
          message: 'ANEMIA SEVERA / VALOR DE PÂNICO! Indicação formal de hemotransfusão (CH).',
          level: 'critical',
        });
      }
    }

    // 3. Lactato > 4.0 mmol/L
    if (nameUpper.includes('LACTATO') || nameUpper.includes('LAC')) {
      if (val > 4.0) {
        alerts.push({
          id: 'lactate_high',
          paramName: 'Lactato Sérico',
          symbol: 'Lactato',
          value: val,
          unit: 'mmol/L',
          threshold: '> 4.0 mmol/L',
          message: 'HIPERLACTATEMIA GRAVE / CHOQUE SÉPTICO! Hipoperfusão tecidual severa.',
          level: 'critical',
        });
      }
    }

    // 4. Plaquetas < 20.000 /mm³ (ou < 20 no formato em milhares)
    if (nameUpper.includes('PLAQ') || nameUpper.includes('PLAQUETAS')) {
      // Trata se veio como 15.000 ou como 15
      const realPlaq = val < 1000 ? val * 1000 : val;
      if (realPlaq < 20000) {
        alerts.push({
          id: 'plaq_low',
          paramName: 'Plaquetas',
          symbol: 'PLAQ',
          value: realPlaq,
          unit: '/mm³',
          threshold: '< 20.000 /mm³',
          message: 'PLAQUETOPENIA SEVERA! Risco alto de sangramento espontâneo ou SNC.',
          level: 'critical',
        });
      }
    }
  }

  return alerts;
}

/**
 * Extrai valores laboratoriais brutos para alimentar os cálculos
 */
export function extractValuesForCalculators(items: ParsedLabItem[]) {
  let na: number | null = null;
  let glucose: number | null = null;
  let pao2: number | null = null;
  let fio2: number | null = null;
  let cre: number | null = null;
  let cl: number | null = null;
  let hco3: number | null = null;

  for (const item of items) {
    const name = item.name.toUpperCase();
    const val = item.numericValue;
    if (val === null || isNaN(val)) continue;

    if (name.includes('NA+') || name.includes('SÓDIO') || name.includes('SODIO')) na = val;
    if (name.includes('GLI') || name.includes('GLICOSE')) glucose = val;
    if (name.includes('PO2') || name.includes('PAO2')) pao2 = val;
    if (name.includes('FIO2')) fio2 = val;
    if (name.includes('CRE') || name.includes('CREATININA')) cre = val;
    if (name.includes('CL-') || name.includes('CLORO')) cl = val;
    if (name.includes('HCO3') || name.includes('BICARBONATO')) hco3 = val;
  }

  return { na, glucose, pao2, fio2, cre, cl, hco3 };
}
