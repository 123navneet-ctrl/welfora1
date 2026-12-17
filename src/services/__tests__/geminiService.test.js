
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';

import { GoogleGenAI, __mockGenerateContent as mockGenerateContent } from '@google/genai';

jest.mock('@google/genai', () => {
  const generateContent = jest.fn();
  return {
    GoogleGenAI: jest.fn(() => ({
      models: {
        generateContent,
      },
    })),
    __mockGenerateContent: generateContent,
  };
});

import {
  DEFAULT_GEMINI_MODEL,
  SUPPORTED_FALLBACK_MODELS,
  formatMessagesForGemini,
  generateGeminiReply,
  getApiKey,
  getDiagnostics,
  getModelName,
  handleChatRequest,
  handleHealthRequest,
  loadEnvironment,
} from '../../../server/geminiService.js';
import vercelChatHandler from '../../../api/chat.js';
import vercelHealthHandler from '../../../api/health.js';

function createMockReq({ method = 'POST', body, rawBody, headers = {} } = {}) {
  const req = new EventEmitter();
  req.method = method;
  req.headers = headers;
  req.destroy = jest.fn();

  if (body !== undefined) {
    req.body = body;
  } else {
    process.nextTick(() => {
      if (rawBody !== undefined) {
        req.emit('data', Buffer.from(rawBody, 'utf8'));
      }
      req.emit('end');
    });
  }

  return req;
}

function createMockRes() {
  const res = {
    statusCode: null,
    headers: {},
    body: '',
    writeHead(status, headers = {}) {
      this.statusCode = status;
      this.headers = { ...this.headers, ...headers };
    },
    end(chunk = '') {
      this.body += chunk;
      return this;
    },
    json() {
      return JSON.parse(this.body);
    },
  };
  return res;
}

