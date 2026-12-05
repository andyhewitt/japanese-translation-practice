import assert from 'node:assert/strict';
import test from 'node:test';
import { curriculum, places } from '../public/curriculum.js';
import { applyFeedback, chooseExercise, mastered, newProfile, recordExercise } from '../public/progress.js';
import { api } from '../server/tutor.js';

const good = {
  verdict: 'correct',
  whatWorked: 'Your request is polite.',
  correction: '',
  grammarTitle: 'Polite requests with ください',
  grammar: 'Add ください after the item you are requesting.',
  exampleJapanese: '緑茶をください。',
  exampleEnglish: 'Green tea, please.',
  reference: 'アイスコーヒーを一つください。',
  readings: { value: '一つ (ひとつ)' },
};

test('mastery requires correct first attempts in three distinct situations and starts review tomorrow', () => {
  const profile = newProfile();
  const now = new Date(2026, 6, 10, 16).getTime();
  const tomorrow = new Date(2026, 6, 11).getTime();
  const pattern = curriculum[0];
  const [first, second, third, fourth] = pattern.scenes;
  function attempt(scene, verdict, attempts = 0) {
    const exercise = { attempts, scene: scene.id, prompt: scene.prompt, review: false };
    return applyFeedback(profile, exercise, scene, pattern, scene.reference, { ...good, verdict }, now);
  }

  assert.equal(attempt(first, 'alternative'), '');
  assert.equal(attempt(first, 'correct', 1), '');
  assert.equal(attempt(second, 'correct'), 'credit');
  assert.equal(attempt(second, 'correct'), '');
  assert.equal(attempt(third, 'correct'), 'credit');
  assert.equal(attempt(fourth, 'correct'), 'mastered');
  assert.ok(mastered(profile, pattern));
  assert.equal(chooseExercise(profile, tomorrow - 1, () => 0).pattern.id, curriculum[1].id);
  const review = chooseExercise(profile, tomorrow);
  assert.equal(review.pattern.id, pattern.id);
  assert.equal(review.review, true);
});

test('an A2 start, an explicit clinic choice, and skipping select the expected scenes', () => {
  const profile = { ...newProfile(), start: 'A2' };
  assert.equal(chooseExercise(profile).pattern.level, 'A2');
  profile.place = 'clinic';
  const { scene } = chooseExercise(profile);
  assert.equal(scene.place, 'clinic');
  profile.seen = { [scene.id]: Date.now() };
  assert.notEqual(chooseExercise(profile).scene.id, scene.id);
});

test('shuffle changes the first prompt and plays every A1 prompt before repeating', () => {
  const now = Date.UTC(2026, 11, 5);
  let profile = { ...newProfile(), start: 'A1' };
  const a1 = curriculum.filter(({ level }) => level === 'A1');
  const expected = new Set(a1.flatMap(({ scenes }) => scenes.map(({ id }) => id)));
  assert.notEqual(chooseExercise(profile, now, () => 0).scene.id,
    chooseExercise(profile, now, () => 0.99).scene.id);

  let last;
  for (let i = 0; i < expected.size; i++) {
    const selection = chooseExercise(profile, now, () => 0.3);
    if (i === 1) assert.notEqual(selection.pattern.id, last.pattern.id);
    assert.equal(selection.pattern.level, 'A1');
    recordExercise(profile, selection, now);
    if (i === 5) profile = JSON.parse(JSON.stringify(profile));
    last = selection;
  }
  assert.deepEqual(new Set(Object.keys(profile.seen)), expected);
  assert.notEqual(chooseExercise(profile, now, () => 0.3).scene.id, last.scene.id);
});

test('workplace shows A2 office practice and its already-seen prompts stay seen in the wider pool', () => {
  const profile = { ...newProfile(), start: 'A2', place: 'work' };
  const now = Date.UTC(2026, 11, 5);
  const offices = new Set(curriculum.filter(({ level }) => level === 'A2')
    .flatMap(({ scenes }) => scenes.filter(({ place }) => place === 'work').map(({ id }) => id)));
  const officePatterns = new Set();
  for (let i = 0; i < offices.size; i++) {
    const selection = chooseExercise(profile, now, () => 0.5);
    recordExercise(profile, selection, now);
    officePatterns.add(selection.pattern.id);
  }
  assert.deepEqual(new Set(Object.keys(profile.seen)), offices);
  assert.deepEqual(officePatterns, new Set(['lateness', 'permission', 'meeting', 'work-problem']));
  profile.place = '';
  const otherCount = curriculum.filter(({ level }) => level === 'A2')
    .flatMap(({ scenes }) => scenes).length - offices.size;
  for (let i = 0; i < otherCount; i++) {
    const selection = chooseExercise(profile, now, () => 0.5);
    assert(!offices.has(selection.scene.id));
    assert(!profile.seen[selection.scene.id]);
    recordExercise(profile, selection, now);
  }
  const afterRotation = chooseExercise(profile, now, () => 0.5);
  assert(profile.seen[afterRotation.scene.id]);
});

test('due reviews draw a fresh scene and skipping one yields a regular prompt', () => {
  const profile = { ...newProfile(), start: 'A1' };
  const now = Date.UTC(2026, 11, 5);
  const pattern = curriculum[0];
  const practiced = pattern.scenes.slice(0, 3).map(({ id }) => id);
  profile.seen = Object.fromEntries(practiced.map((id) => [id, now - 1000]));
  profile.credit[pattern.id] = { scenes: practiced, due: now };
  const review = chooseExercise(profile, now, () => 0);
  assert(review.review);
  assert.equal(review.pattern.id, pattern.id);
  assert(!practiced.includes(review.scene.id));
  recordExercise(profile, review, now);
  assert.equal(chooseExercise(profile, now, () => 0).review, false);
});

