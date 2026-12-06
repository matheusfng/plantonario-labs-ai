# Plantonário Labs AI

**[Português](#pt) · [English](#en)**

![Plantonário com um caso fictício de demonstração](docs/tela-inicial.png)

<a id="pt"></a>
## Português

Sou o Plantonário. Pego o texto dos laudos de laboratório e de imagem que você copia do prontuário eletrônico e devolvo tudo organizado para a passagem de plantão. Fui criado por um médico plantonista de UTI para acabar com a cópia manual de exame por exame.

> **Ainda sou um projeto.** Estou em desenvolvimento e nunca fui lançado. Sou uma ferramenta de apoio: todo texto que eu gero precisa ser revisado pelo médico.

### O que eu faço

- **Cole os laudos** do prontuário (MV, Tasy, Epimed) e, se quiser, culturas, imagens e pareceres por data.
- **Dois formatos de saída:** passagem rápida em uma linha ou evolução por sistemas (SOAP).
- **Marco com `#`** os resultados alterados e ordeno culturas e imagens por data.
- **Alertas de valores críticos,** como potássio e lactato muito alterados.
- **Cálculos automáticos:** sódio corrigido pela glicose, eGFR (CKD-EPI 2021) e déficit de água livre, além de um simulador de fórmulas de UTI.
- **Proteção dos dados do paciente:** antes de qualquer envio, removo nome, CPF, RG, prontuário, leito, CRM e telefone. Como nenhum filtro acha todo nome, mostro uma prévia do texto exato que vai para a IA, com o que foi removido destacado. Só envio depois que você confirma.
- **Modo local:** dá para processar tudo no navegador, sem IA e sem rede.
- **Compartilhar:** copiar com um clique, enviar no WhatsApp, baixar TXT ou imprimir/PDF.

### Como rodar

```bash
npm install
npm run dev
npm test
```

Para usar a IA, coloque `GEMINI_API_KEY` num arquivo `.env` local (nunca envie esse arquivo para o GitHub) ou informe sua própria chave nas configurações. Sem IA, uso o modo local.

**Tecnologia:** React, TypeScript, Gemini (`@google/genai`) e servidor Node.

**Dados:** este repositório tem só código. O caso que aparece no print é fictício, de demonstração.

---

<a id="en"></a>
## English

I am Plantonário. I take the lab and imaging report text you copy from the electronic health record and give it back organized for shift handover. I was built by an ICU physician who works on-call shifts to end copying results one by one.

> **I am still a project.** I am in development and have never been launched. I am a support tool: every text I produce must be reviewed by the physician.

### What I do

- **Paste the reports** from the health record (MV, Tasy, Epimed) and, if you want, cultures, imaging and consult notes by date.
- **Two output formats:** one-line quick handover or a progress note by systems (SOAP).
- **I mark abnormal results with `#`** and sort cultures and imaging by date.
- **Critical value alerts,** such as very abnormal potassium and lactate.
- **Automatic calculations:** glucose-corrected sodium, eGFR (CKD-EPI 2021) and free water deficit, plus an ICU formula simulator.
- **Patient data protection:** before anything is sent, I remove name, CPF, RG, chart number, bed, CRM and phone. Because no filter catches every name, I show a preview of the exact text that goes to the AI, with what was removed highlighted. I only send after you confirm.
- **Local mode:** you can process everything in the browser, with no AI and no network.
- **Share:** one-click copy, send on WhatsApp, download TXT or print/PDF.

### How to run

```bash
npm install
npm run dev
npm test
```

To use the AI, put `GEMINI_API_KEY` in a local `.env` file (never push that file to GitHub) or enter your own key in the settings. Without AI, I use local mode.

**Stack:** React, TypeScript, Gemini (`@google/genai`) and a Node server.

**Data:** this repository holds code only. The case in the screenshot is fictional demo data.

---

Matheus Fachini Nascimento · médico plantonista de UTI / ICU physician (on-call shifts) · CMO | FNG Medical
