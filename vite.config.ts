import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Local API plugin — handles /api/chat during dev using @google/genai SDK
function localApiPlugin(geminiKey: string) {
  return {
    name: 'local-api',
    configureServer(server: any) {
      server.middlewares.use('/api/chat', async (req: any, res: any) => {
        if (req.method === 'OPTIONS') {
          res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' });
          res.end();
          return;
        }
        if (req.method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        // Read body
        let body = '';
        for await (const chunk of req) body += chunk;
        const { prompt, systemPrompt } = JSON.parse(body);

        try {
          const { GoogleGenAI } = await import('@google/genai');
          const ai = new GoogleGenAI({ apiKey: geminiKey });

          // Model fallback chain: 2.0-flash (1500/day free) → 2.5-flash → 2.0-flash-lite
          const MODELS = [
            'gemini-3-flash-preview',
            'gemini-2.5-flash',
            'gemini-2.5-flash-lite',
          ];

          let lastError: any = null;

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
              console.log(`\n✅ ${model} responded successfully\n`);
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ text }));
              return;
            } catch (err: any) {
              lastError = err;
              const msg = err?.message || '';
              const isRateLimit = msg.includes('429') || msg.includes('503') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED');

              if (isRateLimit) {
                console.log(`\n⏳ ${model} rate limited, trying next model...\n`);
                continue;
              }
              // Non-rate-limit error — don't try other models
              throw err;
            }
          }

          // All models rate limited
          throw lastError;
        } catch (error: any) {
          const msg = error?.message || '';
          const isRateLimit = msg.includes('429') || msg.includes('503') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED');
          console.error('\n❌ Gemini API error:', msg, '\n');
          res.writeHead(isRateLimit ? 429 : 500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            error: isRateLimit
              ? 'Rate limited — wait a minute and try again'
              : `API error: ${msg}`
          }));
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [
      react(),
      localApiPlugin(env.GEMINI_API_KEY || ''),
    ],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
