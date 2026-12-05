/**
 * Utilitários de Exportação: WhatsApp, Download TXT, Impressão/PDF e Cópia 1-Clique
 */

export function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  } else {
    return Promise.resolve(fallbackCopy(text));
  }
}

function fallbackCopy(text: string): boolean {
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error('Fallback copy failed:', err);
    return false;
  }
}

export function exportToWhatsApp(text: string): void {
  if (!text) return;
  const encodedText = encodeURIComponent(`*Plantonário Labs AI — Resumo de Plantão*\n\n${text}`);
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
  window.open(whatsappUrl, '_blank');
}

export function downloadAsTxtFile(text: string, filename = 'resumo-plantonario.txt'): void {
  if (!text) return;
  const element = document.createElement('a');
  const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

export function triggerPrintWindow(): void {
  window.print();
}
