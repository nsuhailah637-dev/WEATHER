import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.post('/api/ai-insight', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
        });
        return;
      }

      const {
        stationCode,
        stationName,
        region,
        language = 'en',
        summaryStats,
      } = req.body ?? {};

      if (!stationCode || !stationName || !summaryStats) {
        res.status(400).json({
          error: 'Missing required stationCode, stationName, or summaryStats.',
        });
        return;
      }

      const langInstruction =
        language === 'bm'
          ? 'Write the response strictly in natural, professional Bahasa Melayu (Malay) suitable for MetMalaysia meteorological analysts. Use IPU for Indeks Pencemaran Udara when referencing air quality.'
          : 'Write the response strictly in clear, concise English suitable for MetMalaysia meteorological analysts.';

      const prompt = `Analyze the 2021–2026 meteorological summary for Malaysian weather station ${stationCode} (${stationName}, ${region}):
${JSON.stringify(summaryStats, null, 2)}

Provide a concise 3–4 sentence analytical summary covering:
1. Multi-year temperature warming trajectory (°C/year or °C/decade) and mean range.
2. Monsoon rainfall seasonality (Northeast Monsoon Nov–Mar, Southwest Monsoon May–Sep, inter-monsoon peaks).
3. Most significant documented statistical anomalies (flood/rainfall surges, El Niño heatwaves, or transboundary haze API episodes).
Do not include bullet points, markdown headings, or disclaimers—just one tight, authoritative paragraph.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: `${langInstruction} Ground every figure strictly in the provided JSON summary without inventing numbers.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text?.trim();
      if (!text) {
        res.status(502).json({
          error: 'Gemini returned an empty response. Please try again.',
        });
        return;
      }

      res.json({
        text,
        model: 'gemini-4-hydrogen',
        generatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate AI insight.';
      const status =
        message.includes('PERMISSION_DENIED') || message.includes('403')
          ? 403
          : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
            ? 429
            : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MyWeatherTrends server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
