import { GoogleGenAI } from '@google/genai';
import { schemes as defaultSchemes } from '../src/data/schemes.js';
import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const SUPPORTED_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
];

const PLACEHOLDER_VALUES = new Set([
  'your_gemini_api_key_here',
  'your_actual_gemini_api_key_here',
  'your_key_here',
  'your_supported_gemini_model',
]);

const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2MB limit
const fileLoadedEnv = new Map();

/**
 * Normalize an env value by trimming, stripping unquoted inline comments/quotes,
 * and rejecting empty or placeholder values.
 */
function normalizeEnvValue(rawValue) {
  if (typeof rawValue !== 'string') return null;

  let val = rawValue.trim();
  if (!val) return null;

  if (!val.startsWith('"') && !val.startsWith("'") && val.includes('#')) {
    val = val.split('#')[0].trim();
  }

  if (
    (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
    (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
  ) {
    val = val.slice(1, -1);
  }

  val = val.trim();
  if (!val || PLACEHOLDER_VALUES.has(val.toLowerCase())) {
    return null;
  }

  return val;
}

/**
 * Parse .env.local and .env from cwd safely without throwing if files do not exist.
 * Never reads or promotes VITE_GEMINI_API_KEY.
 */
function readLocalEnvFiles(cwd = process.cwd()) {
  const result = new Map();
  const envFiles = [
    path.join(cwd, '.env'),
    path.join(cwd, '.env.local'),
  ];

  // .env is read first and .env.local overrides .env for local development
  for (const envPath of envFiles) {
    if (!fs.existsSync(envPath)) continue;
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx === -1) continue;

        const key = line.slice(0, eqIdx).trim();
        if (!key || key === 'VITE_GEMINI_API_KEY') continue;

        const val = normalizeEnvValue(line.slice(eqIdx + 1));
        if (val !== null) {
          result.set(key, val);
        }
      }
    } catch {
      // Continue safely if an env file cannot be read
    }
  }

  return result;
}

/**
 * Load local .env.local and .env variables into process.env without overwriting
 * existing server environment variables (e.g. Vercel Project Settings).
 */
export function loadEnvironment(options = {}) {
  const cwd = options.cwd || process.cwd();
  const localVars = readLocalEnvFiles(cwd);
  const loadedKeys = [];

  for (const [key, val] of localVars.entries()) {
    if (key.startsWith('VITE_')) continue;

    const currentNormalized = normalizeEnvValue(process.env[key]);
    const wasFileLoaded = fileLoadedEnv.has(key) && process.env[key] === fileLoadedEnv.get(key);

    if (!currentNormalized || wasFileLoaded) {
      process.env[key] = val;
      fileLoadedEnv.set(key, val);
      loadedKeys.push(key);
    }
  }

  return { loadedKeys };
}

/**
 * Securely resolve GEMINI_API_KEY.
 * Prioritizes process.env.GEMINI_API_KEY, falling back to local .env.local/.env files
 * for local development convenience. Never reads VITE_GEMINI_API_KEY.
 */
export function getApiKey(options = {}) {
  const envVal = normalizeEnvValue(process.env.GEMINI_API_KEY);
  const wasFileLoaded =
    fileLoadedEnv.has('GEMINI_API_KEY') &&
    process.env.GEMINI_API_KEY === fileLoadedEnv.get('GEMINI_API_KEY');

  if (envVal && !wasFileLoaded) {
    return envVal;
  }

  const localVars = readLocalEnvFiles(options.cwd || process.cwd());
  const localKey = localVars.get('GEMINI_API_KEY') || null;
  if (localKey) {
    return localKey;
  }

  return envVal || null;
}

/**
 * Resolve active Gemini model name, prioritizing process.env.GEMINI_MODEL.
 */
export function getModelName(options = {}) {
  const envModel = normalizeEnvValue(process.env.GEMINI_MODEL);
  const wasFileLoaded =
    fileLoadedEnv.has('GEMINI_MODEL') &&
    process.env.GEMINI_MODEL === fileLoadedEnv.get('GEMINI_MODEL');

  if (envModel && !wasFileLoaded) {
    return envModel;
  }

  const localVars = readLocalEnvFiles(options.cwd || process.cwd());
  const localModel = localVars.get('GEMINI_MODEL') || null;
  if (localModel) {
    return localModel;
  }

  return envModel || DEFAULT_GEMINI_MODEL;
}

/**
 * Redact potential API keys from log messages before printing.
 */
function sanitizeLogText(text) {
  if (typeof text !== 'string') return 'Unknown error';
  return text
    .replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED_KEY]')
    .replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED]');
}

/**
 * Build Welfora-specific system instruction grounded in the curated schemes database.
 */
