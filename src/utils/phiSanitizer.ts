/**
 * Sanitizador de PHI (Protected Health Information) e dados pessoais conforme LGPD.
 * Remove automaticamente Nomes, CPFs, RGs, Prontuários, Leitos, CRMs e Contatos.
 */

export interface SanitizationResult {
  sanitizedText: string;
  removedItemsCount: number;
  details: string[];
}

export function sanitizePHI(rawText: string): SanitizationResult {
  if (!rawText) {
    return { sanitizedText: '', removedItemsCount: 0, details: [] };
  }

  let text = rawText;
  let count = 0;
  const details: string[] = [];

  // 1. CPFs (000.000.000-00 ou 00000000000)
  const cpfRegex = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g;
  text = text.replace(cpfRegex, () => {
    count++;
    details.push('CPF removido');
    return '[CPF PROTEGIDO LGPD]';
  });

  // 2. RGs
  const rgRegex = /\b(RG|R\.G\.?)\s*:?\s*\d{1,2}\.?\d{3}\.?\d{3}-?[\dX]\b/gi;
  text = text.replace(rgRegex, () => {
    count++;
    details.push('RG removido');
    return '[RG PROTEGIDO LGPD]';
  });

  // 3. Nomes de Pacientes
  const nameLabelsRegex = /\b(PACIENTE|NOME DO PACIENTE|NOME|PATIENT)\s*:?\s*([A-ZÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇKWY\s]{3,40})/gi;
  text = text.replace(nameLabelsRegex, (_match, p1) => {
    count++;
    details.push('Nome de paciente removido');
    return `${p1}: [NOME DO PACIENTE PROTEGIDO LGPD]`;
  });

  // 4. Prontuários / Registro Geral Hospitalar
  const prontuariosRegex = /\b(PRONTUÁRIO|PRONTUARIO|PRONT|REGISTRO|RH|RGH|PEP)\s*:?\s*#?\d{3,12}\b/gi;
  text = text.replace(prontuariosRegex, () => {
    count++;
    details.push('Prontuário/Registro removido');
    return '[PRONTUÁRIO PROTEGIDO LGPD]';
  });

  // 5. Leitos e Acomodações
  const bedRegex = /\b(LEITO|LEITO\/BOX|APTO|ENFERMARIA|UTI-L)\s*:?\s*[A-Z0-9\-\.]+/gi;
  text = text.replace(bedRegex, () => {
    count++;
    details.push('Identificação de Leito removida');
    return '[LEITO PROTEGIDO LGPD]';
  });

  // 6. Data de Nascimento
  const dnRegex = /\b(NASCIMENTO|DN|DT\.?\s*NASC\.?|DATA DE NASC\.?)\s*:?\s*\d{1,2}[\/\.-]\d{1,2}[\/\.-]\d{2,4}\b/gi;
  text = text.replace(dnRegex, () => {
    count++;
    details.push('Data de nascimento removida');
    return '[DN PROTEGIDO LGPD]';
  });

  // 7. CRMs e Médicos Solicitantes
  const crmRegex = /\b(CRM|MÉDICO|DR\.|DRA\.)\s*:?\s*[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇ\s]+\s*(-?\s*CRM\s*:?\s*\d{3,7}\/?[A-Z]{0,2})?/gi;
  text = text.replace(crmRegex, (match) => {
    if (match.toLowerCase().includes('crm') || match.toLowerCase().includes('dr')) {
      count++;
      details.push('CRM/Nome do médico removido');
      return '[MÉDICO/CRM PROTEGIDO]';
    }
    return match;
  });

  // 8. E-mails e Telefones
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  text = text.replace(emailRegex, () => {
    count++;
    details.push('E-mail removido');
    return '[EMAIL PROTEGIDO]';
  });

  const phoneRegex = /\b(\(?\d{2}\)?\s*)?(9?\d{4}[-\s]?\d{4})\b/g;
  text = text.replace(phoneRegex, () => {
    count++;
    details.push('Telefone removido');
    return '[TELEFONE PROTEGIDO]';
  });

  // 9. Prevenção de Injeção de Script / Escape HTML
  text = escapeHtml(text);

  return {
    sanitizedText: text,
    removedItemsCount: count,
    details: Array.from(new Set(details)),
  };
}

export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
