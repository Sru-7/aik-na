import { Router, Request, Response } from 'express';
import { processIntent } from '../services/intentEngine';
import { IntentRequest } from '../types';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { text, language = 'en-IN', context } = req.body as IntentRequest;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "text" field' });
    }

    const ctx = context ?? {
      currentTask: null,
      filledFields: {},
      undoStack: [],
      awaitingConfirmation: false,
      lastIntent: null,
      language,
    };

    // ── Optional: Try Gemini AI if key is configured ────────────────────────
    if (process.env.GEMINI_API_KEY) {
      try {
        const aiResult = await callGemini(text, language, ctx);
        if (aiResult && aiResult.confidence > 0.6) {
          return res.json({ result: aiResult, source: 'gemini' });
        }
      } catch (aiErr) {
        console.warn('[intent] Gemini failed, falling back to rule-based:', aiErr);
      }
    }

    // ── Fallback: rule-based engine ─────────────────────────────────────────
    const result = processIntent(text, ctx, language);
    return res.json({ result, source: 'rule-based' });
  } catch (err) {
    console.error('[intent] Error:', err);
    return res.status(500).json({ error: 'Intent processing failed' });
  }
});

async function callGemini(
  text: string,
  language: string,
  context: IntentRequest['context']
): Promise<import('../types').IntentResult | null> {
  // Lazy import so the app starts fine without the key
  const { GoogleGenerativeAI } = await import('@google/generative-ai' as string as any).catch(() => ({ GoogleGenerativeAI: null }));
  if (!GoogleGenerativeAI) return null;

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const systemPrompt = `You are AIK NA, a multilingual voice accessibility assistant.
Extract the user's intent from the following text and return a JSON object with:
- intent: one of FILL_FIELD, UPDATE_FIELD, SCROLL, READ_PAGE, SUBMIT_FORM, CONFIRM, CANCEL, UNDO, GREET, CLARIFY, UNKNOWN
- field: the form field name (patient-name, phone, email, age, gender, doctor, department, appointment-date, appointment-time, address, city, state, pincode, symptoms, email-recipient, email-subject, email-body) if applicable
- value: extracted value if applicable
- direction: "up" or "down" for SCROLL
- requiresConfirmation: boolean
- responseText: a friendly response in the same language as the user (Hindi/English/Hinglish)
- confidence: 0-1

Language: ${language}
Filled fields so far: ${JSON.stringify(context?.filledFields ?? {})}
Awaiting confirmation: ${context?.awaitingConfirmation ?? false}

User said: "${text}"

Respond ONLY with valid JSON.`;

  const result = await model.generateContent(systemPrompt);
  const responseText = result.response.text();
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  return JSON.parse(jsonMatch[0]);
}

export default router;
