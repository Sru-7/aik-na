import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'AIK NA Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    features: {
      intentEngine: 'rule-based (always available)',
      aiProvider: process.env.GEMINI_API_KEY ? 'gemini' :
                  process.env.OPENAI_API_KEY  ? 'openai'  : 'none',
    },
  });
});

export default router;
