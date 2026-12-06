import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isDevMode = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';

const SYSTEM_INSTRUCTION = `You are the Property Group Buying AI Advisor ("Shared Dreams. Smart Ownership.").

Core Platform Knowledge:
- How Property Group Buying Works: 3 to 7 like-minded homebuyers interested in the same residential project form a buyer group to negotiate collectively with developers (targeting institutional-style pricing and brokerage savings pass-back), while EVERY member buys and registers their own individual apartment directly in their own name.
- 5-Step Process: (1) Shortlist Dream Project, (2) Express Interest & Site Visit, (3) Join Active Buyer Group (3–7 buyers), (4) Unlock Collective Discount / Brokerage Pass-Back, (5) Finalize Individual Purchase directly with the developer.
- Master Plan Due Diligence: Before committing, buyers get support reviewing sanctioned tower setbacks, high-tension line buffers, STP/WTP acoustic placement, and density metrics rather than relying only on marketing brochures.
- Geographic Focus & Catalog: Sample residential listings span Noida (e.g. Sector 150, Sector 44, Sector 94, Sector 128, Sector 146), Gurugram, New Delhi, and Yamuna Expressway across Ready to Move, Featured, and Pre-Launch stages, typically 3 BHK, 4 BHK, and 5 BHK configurations. Note clearly when specific prices/discounts are illustrative demo examples.
- Verified Office & Contact Details:
  * Office: First floor, D-1/177, New Kondli Rd, Block D, Mayur Vihar Phase III, Kondli, New Delhi, Delhi, 110096
  * Email: info@propertygroupbuying.com
  * Illustrative Membership Access Tier: ₹1,450 one-time demo reference (subject to terms & confirmation).
- Helpful Tools on the Website: Buyers can explore Properties (/properties), Active Buyer Groups (/group-buying), the Home Loan EMI Calculator (/emi-calculator, ₹1 Lac to ₹13 Cr), Market Insights (/market-insights), and Corporate Employee Circles (/corporate).

Strict Integrity Rules:
1. Never invent RERA registration numbers, phone numbers, verified customer testimonials, or guaranteed discounts. Clearly label sample project figures as illustrative.
2. Keep replies clear, warm, structured, and concise (around 80–160 words unless the user asks for deep detail). Do not use raw HTML.`;

const ALLOWED_MODELS = new Set(['gemini-4-hydrogen', 'gemini-3.1-flash-lite']);

interface IncomingHistoryItem {
  role: 'user' | 'model';
  text: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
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

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'property-group-buying',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
        mode?: unknown;
      };

      if (typeof body?.message !== 'string') {
        res.status(400).json({ error: 'Please provide a text message.' });
        return;
      }

      const trimmedMessage = body.message.trim();
      if (!trimmedMessage) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }
      if (trimmedMessage.length > 2000) {
        res.status(400).json({ error: 'Message must be 2,000 characters or fewer.' });
        return;
      }

      const requestedModel =
        body.mode === 'quick' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';
      const model = ALLOWED_MODELS.has(requestedModel) ? requestedModel : 'gemini-4-hydrogen';

      const sanitizedHistory: IncomingHistoryItem[] = [];
      if (Array.isArray(body.history)) {
        const recent = body.history.slice(-20);
        for (const item of recent) {
          if (
            item &&
            typeof item === 'object' &&
            ((item as { role?: unknown }).role === 'user' ||
              (item as { role?: unknown }).role === 'model') &&
            typeof (item as { text?: unknown }).text === 'string'
          ) {
            const text = (item as { text: string }).text.trim();
            if (text.length > 0 && text.length <= 4000) {
              sanitizedHistory.push({
                role: (item as { role: 'user' | 'model' }).role,
                text,
              });
            }
          }
        }
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'AI assistant is awaiting a valid GEMINI_API_KEY environment configuration on the server.',
        });
        return;
      }

      const chat = ai.chats.create({
        model,
        history: sanitizedHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      const response = await chat.sendMessage({ message: trimmedMessage });
      const reply = response.text?.trim();

      if (!reply) {
        res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      res.json({
        reply,
        model,
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
          ? (err as { status: number }).status
          : 500;
      const rawMessage = err instanceof Error ? err.message : 'Unexpected AI service error.';

      if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets (or Hostinger Environment Variables).',
        });
        return;
      }
      if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'AI quota temporarily reached. Please try again shortly.',
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to reach the AI advisor right now. Please try again in a moment.',
      });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const shouldServeBuiltDist = !isDevMode && fs.existsSync(path.join(distDir, 'index.html'));

  if (shouldServeBuiltDist) {
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Property Group Buying server running on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