describe('Gemini Service & Serverless API Integration', () => {
  const originalEnv = { ...process.env };
  let tempDir;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.GEMINI_API_KEY;
    delete process.env.VITE_GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'welfora-env-test-'));
    jest.spyOn(process, 'cwd').mockReturnValue(tempDir);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    process.env = { ...originalEnv };
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test('prioritizes process.env.GEMINI_API_KEY over local env files', () => {
    fs.writeFileSync(
      path.join(tempDir, '.env.local'),
      'GEMINI_API_KEY=mock-local-file-key\n',
      'utf8'
    );
    process.env.GEMINI_API_KEY = 'mock-process-env-key';

    expect(getApiKey({ cwd: tempDir })).toBe('mock-process-env-key');
  });

  test('never reads VITE_GEMINI_API_KEY from process.env or env files', () => {
    fs.writeFileSync(
      path.join(tempDir, '.env.local'),
      'VITE_GEMINI_API_KEY=mock-vite-key-should-be-ignored\n',
      'utf8'
    );
    process.env.VITE_GEMINI_API_KEY = 'mock-vite-env-should-be-ignored';

    expect(getApiKey({ cwd: tempDir })).toBeNull();
  });

  test('ignores placeholder values in env files and process.env', () => {
    fs.writeFileSync(
      path.join(tempDir, '.env.local'),
      'GEMINI_API_KEY=your_gemini_api_key_here\nGEMINI_MODEL=your_supported_gemini_model\n',
      'utf8'
    );

    expect(getApiKey({ cwd: tempDir })).toBeNull();
    expect(getModelName({ cwd: tempDir })).toBe(DEFAULT_GEMINI_MODEL);
  });

  test('supports .env.local overriding .env for local development', () => {
    fs.writeFileSync(path.join(tempDir, '.env'), 'GEMINI_API_KEY=mock-dotenv-key\n', 'utf8');
    fs.writeFileSync(path.join(tempDir, '.env.local'), 'GEMINI_API_KEY=mock-dotenv-local-key\n', 'utf8');

    expect(getApiKey({ cwd: tempDir })).toBe('mock-dotenv-local-key');
  });

  test('loadEnvironment exists, loads server vars safely, and preserves existing process.env', () => {
    fs.writeFileSync(
      path.join(tempDir, '.env.local'),
      'GEMINI_API_KEY=mock-loaded-key\nVITE_GEMINI_API_KEY=mock-ignored-vite\nPORT=4100\n',
      'utf8'
    );
    process.env.PORT = '5000';

    const result = loadEnvironment({ cwd: tempDir });
    expect(result.loadedKeys).toContain('GEMINI_API_KEY');
    expect(result.loadedKeys).not.toContain('VITE_GEMINI_API_KEY');
    expect(process.env.PORT).toBe('5000');
    expect(process.env.VITE_GEMINI_API_KEY).toBeUndefined();
  });

  test('returns 503 MISSING_API_KEY when GEMINI_API_KEY is not configured', async () => {
    const req = createMockReq({
      method: 'POST',
      rawBody: JSON.stringify({
        messages: [{ role: 'user', content: 'Tell me about PM-KISAN' }],
      }),
    });
    const res = createMockRes();

    await vercelChatHandler(req, res);

    expect(res.statusCode).toBe(503);
    expect(res.json().error).toBe('MISSING_API_KEY');
    expect(res.json().message).toMatch(/GEMINI_API_KEY is not configured/i);
    expect(GoogleGenAI).not.toHaveBeenCalled();
  });

  test('reads GEMINI_API_KEY from process.env and generates grounded reply', async () => {
    process.env.GEMINI_API_KEY = 'mock-valid-key-for-test';
    mockGenerateContent.mockResolvedValueOnce({
      text: 'PM-KISAN provides ₹6,000 per year to eligible farmer families.',
    });

    const req = createMockReq({
      method: 'POST',
      rawBody: JSON.stringify({
        messages: [
          { role: 'assistant', content: 'Namaste! Welcome.' },
          { role: 'user', content: 'What is PM-KISAN?' },
        ],
        schemes: [
          {
            name: 'PM-KISAN',
            category: 'Agriculture',
            benefit: '₹6,000 per year',
          },
        ],
      }),
    });
    const res = createMockRes();

    await vercelChatHandler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.json().reply).toContain('PM-KISAN');
    expect(GoogleGenAI).toHaveBeenCalledWith({
      apiKey: 'mock-valid-key-for-test',
    });
    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        model: DEFAULT_GEMINI_MODEL,
        contents: [{ role: 'user', parts: [{ text: 'What is PM-KISAN?' }] }],
      })
    );
  });

  test('handles invalid API key without exposing raw secrets', async () => {
    process.env.GEMINI_API_KEY = 'mock-bad-key-value';
    mockGenerateContent.mockRejectedValueOnce(new Error('API_KEY_INVALID: API key not valid'));

    const req = createMockReq({
      method: 'POST',
      rawBody: JSON.stringify({
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    });
    const res = createMockRes();

    await handleChatRequest(req, res);

    expect(res.statusCode).toBe(401);
    const body = res.json();
    expect(body.error).toBe('INVALID_API_KEY');
    expect(body.message).toMatch(/GEMINI_API_KEY is invalid/i);
    expect(res.body).not.toContain('mock-bad-key-value');
  });

  test('falls back to supported Gemini model when preferred model is unavailable', async () => {
    process.env.GEMINI_API_KEY = 'mock-valid-key-for-test';
    process.env.GEMINI_MODEL = DEFAULT_GEMINI_MODEL;

    const unavailableErr = new Error('Model unavailable');
    unavailableErr.status = 503;

    mockGenerateContent
      .mockRejectedValueOnce(unavailableErr)
      .mockResolvedValueOnce({ text: 'Fallback model succeeded.' });

    const reply = await generateGeminiReply({
      messages: [{ role: 'user', content: 'Scholarships?' }],
    });

    expect(reply).toBe('Fallback model succeeded.');
    expect(mockGenerateContent).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ model: SUPPORTED_FALLBACK_MODELS[0] })
    );
    expect(mockGenerateContent).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ model: SUPPORTED_FALLBACK_MODELS[1] })
    );
  });

  test('handles pre-parsed req.body exactly once and rejects invalid methods/JSON', async () => {
    process.env.GEMINI_API_KEY = 'mock-valid-key-for-test';
    mockGenerateContent.mockResolvedValueOnce({ text: 'Pre-parsed body OK.' });

    const postReq = createMockReq({
      method: 'POST',
      body: { messages: [{ role: 'user', content: 'Test' }] },
    });
    const postRes = createMockRes();
    await handleChatRequest(postReq, postRes);
    expect(postRes.statusCode).toBe(200);
    expect(postRes.json().reply).toBe('Pre-parsed body OK.');

    const getReq = createMockReq({ method: 'GET' });
    const getRes = createMockRes();
    await handleChatRequest(getReq, getRes);
    expect(getRes.statusCode).toBe(405);

    const badJsonReq = createMockReq({ method: 'POST', rawBody: '{invalid' });
    const badJsonRes = createMockRes();
    await handleChatRequest(badJsonReq, badJsonRes);
    expect(badJsonRes.statusCode).toBe(400);
    expect(badJsonRes.json().error).toBe('INVALID_JSON');
  });

  test('health check reports safe diagnostics without calling Gemini or leaking secrets', async () => {
    const reqUnconfigured = createMockReq({ method: 'GET' });
    const resUnconfigured = createMockRes();
    await vercelHealthHandler(reqUnconfigured, resUnconfigured);

    expect(resUnconfigured.statusCode).toBe(200);
    expect(resUnconfigured.json()).toEqual(
      expect.objectContaining({
        status: 'ok',
        service: 'welfora-backend',
        backendAvailable: true,
        handlerReady: true,
        geminiConfigured: false,
        activeModel: DEFAULT_GEMINI_MODEL,
      })
    );

    process.env.GEMINI_API_KEY = 'mock-super-secret-value-12345';
    const reqConfigured = createMockReq({ method: 'GET' });
    const resConfigured = createMockRes();
    await handleHealthRequest(reqConfigured, resConfigured);

    expect(resConfigured.statusCode).toBe(200);
    const diag = resConfigured.json();
    expect(diag.geminiConfigured).toBe(true);
    expect(resConfigured.body).not.toContain('mock-super-secret-value-12345');
    expect(GoogleGenAI).not.toHaveBeenCalled();

    expect(getDiagnostics({ cwd: tempDir }).geminiConfigured).toBe(true);
  });

  test('formatMessagesForGemini merges consecutive same-role messages and drops leading assistant turns', () => {
    const formatted = formatMessagesForGemini([
      { role: 'assistant', content: 'Greeting' },
      { role: 'user', content: 'First' },
      { role: 'user', content: 'Second' },
      { role: 'assistant', content: 'Reply' },
    ]);

    expect(formatted).toEqual([
      { role: 'user', parts: [{ text: 'First\n\nSecond' }] },
      { role: 'model', parts: [{ text: 'Reply' }] },
    ]);
  });
});
