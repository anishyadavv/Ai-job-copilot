import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from server root (one level above src/)
dotenv.config({ path: join(__dirname, '../../.env') });

/**
 * Validated environment configuration.
 * Centralizes all env access so the rest of the app uses a single source of truth.
 */
const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/job-copilot',
  // Groq Cloud API (https://console.groq.com) — OpenAI-compatible
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqBaseUrl: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
  groqModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  isProduction: process.env.NODE_ENV === 'production',
};

/** Warn at startup if critical secrets are missing */
export function validateEnv() {
  const warnings = [];
  if (!env.groqApiKey) {
    warnings.push('GROQ_API_KEY is not set — AI endpoints will fail');
  }
  if (!env.mongodbUri) {
    warnings.push('MONGODB_URI is not set');
  }
  if (env.jwtSecret === 'dev-only-change-in-production' && env.isProduction) {
    warnings.push('JWT_SECRET must be set in production');
  }
  warnings.forEach((msg) => console.warn(`[env] ${msg}`));
  return env;
}

export default env;