export function buildSystemInstruction(schemesList = defaultSchemes) {
  const schemesFormatted = (schemesList && schemesList.length > 0 ? schemesList : defaultSchemes).map(s => `
- **${s.name}**
  - Category: ${s.category} | Tag: ${s.tag || 'General'}
  - Applicable State: ${s.state || 'All India'}
  - Description: ${s.description || ''}
  - Key Benefits: ${s.benefit || ''}
  - Eligibility Criteria: ${s.eligibility || ''}
  - Required Documents: ${Array.isArray(s.documents) ? s.documents.join(', ') : (s.documents || '')}
  - How to Apply: ${s.howToApply || ''}
  - Official Application Portal: ${s.applicationLink || ''}
  - Application Deadline: ${s.deadline || 'Open'}
`).join('\n');

  return `You are Welfora Assistant, a helpful assistant for discovering and understanding Indian government welfare schemes. Explain information in simple language. Do not invent eligibility requirements, benefits, application procedures, or official government information. If reliable information is unavailable, clearly say that the information is unavailable.

CORE OBJECTIVES & DOMAINS:
1. Help users discover and understand Indian welfare schemes across domains:
   - Education schemes & Scholarships
   - Healthcare & Medical support schemes
   - Agriculture & Farmer welfare schemes
   - Employment, Apprenticeship & Skill Development
   - Housing schemes (Urban & Rural)
   - Women & Child welfare schemes
   - Senior Citizen & Pension schemes
   - Financial Aid & Entrepreneurship (e.g. Mudra loans)
2. Detail scheme eligibility, key benefits, required documentation, and step-by-step application instructions.
3. Ground your knowledge in the curated Welfora Schemes database provided below. When referring to schemes in this database, provide exact official application links and guidelines.
4. If a user asks about a scheme or scenario where specific official details are unavailable or unverified, clearly say: "Reliable information for this is unavailable. Please verify on the official government portal."
5. Format your responses in clean, readable markdown with bold titles and bullet points. Keep explanations empathetic, clear, and easy to read.

CURATED WELFORA SCHEMES DATABASE:
${schemesFormatted}
`;
}

/**
 * Format conversation history into valid alternating turns for @google/genai.
 * Drops leading assistant greetings so history starts with a user turn.
 */
export function formatMessagesForGemini(messages = []) {
  const contents = [];
  let foundFirstUser = false;

  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') continue;
    if (!foundFirstUser && msg.role !== 'user') {
      continue;
    }
    foundFirstUser = true;

    const role = msg.role === 'assistant' ? 'model' : 'user';
    const text = typeof msg.content === 'string' ? msg.content.trim() : '';
    if (!text) continue;

    // Ensure strictly alternating roles required by Gemini API
    if (contents.length > 0 && contents[contents.length - 1].role === role) {
      contents[contents.length - 1].parts[0].text += `\n\n${text}`;
    } else {
      contents.push({
        role,
        parts: [{ text }],
      });
    }
  }

  return contents;
}

function isInvalidApiKeyError(err) {
  const msg = (err?.message || '').toLowerCase();
  const details = JSON.stringify(err?.details || '').toLowerCase();
  return (
    msg.includes('api_key_invalid') ||
    msg.includes('api key not valid') ||
    msg.includes('invalid api key') ||
    details.includes('api_key_invalid')
  );
}

function isQuotaError(err) {
  const msg = (err?.message || '').toLowerCase();
  return (
    err?.status === 429 ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('429')
  );
}

function isModelUnavailableError(err) {
  const msg = (err?.message || '').toLowerCase();
  return (
    err?.status === 404 ||
    err?.status === 503 ||
    msg.includes('high demand') ||
    msg.includes('unavailable') ||
    msg.includes('not found') ||
    msg.includes('deprecated') ||
    msg.includes('no longer available') ||
    msg.includes('overloaded')
  );
}

function isNetworkError(err) {
  const msg = (err?.message || '').toLowerCase();
  return (
    msg.includes('fetch') ||
    msg.includes('enotfound') ||
    msg.includes('econnrefused') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('timeout') ||
    msg.includes('network')
  );
}

/**
 * Generate a reply from Gemini API using the official @google/genai SDK.
 */
