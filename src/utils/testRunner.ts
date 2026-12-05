import { calculateCorrectedSodium, calculatePao2Fio2Ratio, scanCriticalAlerts } from './clinicalCalculators';
import { processLocalRegex } from './localRegexParser';
import { sanitizePHI } from './phiSanitizer';

export interface TestResultItem {
  id: number;
  suite: string;
  description: string;
  passed: boolean;
  actual: string;
  expected: string;
}

export function runAutomatedTestSuite(): {
  total: number;
  passed: number;
  failed: number;
  results: TestResultItem[];
} {
  const results: TestResultItem[] = [];
  let testId = 1;

  const assert = (suite: string, description: string, condition: boolean, actual: any, expected: any) => {
    results.push({
      id: testId++,
      suite,
      description,
      passed: condition,
      actual: String(actual),
      expected: String(expected),
    });
  };

  // Suíte 1: Sanitização PHI / LGPD
  const rawPatient = 'PACIENTE: João da Silva, CPF: 123.456.789-00, LEITO: 104-A, DN: 12/05/1965, PRONT: 987654';
  const sanitized = sanitizePHI(rawPatient);
  assert('PHI LGPD', 'Remoção de CPF', !sanitized.sanitizedText.includes('123.456.789-00'), 'CPF removido', 'Sem CPF exposto');
  assert('PHI LGPD', 'Remoção de Nome de Paciente', !sanitized.sanitizedText.includes('João da Silva'), 'Nome sanitizado', 'Sem Nome exposto');
  assert('PHI LGPD', 'Remoção de Leito', !sanitized.sanitizedText.includes('104-A'), 'Leito sanitizado', 'Sem Leito exposto');
  assert('PHI LGPD', 'Remoção de Prontuário', !sanitized.sanitizedText.includes('987654'), 'Prontuário sanitizado', 'Sem Prontuário exposto');

  // Suíte 2: Sódio Corrigido na Hiperglicemia
  const corr1 = calculateCorrectedSodium(135, 300); // 135 + 0.016*(200) = 138.2
  assert('Cálculo Sódio Corrigido', 'Na 135 com Glicose 300 mg/dL', corr1.value === 138.2, corr1.value, 138.2);

  const corr2 = calculateCorrectedSodium(140, 90); // Normal sem hiperglicemia
  assert('Cálculo Sódio Corrigido', 'Na 140 com Glicose normal (90 mg/dL)', corr2.value === 140, corr2.value, 140);

  // Suíte 3: Relação PaO2 / FiO2
  const pf1 = calculatePao2Fio2Ratio(70, 50); // 70 / 0.5 = 140 (SDRA Moderada)
  assert('Relação PaO2/FiO2', 'PaO2 70, FiO2 50% -> P/F 140', pf1.ratio === 140, pf1.ratio, 140);
  assert('Relação PaO2/FiO2', 'Classificação SDRA Moderada', pf1.ardsSeverity === 'moderate', pf1.ardsSeverity, 'moderate');

  const pf2 = calculatePao2Fio2Ratio(50, 60); // 50 / 0.6 = 83 (SDRA Grave)
  assert('Relação PaO2/FiO2', 'PaO2 50, FiO2 60% -> P/F 83 (Grave)', pf2.ardsSeverity === 'severe', pf2.ardsSeverity, 'severe');

  // Suíte 4: Local Regex Parser & Cerquilha (#) para alterados
  const mockLabText = `
    HB: 7,4
    LEUCO: 38.880
    UREIA: 27
    CREATININA: 0,22
    NA: 148,7
    K: 2,6
  `;
  const regexResult = processLocalRegex(mockLabText);

  assert('Local Regex Parser', 'Marcação de #HB (Hb 7,4 alterado)', regexResult.labsLine.includes('#HB'), 'Contém #HB', 'true');
  assert('Local Regex Parser', 'Manutenção sem # em URE (Ureia 27 normal)', regexResult.labsLine.includes('URE (27)'), 'Contém URE (27)', 'true');
  assert('Local Regex Parser', 'Marcação de #LEUCO (Leuco 38.880 alterado)', regexResult.labsLine.includes('#LEUCO'), 'Contém #LEUCO', 'true');
  assert('Local Regex Parser', 'Marcação de #K+ (K+ 2,6 alterado)', regexResult.labsLine.includes('#K+'), 'Contém #K+', 'true');

  // Suíte 5: Banner de Alerta Crítico
  const panicItems = [
    { name: 'K+', value: '2,6', numericValue: 2.6, isAltered: true },
    { name: 'HB', value: '6,5', numericValue: 6.5, isAltered: true },
    { name: 'LACTATO', value: '5,2', numericValue: 5.2, isAltered: true },
    { name: 'PLAQ', value: '15.000', numericValue: 15000, isAltered: true },
  ];
  const alerts = scanCriticalAlerts(panicItems);
  assert('Alertas Críticos', 'Hipokalemia < 2.8', alerts.some((a) => a.id === 'k_low'), 'Detectado', 'true');
  assert('Alertas Críticos', 'Anemia Severa Hb < 7.0', alerts.some((a) => a.id === 'hb_low'), 'Detectado', 'true');
  assert('Alertas Críticos', 'Lactato Sérico > 4.0', alerts.some((a) => a.id === 'lactate_high'), 'Detectado', 'true');
  assert('Alertas Críticos', 'Plaquetopenia Severa < 20.000', alerts.some((a) => a.id === 'plaq_low'), 'Detectado', 'true');

  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;

  return {
    total: results.length,
    passed: passedCount,
    failed: failedCount,
    results,
  };
}
