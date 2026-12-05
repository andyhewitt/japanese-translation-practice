import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../dist/server/index.js';

const base = 'https://hibi.example.workers.dev';
const owner = 'learner@example.com';
const env = { HIBI_ALLOWED_EMAIL: owner, OPENAI_API_KEY: 'test-key' };
const signedIn = (email) => ({ access: { getIdentity: async () => ({ email }) } });

function tutorRequest(route) {
  const data = route === 'free-feedback'
    ? { sentence: '昨日、駅に行きました。' }
    : { scene: 'ordering-1', answer: 'アイスコーヒーをください。' };
  return new Request(base + '/api/' + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

test('the deployed Worker fails closed when the allowed email is missing', async () => {
  const response = await worker.fetch(new Request(base), {}, signedIn(owner));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('an unsigned request cannot load the app or invoke any tutor endpoint', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected OpenAI request'));
  const page = await worker.fetch(new Request(base), env, {});
  assert.equal(page.status, 401);
  for (const route of ['feedback', 'variation', 'free-feedback']) {
    const response = await worker.fetch(tutorRequest(route), env, {});
    assert.equal(response.status, 401);
    assert.equal((await response.json()).code, 'sign_in_required');
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test('an authenticated email outside the allowlist cannot access GPT', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected OpenAI request'));
  const response = await worker.fetch(tutorRequest('feedback'), env, signedIn('other@example.com'));
  assert.equal(response.status, 403);
  assert.equal(fetch.mock.callCount(), 0);
});

test('an unavailable identity lookup denies the request before the tutor', async () => {
  const access = { async getIdentity() { throw new Error('Lookup failed'); } };
  const response = await worker.fetch(tutorRequest('variation'), env, { access });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'access_unavailable');
});

test('the approved email can load the PWA and reach the tutor', async (t) => {
  const feedback = {
    verdict: 'correct', whatWorked: 'Polite request.', correction: '',
    grammarTitle: 'Requests', grammar: 'Use ください to make a request.',
    exampleJapanese: '水をください。', exampleEnglish: 'Water, please.',
    reference: 'アイスコーヒーを一つください。', readings: { value: '' },
  };
  const fetch = t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    return Response.json({ status: 'completed', output: [{ content: [
      { type: 'output_text', text: JSON.stringify(feedback) },
    ] }] });
  });
  const context = signedIn(owner.toUpperCase());
  const page = await worker.fetch(new Request(base), env, context);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Sign in again/);
  const response = await worker.fetch(tutorRequest('feedback'), env, context);
  assert.deepEqual(await response.json(), feedback);
  assert.equal(fetch.mock.callCount(), 1);
});

test('the invite list admits only exact emails and takes precedence over the legacy setting', async (t) => {
  const guest = 'guest@example.net';
  const inviteEnv = {
    ...env,
    HIBI_ALLOWED_EMAIL: 'previous-owner@example.com',
    HIBI_ALLOWED_EMAILS: ` ${owner.toUpperCase()}, , ${guest} `,
  };
  for (const email of [owner, guest.toUpperCase()]) {
    assert.equal((await worker.fetch(new Request(base), inviteEnv, signedIn(email))).status, 200);
  }

  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected OpenAI request'));
  for (const email of ['previous-owner@example.com', 'other@example.net', guest + '.invalid', undefined]) {
    const context = signedIn(email);
    assert.equal((await worker.fetch(new Request(base), inviteEnv, context)).status, 403);
    for (const route of ['feedback', 'variation', 'free-feedback']) {
      assert.equal((await worker.fetch(tutorRequest(route), inviteEnv, context)).status, 403);
    }
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test('an explicitly empty invite list never falls back to the legacy owner', async () => {
  const response = await worker.fetch(new Request(base),
    { ...env, HIBI_ALLOWED_EMAILS: ' , ' }, signedIn(owner));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'access_unavailable');
});
