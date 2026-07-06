import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { groqConfig } from '../config/ai.js';
import { AppError } from '../utils/AppError.js';

/**
 * LangChain + Groq Cloud service layer.
 * Groq exposes an OpenAI-compatible API — we use ChatOpenAI with a custom base URL.
 */

function getModel() {
  if (!groqConfig.apiKey) {
    throw new AppError('Groq API key is not configured. Set GROQ_API_KEY in server/.env', 503);
  }
  return new ChatOpenAI({
    apiKey: groqConfig.apiKey,
    model: groqConfig.model,
    temperature: 0.3,
    configuration: {
      baseURL: groqConfig.baseURL,
    },
  });
}

/** Parse JSON from model output (handles markdown code fences) */
function parseJsonResponse(text) {
  const cleaned = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError('AI returned invalid JSON. Please try again.', 502);
  }
}

/**
 * Invoke the model with system + human messages directly.
 * Avoids ChatPromptTemplate, which treats `{...}` in prompts as variables.
 */
async function runPrompt(systemPrompt, userPrompt) {
  const model = getModel();
  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(userPrompt),
  ]);
  return typeof response.content === 'string'
    ? response.content
    : response.content.map((part) => (typeof part === 'string' ? part : part.text || '')).join('');
}

/**
 * Analyze how well a resume matches a job description.
 */
export async function analyzeJobMatch(resumeText, jobDescription, jobTitle, company) {
  const systemPrompt = `You are an expert career coach and technical recruiter.
Analyze the candidate's resume against the job description.
Respond ONLY with valid JSON (no markdown) in this exact shape:
{
  "matchScore": <number 0-100>,
  "summary": "<2-3 sentence overview>",
  "requiredSkills": ["skill1", "skill2"],
  "matchingSkills": ["skill1"],
  "skillGaps": ["gap1"],
  "recommendations": ["actionable tip 1", "tip 2"]
}`;

  const userPrompt = `Job Title: ${jobTitle}
Company: ${company || 'Not specified'}

JOB DESCRIPTION:
${jobDescription}

RESUME:
${resumeText}`;

  const raw = await runPrompt(systemPrompt, userPrompt);
  return parseJsonResponse(raw);
}

/**
 * Suggest resume improvements tailored to the job.
 */
export async function optimizeResume(resumeText, jobDescription, jobTitle, existingAnalysis) {
  const analysisContext = existingAnalysis
    ? `\nPrior analysis match score: ${existingAnalysis.matchScore}%\nGaps: ${(existingAnalysis.skillGaps || []).join(', ')}`
    : '';

  const systemPrompt = `You are a professional resume writer.
Suggest concrete improvements to align the resume with the job.
Respond ONLY with valid JSON:
{
  "optimizedSummary": "<rewritten professional summary paragraph>",
  "bulletSuggestions": ["bullet point suggestion 1", "..."],
  "keywordAdditions": ["keyword1", "keyword2"]
}`;

  const userPrompt = `Job Title: ${jobTitle}

JOB DESCRIPTION:
${jobDescription}
${analysisContext}

CURRENT RESUME:
${resumeText}`;

  const raw = await runPrompt(systemPrompt, userPrompt);
  return parseJsonResponse(raw);
}

/**
 * Generate a tailored cover letter.
 */
export async function generateCoverLetter(resumeText, jobDescription, jobTitle, company) {
  const systemPrompt = `You are an expert cover letter writer.
Write a professional, concise cover letter (3-4 paragraphs).
Do not use placeholder brackets like [Your Name].
Return ONLY the cover letter text, no JSON.`;

  const userPrompt = `Job Title: ${jobTitle}
Company: ${company || 'the hiring company'}

JOB DESCRIPTION:
${jobDescription}

CANDIDATE RESUME:
${resumeText}`;

  const content = await runPrompt(systemPrompt, userPrompt);
  return content.trim();
}
