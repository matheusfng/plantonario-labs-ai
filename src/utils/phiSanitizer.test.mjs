// Rodar: npm test  (node --experimental-strip-types). Todos os dados são fictícios.
import assert from 'node:assert/strict';
import { sanitizePHI } from './phiSanitizer.ts';

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };
const s = t => sanitizePHI(t).sanitizedText;

test('nome sem rótulo não passa para a IA', () => {
  const r = s('João da Silva Souza, 67a, leito 12. Cr 2,1');
  assert.ok(!r.includes('João') && !r.includes('Souza'), r);
  assert.ok(r.includes('Cr 2,1'), r);
  assert.ok(!r.includes('leito 12'), r);
});

test('"Paciente estável" não é apagado', () => {
  const r = s('Paciente estável, sem DVA. Hb 9,8');
  assert.equal(r, 'Paciente estável, sem DVA. Hb 9,8');
});

test('nome com rótulo sai, exame que vem depois fica', () => {
  const r = s('Nome: MARIA APARECIDA DOS SANTOS Cr 1,2 K 5,1');
  assert.ok(!r.includes('MARIA') && !r.includes('SANTOS'), r);
  assert.ok(r.includes('Cr 1,2 K 5,1'), r);
});

test('"Dra. Ana pediu TC" mantém a frase e tira só o nome', () => {
  const r = s('Dra. Ana pediu TC');
  assert.ok(!r.includes('Ana'), r);
  assert.ok(r.includes('pediu TC'), r);
});

test('CPF, RG, prontuário, leito, DN e CRM saem', () => {
  const r = s('CPF: 123.456.789-00, RG: 12.345.678-9, PRONT: 987654, LEITO: 104-A, DN: 12/05/1965, CRM 123456/SP');
  for (const x of ['123.456.789-00', '12.345.678-9', '987654', '104-A', '12/05/1965', '123456']) assert.ok(!r.includes(x), `${x} em ${r}`);
});

test('telefone e e-mail saem', () => {
  const r = s('Contato (19) 99876-5432, ana@example.com');
  assert.ok(!r.includes('99876') && !r.includes('ana@example.com'), r);
});

test('laudo completo fictício: valores de exame continuam iguais', () => {
  const laudo = [
    'PACIENTE: José Pereira Lima, LEITO: 7, PRONT: 445566',
    'HB: 7,4 g/dL',
    'LEUCOCITOS: 38.880 /mm³',
    'PLAQUETAS: 521.000 /mm³',
    'CREATININA: 0,22 mg/dL',
    'POTÁSSIO: 2,6 mEq/L',
    'GASOMETRIA ARTERIAL: PH 7,28 // PCO2 30 // PO2 70 // HCO3 14 // BE -8',
    '26/07: TC Tórax: opacidade em vidro fosco bilateral.',
    '25/07: Hemocultura 1/2: cocos Gram-positivos (parcial).',
  ].join('\n');
  const r = s(laudo);
  assert.ok(!r.includes('José') && !r.includes('445566'), r);
  for (const v of ['HB: 7,4', '38.880', '521.000', '0,22', '2,6', 'PH 7,28', 'PCO2 30', 'TC Tórax', 'Hemocultura 1/2']) {
    assert.ok(r.includes(v), `perdeu "${v}":\n${r}`);
  }
});

console.log(`\n${passed} testes passaram`);
