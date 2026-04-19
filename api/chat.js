import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt, systemPrompt } = req.body;

  if (!prompt || !systemPrompt) {
    return res.status(400).json({ error: 'Missing prompt or systemPrompt' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // Model fallback chain: 2.0-flash (1500/day free) → 2.5-flash → 2.0-flash-lite
    const MODELS = [
      'gemini-3-flash-preview',
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
    ];

    let lastError = null;

    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: systemPrompt + '\n\n' + prompt,
          config: {
            maxOutputTokens: 2500,
            temperature: 1.0,
            responseMimeType: 'application/json',
          },
        });

        const text = response.text || '{}';
        return res.status(200).json({ text });
      } catch (err) {
        lastError = err;
        const msg = err?.message || '';
        const isRateLimit = msg.includes('429') || msg.includes('503') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED');

        if (isRateLimit) {
          console.log(`${model} rate limited, trying next...`);
          continue;
        }
        throw err;
      }
    }

    throw lastError;
  } catch (error) {
    const msg = error?.message || '';
    const isRateLimit = msg.includes('429') || msg.includes('503') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED');
    console.error('Gemini API error:', msg);
    res.status(isRateLimit ? 429 : 500).json({ 
      error: isRateLimit 
        ? 'Rate limited — wait a minute and try again' 
        : 'API call failed' 
    });
  }
}
