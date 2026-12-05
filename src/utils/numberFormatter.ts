/**
 * Utilitários para formatação e conversão de números no padrão brasileiro (PT-BR)
 */

export function formatBrNumber(val: number | null | undefined, decimals = 1): string {
  if (val === null || val === undefined || isNaN(val)) return '-';
  
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function parseBrNumber(raw: string | undefined | null): number | null {
  if (!raw) return null;

  // Remove espaços
  let clean = raw.trim();

  // Se o número tem ponto como milhar e vírgula como decimal (ex: 38.880 ou 7,4)
  if (clean.includes(',') && clean.includes('.')) {
    // Ex: 1.500,50 -> 1500.50
    clean = clean.replace(/\./g, '').replace(',', '.');
  } else if (clean.includes(',')) {
    // Ex: 7,4 -> 7.4
    clean = clean.replace(',', '.');
  } else if (clean.includes('.')) {
    // Pode ser milhar sem decimal (ex: 38.880) ou decimal sem vírgula (ex: 7.4)
    // Se tem mais de 3 dígitos após o ponto (ex: 38.880), assume milhar
    const parts = clean.split('.');
    if (parts.length > 1 && parts[parts.length - 1].length === 3) {
      clean = clean.replace(/\./g, '');
    }
  }

  // Remove qualquer caracter não numérico ou ponto
  const match = clean.match(/-?\d+(\.\d+)?/);
  if (!match) return null;

  const num = parseFloat(match[0]);
  return isNaN(num) ? null : num;
}