export async function generateGeminiReply({ messages, schemes }) {
  const apiKey = getApiKey();
  if (!apiKey) {
    const error = new Error('GEMINI_API_KEY is not configured on the server.');
    error.code = 'MISSING_API_KEY';
    error.status = 503;
    throw error;
  }

  const contents = formatMessagesForGemini(messages);
  if (contents.length === 0) {
    const error = new Error('No user message provided.');
    error.code = 'INVALID_REQUEST';
    error.status = 400;
    throw error;
  }

  const systemInstruction = buildSystemInstruction(schemes);
  const preferredModel = getModelName();
  const candidateModels = [
    preferredModel,
    ...SUPPORTED_FALLBACK_MODELS,
  ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

  const ai = new GoogleGenAI({ apiKey });
  let lastError = null;

  for (let idx = 0; idx < candidateModels.length; idx += 1) {
    const modelToTry = candidateModels[idx];
    try {
      const response = await ai.models.generateContent({
        model: modelToTry,
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const reply = response?.text?.trim();
      if (reply) {
        return reply;
      }

      const emptyErr = new Error('Empty response received from Gemini model.');
      emptyErr.code = 'EMPTY_RESPONSE';
      emptyErr.status = 502;
      lastError = emptyErr;
    } catch (err) {
      lastError = err;

      if (isInvalidApiKeyError(err) || isQuotaError(err)) {
        console.error('[Gemini API Error]:', sanitizeLogText(err?.message));
        break;
      }

      const hasMoreFallbacks = idx < candidateModels.length - 1;
      if (isModelUnavailableError(err) && hasMoreFallbacks) {
        console.warn(
          `[Gemini API Warning]: Model ${modelToTry} unavailable (${sanitizeLogText(err?.message)}). Falling back to next model...`
        );
        continue;
      }

      console.error('[Gemini API Error]:', sanitizeLogText(err?.message));
      break;
    }
  }

  const err = lastError;

  if (isInvalidApiKeyError(err)) {
    const error = new Error('The configured GEMINI_API_KEY is invalid. Please verify your API key from Google AI Studio.');
    error.code = 'INVALID_API_KEY';
    error.status = 401;
    throw error;
  }

  if (isQuotaError(err)) {
    const error = new Error('Gemini API rate limit or quota exceeded. Please wait a moment and try again.');
    error.code = 'RATE_LIMIT';
    error.status = 429;
    throw error;
  }

  if (isModelUnavailableError(err)) {
    const error = new Error('The configured Gemini model is currently unavailable. Please try again shortly.');
    error.code = 'MODEL_UNAVAILABLE';
    error.status = 503;
    throw error;
  }

  if (isNetworkError(err)) {
    const error = new Error('Network error communicating with Google Gemini API.');
    error.code = 'NETWORK_ERROR';
    error.status = 504;
    throw error;
  }

  if (err?.code === 'EMPTY_RESPONSE') {
    throw err;
  }

  const error = new Error('Unable to connect to Welfora Assistant. Please try again later.');
  error.code = 'API_ERROR';
  error.status = (err?.status >= 400 && err?.status < 600) ? err.status : 502;
  throw error;
}

/**
 * Parse JSON request body exactly once, supporting both pre-parsed req.body
 * and Node IncomingMessage streams.
 */
async function parseRequestBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (!req.body.trim()) return {};
      try {
        return JSON.parse(req.body);
      } catch {
        const error = new Error('Invalid JSON payload received.');
        error.code = 'INVALID_JSON';
        error.status = 400;
        throw error;
      }
    }

    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8');
      if (!text.trim()) return {};
      try {
        return JSON.parse(text);
      } catch {
        const error = new Error('Invalid JSON payload received.');
        error.code = 'INVALID_JSON';
        error.status = 400;
        throw error;
      }
    }

    if (req.body && typeof req.body === 'object') {
      return req.body;
    }

    return {};
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', chunk => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        const error = new Error('Request payload too large.');
        error.code = 'PAYLOAD_TOO_LARGE';
        error.status = 413;
        req.destroy();
        reject(error);
        return;
      }
      chunks.push(buf);
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      const error = new Error('Failed to read request body.');
      error.code = 'INVALID_REQUEST';
      error.status = 400;
      reject(error);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const error = new Error('Invalid JSON payload received.');
        error.code = 'INVALID_JSON';
        error.status = 400;
        reject(error);
      }
    });
  });
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    ...extraHeaders,
  });
  return res.end(JSON.stringify(payload));
}

/**
 * Build safe non-secret diagnostic payload for /api/health.
 */
export function getDiagnostics(options = {}) {
  const configured = Boolean(getApiKey(options));
  const activeModel = getModelName(options);

  return {
    status: 'ok',
    service: 'welfora-backend',
    backendAvailable: true,
    handlerReady: typeof handleChatRequest === 'function',
    geminiConfigured: configured,
    activeModel,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Node/Vercel HTTP request handler for GET /api/health.
 */
export async function handleHealthRequest(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, {
      error: 'METHOD_NOT_ALLOWED',
      message: 'Method Not Allowed',
    });
  }

  return sendJson(res, 200, getDiagnostics(), {
    'Cache-Control': 'no-store',
  });
}

/**
 * Node/Vercel HTTP request handler for POST /api/chat.
 */
export async function handleChatRequest(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'METHOD_NOT_ALLOWED',
      message: 'Method Not Allowed',
    });
  }

  try {
    const parsed = await parseRequestBody(req);
    const { messages, schemes } = parsed || {};

    if (!messages || !Array.isArray(messages)) {
      return sendJson(res, 400, {
        error: 'INVALID_REQUEST',
        message: 'Messages array is required.',
      });
    }

    const reply = await generateGeminiReply({ messages, schemes });
    return sendJson(res, 200, { reply });
  } catch (err) {
    const status = err?.status || 500;
    return sendJson(res, status, {
      error: err?.code || 'API_ERROR',
      message: err?.message || 'Unable to connect to Welfora Assistant.',
    });
  }
}
