# Plantonario Labs AI

Helps organize ICU lab and imaging text into a clean shift note, with privacy built in.

## What it does

- Removes identifiers before any processing: names, CPF, RG, bed numbers, chart numbers, CRM (`phiSanitizer.ts`).
- Hybrid engine: Gemini (`@google/genai`) with a local regex fallback when AI is off.
- Marks altered results with `#` and orders cultures and imaging by date.

**Stack:** React, TypeScript, Node server route `/api/gemini/analyze`.

**Privacy:** This repo contains code only. No patient data. Use fictional examples when testing.

**Author:** Matheus Fachini Nascimento.
