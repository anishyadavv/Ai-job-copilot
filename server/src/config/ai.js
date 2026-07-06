import env from './env.js';

/**
 * Groq Cloud (console.groq.com) — OpenAI-compatible chat API.
 * LangChain ChatOpenAI points at Groq's base URL with your Groq API key.
 */
export const groqConfig = {
  apiKey: env.groqApiKey,
  baseURL: env.groqBaseUrl,
  model: env.groqModel,
};
