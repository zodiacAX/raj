import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../dist/app.js';
import { loadConfig } from '../dist/config/env.js';

function createMockConfig(overrides = {}) {
  return {
    port: 0,
    nodeEnv: 'test',
    trustProxy: false,
    corsOrigins: ['http://localhost:3000'],
    adminEmails: ['admin@mcs.local'],
    openAiApiKey: 'test-openai-key',
    openAiModel: 'gpt-4.1-mini',
    supabaseUrl: 'https://example.supabase.co',
    supabaseAnonKey: 'test-anon-key',
    supabaseServiceRoleKey: '',
    enquiryStorage: 'file',
    enquiryWebhookUrl: '',
    ...overrides,
  };
}

function createMockSupabase() {
  const reviews = [
    {
      id: 1,
      name: 'Asha Patel',
      rating: 5,
      review: 'Very helpful GST and accounting support.',
      created_at: '2026-01-10T10:00:00.000Z',
    },
  ];
  const analyticsRows = [
    { event_name: 'page_view', created_at: new Date().toISOString() },
    { event_name: 'whatsapp_click', created_at: new Date().toISOString() },
    { event_name: 'page_view', created_at: new Date().toISOString() },
  ];

  const usersByToken = {
    'valid-admin-token': { id: 'admin-1', email: 'admin@mcs.local', app_metadata: {} },
    'role-admin-token': { id: 'admin-2', email: 'other@mcs.local', app_metadata: { role: 'admin' } },
    'regular-user-token': { id: 'user-1', email: 'user@example.com', app_metadata: {} },
  };

  const makeClient = (token = '') => ({
    from(table) {
      if (table === 'mcs_reviews') {
        return {
          select() {
            return {
              order() {
                return {
                  async range() {
                    return { data: [...reviews], error: null };
                  },
                };
              },
            };
          },
          async insert(row) {
            reviews.unshift({
              id: reviews.length + 1,
              ...row,
              created_at: new Date().toISOString(),
            });
            return { error: null };
          },
        };
      }

      if (table === 'mcs_site_analytics') {
        return {
          async insert(row) {
            analyticsRows.push({
              event_name: row.event_name,
              created_at: new Date().toISOString(),
            });
            return { error: null };
          },
          select() {
            return {
              gte() {
                return {
                  async limit() {
                    if (token !== 'valid-admin-token' && token !== 'role-admin-token') {
                      return { data: null, error: { message: 'Forbidden' } };
                    }
                    return { data: analyticsRows, error: null };
                  },
                };
              },
            };
          },
        };
      }

      throw new Error(`Unexpected table: ${table}`);
    },
    auth: {
      async signInWithPassword({ email, password }) {
        if (email === 'admin@mcs.local' && password === 'secret-pass') {
          return {
            data: {
              session: { access_token: 'valid-admin-token', expires_at: 9999999999 },
              user: usersByToken['valid-admin-token'],
            },
            error: null,
          };
        }
        if (email === 'user@example.com' && password === 'user-pass') {
          return {
            data: {
              session: { access_token: 'regular-user-token', expires_at: 9999999999 },
              user: usersByToken['regular-user-token'],
            },
            error: null,
          };
        }
        return { data: { session: null, user: null }, error: { message: 'Invalid login' } };
      },
      async getUser(jwt) {
        const user = usersByToken[jwt];
        if (user) {
          return { data: { user }, error: null };
        }
        return { data: { user: null }, error: { message: 'Invalid token' } };
      },
      async signOut() {
        return { error: null };
      },
    },
  });

  const publicClient = makeClient('');
  return {
    getPublicClient: () => publicClient,
    getAuthenticatedClient: (token) => makeClient(token),
    getServiceClient: () => null,
  };
}

