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

  // 3. Nomes com rótulo ("Paciente:", "Nome:"). Exige dois-pontos, para não
  //    apagar frases clínicas como "Paciente estável". Para no primeiro termo
  //    clínico, número ou pontuação, para não engolir exames ("Cr 1,2").
  const nameLabelsRegex = /\b(NOME DO PACIENTE|PACIENTE|NOME|PATIENT)\s*:\s*/gi;
  text = text.replace(nameLabelsRegex, (m) => m + '\u0000');
  text = text.replace(/\u0000([^\n,;:\d]*)/g, (_m, rest: string) => {
    const words = rest.split(/(\s+)/);
    let taken = '';
    let nameWords = 0;
    let i = 0;
    for (; i < words.length; i++) {
      const w = words[i];
      if (/^\s+$/.test(w) || w === '') { taken += w; continue; }
      const bare = w.replace(/[.()]/g, '');
      if (!/^[A-Za-zÀ-ÖØ-öø-ÿ'-]+$/.test(bare)) break;
      if (isClinicalTerm(bare)) break;
      if (nameWords >= 8) break;
      nameWords++;
      taken += w;
    }
    if (nameWords === 0) return rest;
    count++;
    details.push('Nome de paciente removido');
    const trailingSpace = taken.match(/\s*$/)?.[0] ?? '';
    return '[NOME DO PACIENTE PROTEGIDO LGPD]' + trailingSpace + words.slice(i).join('');
  });

  // 4. Prontuários / Registro Geral Hospitalar
  const prontuariosRegex = /\b(PRONTUÁRIO|PRONTUARIO|PRONT|REGISTRO|RGH|PEP)\s*:?\s*#?\d{3,12}\b/gi;
  text = text.replace(prontuariosRegex, () => {
    count++;
    details.push('Prontuário/Registro removido');
    return '[PRONTUÁRIO PROTEGIDO LGPD]';
  });

  // 5. Leitos e acomodações (exige um número na identificação)
  const bedRegex = /\b(LEITO|BOX|APTO|QUARTO)\s*:?\s*[A-Z]?\d[A-Z0-9\-]*/gi;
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

  // 7. CRM e nome de médico ("Dr. Fulano", "Dra. Fulana Silva")
  const crmRegex = /\bCRM\s*[-:\/]?\s*[A-Z]{0,2}\s*\d{3,7}(\/[A-Z]{2})?/gi;
  text = text.replace(crmRegex, () => {
    count++;
    details.push('CRM removido');
    return '[CRM PROTEGIDO]';
  });
  const doctorRegex = /\b(Dr|Dra|DR|DRA)\.?\s+((?:[A-ZÀ-Ö][A-Za-zÀ-ÖØ-öø-ÿ'-]+)(?:\s+(?:da|de|do|das|dos|e|[A-ZÀ-Ö][A-Za-zÀ-ÖØ-öø-ÿ'-]+))*)/g;
  text = text.replace(doctorRegex, (_m, title: string) => {
    count++;
    details.push('Nome do médico removido');
    return `${title}. [MÉDICO PROTEGIDO]`;
  });

  // 7b. Possível nome SEM rótulo: duas ou mais palavras seguidas com inicial
  //     maiúscula (ex.: "João da Silva Souza") que não sejam termos clínicos.
  //     Pode marcar algo que não é nome; por isso o app mostra a prévia antes
  //     de enviar à IA.
  const unlabeledNameRegex = /\b([A-ZÀ-Ö][a-zà-öø-ÿ'-]+)((?:\s+(?:da|de|do|das|dos|e)?\s*[A-ZÀ-Ö][a-zà-öø-ÿ'-]+)+)/g;
  text = text.replace(unlabeledNameRegex, (match: string) => {
    const words = match.split(/\s+/).filter(w => !/^(da|de|do|das|dos|e)$/.test(w));
    if (words.length < 2) return match;
    if (words.some(w => isClinicalTerm(w))) return match;
    count++;
    details.push('Possível nome sem rótulo marcado');
    return '[NOME? PROTEGIDO]';
  });

  // 8. E-mails e Telefones
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  text = text.replace(emailRegex, () => {
    count++;
    details.push('E-mail removido');
    return '[EMAIL PROTEGIDO]';
  });

  const phoneRegex = /(?<!\d|\d[.,])(\(?\d{2}\)?\s*)?(9?\d{4}[-\s]?\d{4})(?!\d|[.,]\d)/g;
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

// Termos clínicos e de laudo que nunca são tratados como nome.
const CLINICAL_TERMS = new Set([
  'paciente','estavel','estável','grave','sem','com','em','uso','de','dva','hb','ht','cr','ur','na','k','mg','ca','p','cl',
  'pcr','vhs','tgo','tgp','ggt','fa','bt','bd','bi','inr','ttpa','tap','rni','lactato','gaso','gasometria','ph','pco2','po2',
  'hco3','be','sato2','fio2','leuco','leucocitos','leucócitos','plaquetas','creatinina','ureia','uréia','sodio','sódio',
  'potassio','potássio','magnesio','magnésio','calcio','cálcio','fosforo','fósforo','glicose','albumina','troponina',
  'hemocultura','urocultura','cultura','swab','nasal','tc','rx','usg','eco','ecg','tórax','torax','abdome','cranio','crânio',
  'covid','influenza','gram','cocos','bacilos','positivos','negativos','reagente','não','nao','laudo','laboratorial',
  'sistema','mv','data','hora','uti','enfermaria','pronto','socorro','hospital','santa','casa','clinica','clínica',
  'sepse','choque','septico','séptico','pneumonia','ira','irc','dpoc','icc','avc','iam','tep','tvp','has','dm',
  'noradrenalina','vasopressina','dobutamina','meropenem','vancomicina','piperacilina','tazobactam','ceftriaxona',
  'antibiotico','antibiótico','parcial','final','resultado','exame','exames','valor','referencia','referência',
  'bastoes','bastões','segmentados','linfocitos','linfócitos','proteina','proteína','reativa','ionico','iônico',
  'opacidade','vidro','fosco','consolidacao','consolidação','basal','direita','esquerda','bilateral','nova','coleta',
  'contaminacao','contaminação','provavel','provável','sugerida','ag','dr','dra','sus','cti','ps','pa','fc','fr','sat',
  'janeiro','fevereiro','março','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro',
  'segunda','terça','terca','quarta','quinta','sexta','sábado','sabado','domingo','hoje','ontem','evolução','evolucao',
]);

export function isClinicalTerm(word: string): boolean {
  return CLINICAL_TERMS.has(word.toLowerCase());
}
