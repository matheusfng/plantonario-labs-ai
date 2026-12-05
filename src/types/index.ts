export interface ParsedLabItem {
  name: string;
  value: string;
  numericValue: number | null;
  unit?: string;
  isAltered: boolean;
  refRange?: string;
}

export interface CultureResult {
  date: string; // DD/MM
  examName: string;
  result: string;
}

export interface DerivedCalcs {
  correctedSodium: {
    value: number | null;
    measuredNa: number | null;
    glucose: number | null;
    isHyperglycemic: boolean;
  };
  pao2Fio2: {
    ratio: number | null;
    pao2: number | null;
    fio2Percent: number | null;
    ardsClass: 'Leve (201-300)' | 'Moderada (101-200)' | 'Grave (≤ 100)' | 'Sem SDRA (>300)' | null;
    ardsSeverity: 'mild' | 'moderate' | 'severe' | 'normal' | null;
  };
  egfrCkdEpi: {
    value: number | null;
    interpretation: string | null;
  };
  anionGap: {
    value: number | null;
    correctedValue: number | null;
    deltaRatio: number | null;
    interpretation: string | null;
  };
  freeWaterDeficit: {
    liters: number | null;
  };
}

export interface CriticalAlert {
  id: string;
  paramName: string;
  symbol: string;
  value: number;
  unit: string;
  threshold: string;
  message: string;
  level: 'critical' | 'danger';
}

export interface UserSession {
  isAuthenticated: boolean;
  doctorName: string;
  doctorEmail: string;
  avatarUrl: string;
  crm?: string;
  specialty?: string;
}

export interface AppSettings {
  geminiApiKey: string;
  modelChoice: 'gemini-3.6-flash' | 'gemini-2.5-flash' | 'gemini-1.5-flash';
  isOfflineMode: boolean;
  autoSanitizePHI: boolean;
  customHeaderTitle: string;
}

export interface ProcessResult {
  formattedOutput: string; // Passagem Rápida
  systemsOutput: string; // SOAP por Sistemas
  labsLine: string;
  culturesBlock: string;
  alteredExamsCount: number;
  totalExamsCount: number;
  criticalAlerts: CriticalAlert[];
  derivedCalcs: DerivedCalcs;
  sanitizedTextCount: number;
  engineUsed: 'gemini' | 'local_regex' | 'gemini_custom_key';
  timestamp: string;
}

export interface SampleCase {
  id: string;
  title: string;
  description: string;
  rawText: string;
}
