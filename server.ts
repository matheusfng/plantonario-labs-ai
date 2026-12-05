import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Route: Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "Plantonário Labs AI" });
  });

  // API Route: Analyze Labs with Gemini
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const { rawText, customApiKey, modelChoice } = req.body;

      if (!rawText || typeof rawText !== "string") {
        return res.status(400).json({ error: "Texto do exame não fornecido." });
      }

      const apiKey = customApiKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(401).json({
          error: "Chave da API do Google Gemini não encontrada. Configure no Modal de Configurações ou nas variáveis de ambiente.",
          fallbackAvailable: true
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Default model: gemini-3.6-flash or specified model
      const model = modelChoice || "gemini-3.6-flash";

      const systemInstruction = `Você é um assistente médico especialista em análise e formatação de exames laboratoriais e de imagem para passagem de plantão em UTI e enfermarias.
Sua missão é extrair dados de laudos brutos e gerar um resumo estritamente formatado.

REGRAS DE FORMATAÇÃO OBRIGATÓRIAS DO OUTPUT:
1. Identifique todos os exames laboratoriais e compare com os valores de referência normais para adultos:
   - Se o valor estiver ALTERADO (fora do intervalo normal), adicione obrigatoriamente uma cerquilha '#' antes do nome do exame (ex: #HB (7,4), #LEUCO (38.880), #CRE (0,22)).
   - Se o valor estiver NORMAL, mantenha sem o '#' (ex: URE (27), NA+ (140,6)).
   - Separe cada exame por " // ".

2. Abaixo da linha dos exames laboratoriais, adicione uma quebra de linha dupla e liste todos os exames de Imagem, Culturas, Sorologias e RT-PCR organizados por DATA no formato cronológico:
   DD/MM: [Nome do Exame/Cultura]: [Resultado resumido]

3. Mantenha os números no padrão brasileiro (vírgula para decimais e ponto para milhares).

4. Não invente exames que não estejam no texto. Remova ruídos e cabeçalhos inúteis de sistemas PEP (MV, Tasy, Epimed).
5. Se houver gasometria, inclua pH, pCO2, pO2, HCO3, BE, SatO2, Lactato.`;

      const response = await ai.models.generateContent({
        model,
        contents: rawText,
        config: {
          systemInstruction,
          temperature: 0.1,
        },
      });

      const outputText = response.text || "";

      return res.json({
        success: true,
        output: outputText,
        modelUsed: model,
        engine: "gemini",
      });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      return res.status(500).json({
        error: err?.message || "Erro ao processar dados via Gemini AI.",
        fallbackAvailable: true,
      });
    }
  });

  // Serve Vite middleware in development or static dist in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: "0.0.0.0", port: PORT },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Plantonário Labs AI] Servidor rodando em http://localhost:${PORT}`);
  });
}

startServer();
