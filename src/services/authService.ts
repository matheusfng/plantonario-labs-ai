import { AppSettings, UserSession } from '../types';

const AUTH_STORAGE_KEY = 'plantonario_user_session_v1';
const SETTINGS_STORAGE_KEY = 'plantonario_app_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  geminiApiKey: '',
  modelChoice: 'gemini-3.6-flash',
  isOfflineMode: false,
  autoSanitizePHI: true,
  customHeaderTitle: 'Plantonário Labs AI',
};

export const DEFAULT_GUEST_SESSION: UserSession = {
  isAuthenticated: false,
  doctorName: 'Dr. Plantonista (Modo Visitante)',
  doctorEmail: 'medico@hospital.com.br',
  avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
  crm: '123456/SP',
  specialty: 'Medicina Intensiva / Emergência',
};

export function loadUserSession(): UserSession {
  try {
    const data = localStorage.getItem(AUTH_STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (err) {
    console.error('Error loading user session:', err);
  }
  return DEFAULT_GUEST_SESSION;
}

export function saveUserSession(session: UserSession): void {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch (err) {
    console.error('Error saving user session:', err);
  }
}

export function clearUserSession(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (err) {
    console.error('Error clearing session:', err);
  }
}

export function loadAppSettings(): AppSettings {
  try {
    const data = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (data) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    }
  } catch (err) {
    console.error('Error loading settings:', err);
  }
  return DEFAULT_SETTINGS;
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Error saving settings:', err);
  }
}