async function startTestServer(app) {
  return await new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

test('health, readiness, CORS, AI, reviews cache, analytics, admin authZ, and enquiries work end-to-end', async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'mcs-enquiries-'));
  const mockFetch = async () => ({
    ok: true,
    async json() {
      return {
        output: [{ content: [{ type: 'output_text', text: 'FOIR stands for Fixed Obligation to Income Ratio.' }] }],
      };
    },
  });

  const app = createApp({
    config: createMockConfig(),
    supabaseClients: createMockSupabase(),
    fetchImpl: mockFetch,
    enquiryDataDir: tempDir,
  });

  const { server, baseUrl } = await startTestServer(app);

  try {
    // 1. Health & readiness
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.ok(healthRes.headers.get('x-request-id'));
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');

    const readyRes = await fetch(`${baseUrl}/api/ready`);
    assert.equal(readyRes.status, 200);
    const readyJson = await readyRes.json();
    assert.equal(readyJson.status, 'ready');
    assert.equal(readyJson.dependencies.supabase, 'configured');
    assert.equal(readyJson.dependencies.ai, 'configured');

    // 2. CORS allow vs block
    const allowedCors = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:3000' },
    });
    assert.equal(allowedCors.status, 200);
    assert.equal(allowedCors.headers.get('access-control-allow-origin'), 'http://localhost:3000');

    const blockedCors = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(blockedCors.status, 403);

    // 3. AI endpoint validation & response
    const badAi = await fetch(`${baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [] }),
    });
    assert.equal(badAi.status, 400);

    const goodAi = await fetch(`${baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Explain FOIR' }] }),
    });
    assert.equal(goodAi.status, 200);
    const aiJson = await goodAi.json();
    assert.match(aiJson.answer, /FOIR/);

    // 4. Reviews GET, POST cache invalidation, and limit slicing
    const listReviews = await fetch(`${baseUrl}/api/reviews`);
    assert.equal(listReviews.status, 200);
    const listJson = await listReviews.json();
    assert.equal(listJson.count, 1);

    const badReview = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', rating: 7, review: 'Great' }),
    });
    assert.equal(badReview.status, 400);

    const createReview = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Rohan', rating: 4, review: 'Prompt response.' }),
    });
    assert.equal(createReview.status, 201);

    const listAfter = await fetch(`${baseUrl}/api/reviews?limit=1&offset=0`);
    const listAfterJson = await listAfter.json();
    assert.equal(listAfterJson.count, 2);
    assert.equal(listAfterJson.reviews.length, 1);

    // 5. Analytics POST
    const trackRes = await fetch(`${baseUrl}/api/analytics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_name: 'knowledge_search', page_path: '/', language: 'en' }),
    });
    assert.equal(trackRes.status, 202);

    // 6. Admin authZ: unauth 401, non-admin user 403, allowlisted admin & role admin 200
    const unauthAnalytics = await fetch(`${baseUrl}/api/admin/analytics`);
    assert.equal(unauthAnalytics.status, 401);

    const nonAdminLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@example.com', password: 'user-pass' }),
    });
    assert.equal(nonAdminLogin.status, 403);

    const nonAdminAnalytics = await fetch(`${baseUrl}/api/admin/analytics`, {
      headers: { Authorization: 'Bearer regular-user-token' },
    });
    assert.equal(nonAdminAnalytics.status, 403);

    const roleAdminAnalytics = await fetch(`${baseUrl}/api/admin/analytics`, {
      headers: { Authorization: 'Bearer role-admin-token' },
    });
    assert.equal(roleAdminAnalytics.status, 200);

    const goodLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@mcs.local', password: 'secret-pass' }),
    });
    assert.equal(goodLogin.status, 200);
    const loginJson = await goodLogin.json();
    assert.equal(loginJson.accessToken, 'valid-admin-token');

    const adminAnalytics = await fetch(`${baseUrl}/api/admin/analytics`, {
      headers: { Authorization: `Bearer ${loginJson.accessToken}` },
    });
    assert.equal(adminAnalytics.status, 200);
    const analyticsJson = await adminAnalytics.json();
    assert.equal(analyticsJson.totalEvents, 4);
    assert.equal(analyticsJson.counts.knowledge_search, 1);

    // 7. Enquiries POST
    const badEnquiry = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Meera',
        email: 'not-an-email',
        service: 'Financial Consultancy',
        message: 'Need loan guidance',
      }),
    });
    assert.equal(badEnquiry.status, 400);

    const goodEnquiry = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Meera Shah',
        email: 'meera@example.com',
        phone: '+91 98765 43210',
        service: 'Financial Consultancy',
        message: 'Looking for home loan advisory.',
      }),
    });
    assert.equal(goodEnquiry.status, 201);
    const stored = await readFile(path.join(tempDir, 'enquiries.jsonl'), 'utf8');
    assert.match(stored, /Meera Shah/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('AI endpoint returns 503 when OPENAI_API_KEY missing, 504 on timeout, and 429 on rate limit', async () => {
  const missingKeyApp = createApp({
    config: createMockConfig({ openAiApiKey: '' }),
    supabaseClients: {
      getPublicClient: () => null,
      getAuthenticatedClient: () => null,
      getServiceClient: () => null,
    },
  });
  const s1 = await startTestServer(missingKeyApp);
  try {
    const ready = await fetch(`${s1.baseUrl}/api/ready`);
    assert.equal(ready.status, 503);

    const res = await fetch(`${s1.baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }),
    });
    assert.equal(res.status, 503);
  } finally {
    await new Promise((resolve) => s1.server.close(resolve));
  }

  const slowFetch = (_url, init) =>
    new Promise((_resolve, reject) => {
      init.signal.addEventListener('abort', () => {
        const err = new Error('Timed out');
        err.name = 'TimeoutError';
        reject(err);
      });
    });

  const timeoutAndLimitApp = createApp({
    config: createMockConfig(),
    supabaseClients: createMockSupabase(),
    fetchImpl: slowFetch,
    aiTimeoutMs: 40,
    aiRateLimitMax: 2,
  });
  const s2 = await startTestServer(timeoutAndLimitApp);
  try {
    const r1 = await fetch(`${s2.baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Q1' }] }),
    });
    assert.equal(r1.status, 504);

    const r2 = await fetch(`${s2.baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Q2' }] }),
    });
    assert.equal(r2.status, 504);

    const r3 = await fetch(`${s2.baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Q3' }] }),
    });
    assert.equal(r3.status, 429);
    assert.ok(r3.headers.get('retry-after'));
  } finally {
    await new Promise((resolve) => s2.server.close(resolve));
  }
});

test('loadConfig rejects insecure production configuration and non-https webhooks', () => {
  const prev = { ...process.env };
  try {
    delete process.env.TRUST_PROXY;
    process.env.NODE_ENV = 'production';
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-key';
    process.env.CORS_ORIGIN = '*';
    assert.throws(() => loadConfig(), /wildcard CORS_ORIGIN/i);

    process.env.CORS_ORIGIN = 'https://mangalconsultancy.com';
    process.env.ENQUIRY_WEBHOOK_URL = 'http://insecure.example.com/hook';
    assert.throws(() => loadConfig(), /https:\/\//i);

    process.env.ENQUIRY_WEBHOOK_URL = 'https://hooks.example.com/enquiry';
    const cfg = loadConfig();
    assert.equal(cfg.trustProxy, 1);
    assert.deepEqual(cfg.corsOrigins, ['https://mangalconsultancy.com']);
  } finally {
    process.env = prev;
  }
});