test('prepared questions are unique and every topic is masterable in each of its situations', () => {
  const ids = new Set();
  const prompts = new Set();
  for (const { scenes } of curriculum) {
    const counts = {};
    for (const { id, place, prompt } of scenes) {
      assert(Object.hasOwn(places, place));
      counts[place] = (counts[place] ?? 0) + 1;
      assert(!ids.has(id), id);
      assert(!prompts.has(prompt), prompt);
      ids.add(id);
      prompts.add(prompt);
    }
    assert(Object.values(counts).every((count) => count >= 3));
  }
});

function request(route, data, extraHeaders) {
  return new Request('https://example.com/api/' + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
    body: JSON.stringify(data),
  });
}

function modelResponse(data) {
  return Response.json({ status: 'completed', output: [
    { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(data) }] },
  ] });
}

test('structured GPT feedback uses the server credential and the selected exercise', async () => {
  const answer = 'あいすこーひーをひとつください';
  const response = await api(request('feedback', { scene: 'ordering-1', answer }),
    { OPENAI_API_KEY: 'test-key', OPENAI_MODEL: 'test-model' }, async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      assert.equal(options.headers.Authorization, 'Bearer test-key');
      const body = JSON.parse(options.body);
      assert.equal(body.model, 'test-model');
      assert.equal(body.store, false);
      assert.equal(body.text.format.type, 'json_schema');
      assert.equal(body.text.format.strict, true);
      assert.equal(JSON.parse(body.input[1].content).answer, answer);
      assert.equal(JSON.parse(body.input[1].content).English, curriculum[0].scenes[0].prompt);
      return modelResponse(good);
    });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), good);
});

test('variation stays tied to the selected curriculum objective', async () => {
  const variant = {
    context: 'You’re at a café counter. Speak to the barista.',
    prompt: 'A small hot chocolate, please.',
    reference: '小さいホットチョコレートをください。',
  };
  const response = await api(request('variation', { scene: 'ordering-1' }),
    { OPENAI_API_KEY: 'test-key' }, async (_url, options) => {
      const body = JSON.parse(options.body);
      assert.equal(body.text.format.name, 'exercise');
      assert.equal(JSON.parse(body.input[1].content).objective, curriculum[0].canDo);
      return modelResponse(variant);
    });
  assert.deepEqual(await response.json(), variant);
});

test('variation requests reject a generated repeat of a recent prompt', async () => {
  const previous = 'A small hot chocolate, please.';
  const response = await api(request('variation', { scene: 'ordering-1', avoid: [previous, null] }),
    { OPENAI_API_KEY: 'test-key' }, async (_url, options) => {
      const body = JSON.parse(options.body);
      assert.deepEqual(JSON.parse(body.input[1].content).recentPrompts, [previous]);
      return modelResponse({
        context: 'You’re ordering at a café. Speak to the barista.',
        prompt: previous,
        reference: '小さいホットチョコレートをください。',
      });
    });
  assert.equal(response.status, 502);
});

test('a missing key and a cross-site submission never reach GPT', async () => {
  const mustNotFetch = () => assert.fail('Unexpected model call');
  const payload = { scene: 'ordering-1', answer: 'これをください。' };
  assert.equal((await api(request('feedback', payload), {}, mustNotFetch)).status, 503);
  assert.equal((await api(request('feedback', payload, { origin: 'https://other.example' }),
    { OPENAI_API_KEY: 'test-key' }, mustNotFetch)).status, 403);
});

test('an incomplete response is retryable without fictitious feedback', async () => {
  const response = await api(request('feedback', { scene: 'ordering-1', answer: 'これをください。' }),
    { OPENAI_API_KEY: 'test-key' }, async () => Response.json({ status: 'incomplete', output: [] }));
  assert.equal(response.status, 502);
  assert.match((await response.json()).error, /try again/);
});

test('a provider failure reports an actionable cause without logging the raw response', async (t) => {
  const cases = [
    [401, 'invalid_api_key', 'credential_rejected', /rejected the API key/],
    [403, 'insufficient_permissions', 'permission_denied', /permission/],
    [404, 'model_not_found', 'model_unavailable', /model/],
    [429, 'insufficient_quota', 'quota_exhausted', /billing/],
    [429, 'credit_balance_exhausted', 'quota_exhausted', /credit balance is empty/],
    [429, 'organization_spend_limit_exceeded', 'quota_exhausted', /organization reached its spend limit/],
    [429, 'rate_limit_exceeded', 'rate_limited', /rate limit/],
  ];
  const warn = t.mock.method(console, 'warn', () => {});
  for (const [status, providerCode, code, message] of cases) {
    const response = await api(request('feedback', { scene: 'ordering-1', answer: 'これをください。' }),
      { OPENAI_API_KEY: 'private-value' }, async () => Response.json({
        error: { code: providerCode, type: code === 'quota_exhausted' ? 'insufficient_quota' : null, message: 'private-value' },
      }, { status, headers: { 'x-request-id': 'req_test123' } }));
    assert.equal(response.status, 502);
    const payload = await response.json();
    assert.equal(payload.code, code, warn.mock.calls.at(-1).arguments.join(' '));
    assert.match(payload.error, message);
    const [, details] = warn.mock.calls.at(-1).arguments;
    assert.equal(details.upstreamStatus, status);
    assert.equal(details.requestId, 'req_test123');
  }
  assert.doesNotMatch(JSON.stringify(warn.mock.calls.map(({ arguments: args }) => args)), /private-value/);
});
