import assert from 'node:assert/strict';
import test from 'node:test';
import { curriculum, findScene, places, practiceBank, promptKey } from '../public/curriculum.js';
import { furiganaSpans, grammarFurigana } from '../public/furigana.js';
import { applyFeedback, chooseExercise, mastered, newProfile, recordExercise, shouldResumeExercise } from '../public/progress.js';
import { businessDialogues } from '../public/business-dialogues.js';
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
  assert.deepEqual(officePatterns, new Set([
    'lateness', 'permission', 'meeting', 'work-problem', 'language-help', 'work-estimates',
  ]));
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

test('new situation filters offer both levels and rotate through their prompts', () => {
  const now = Date.UTC(2026, 11, 5);
  for (const place of ['home', 'community', 'learning', 'services']) {
    for (const level of ['A1', 'A2']) {
      const profile = { ...newProfile(), start: level, place };
      const matching = curriculum.filter((pattern) => pattern.level === level)
        .flatMap(({ scenes }) => scenes.filter((scene) => scene.place === place));
      assert(matching.length >= 3, place + ' ' + level);
      for (const _ of matching) {
        const selection = chooseExercise(profile, now, () => 0.4);
        assert.equal(selection.pattern.level, level);
        assert.equal(selection.scene.place, place);
        assert(!profile.seen[selection.scene.id]);
        recordExercise(profile, selection, now);
      }
      assert.deepEqual(new Set(Object.keys(profile.seen)), new Set(matching.map(({ id }) => id)));
    }
  }
});

test('older rotation data keeps already seen questions behind the newly added ones', () => {
  const now = Date.UTC(2026, 11, 5);
  const profile = { ...newProfile(), start: 'A2', place: 'work' };
  profile.rotationStarts['A2:work'] = now - 100;
  const previousPatterns = new Set(['lateness', 'permission', 'meeting', 'work-problem']);
  for (const { id, scenes } of curriculum.filter(({ id }) => previousPatterns.has(id))) {
    const officeScenes = scenes.filter(({ place }) => place === 'work');
    for (const scene of officeScenes) profile.seen[scene.id] = now;
    profile.credit[id] = { scenes: officeScenes.slice(0, 3).map((scene) => scene.id), due: now + 86400000 };
  }
  const selection = chooseExercise(profile, now, () => 0);
  assert.equal(selection.scene.place, 'work');
  assert(!previousPatterns.has(selection.pattern.id));
  assert(mastered(profile, findScene('work-problem-1').pattern));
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

test('business dialogues rotate across categories, without repeating or assigning mastery credit', () => {
  const profile = { ...newProfile(), start: 'A1', place: 'business' };
  const now = Date.UTC(2026, 11, 5);
  const seen = new Set();
  const categories = new Set();
  for (let i = 0; i < businessDialogues.scenes.length; i++) {
    const selection = chooseExercise(profile, now, () => 0.2);
    const { scene, pattern } = selection;
    assert(!seen.has(scene.id));
    assert.deepEqual(findScene(scene.id), { scene, pattern });
    assert.equal(selection.review, false);
    if (i < 4) assert(!categories.has(scene.category));
    seen.add(scene.id);
    categories.add(scene.category);
    recordExercise(profile, selection, now);
  }
  const selected = findScene(profile.exercise.scene);
  assert.equal(applyFeedback(profile, profile.exercise, selected.scene, selected.pattern, '練習です。', good, now), '');
  assert.deepEqual(profile.credit, {});
  assert.equal(profile.history[0].pattern, businessDialogues.id);
  assert.notEqual(chooseExercise(profile, now, () => 0.2).scene.id, profile.exercise.scene);
});

test('an unfinished answer resumes but a blank or already checked answer can advance', () => {
  const profile = newProfile();
  recordExercise(profile, chooseExercise(profile, Date.now(), () => 0));
  assert.equal(shouldResumeExercise(profile), false);
  profile.draft = '練習中です。';
  assert.equal(shouldResumeExercise(profile), true);
  profile.exercise.checkedAnswer = profile.draft;
  assert.equal(shouldResumeExercise(profile), false);
  profile.draft = '修正中です。';
  assert.equal(shouldResumeExercise(profile), true);
});

test('prepared questions are unique and every topic is masterable in each of its situations', () => {
  const ids = new Set();
  const prompts = new Set();
  for (const { scenes } of practiceBank) {
    const counts = {};
    for (const { id, place, prompt } of scenes) {
      assert(Object.hasOwn(places, place));
      counts[place] = (counts[place] ?? 0) + 1;
      assert(!ids.has(id), id);
      assert(!prompts.has(promptKey(prompt)), prompt);
      ids.add(id);
      prompts.add(promptKey(prompt));
    }
    assert(Object.values(counts).every((count) => count >= 3));
  }
});

test('grammar hints have a reading for every kanji run', () => {
  for (const { target } of curriculum) {
    const readings = grammarFurigana(target);
    assert.equal(furiganaSpans(target, readings).length, readings.length, target);
  }
});

test('furigana aligns repeated kanji with their own readings and ignores invalid entries', () => {
  const value = '今日、小学校に行く。次は学校へ行列。';
  const readings = [
    { text: '今日', reading: 'きょう' },
    { text: '駅', reading: 'えき' },
    { text: '小学校', reading: '<img>' },
    { text: '行', reading: 'い' },
    { text: '次', reading: '' },
    { text: '学校', reading: 'がっこう' },
    { text: '行列', reading: 'ぎょうれつ' },
  ];
  assert.deepEqual(furiganaSpans(value, readings).map(({ start, end, reading }) => [value.slice(start, end), reading]), [
    ['今日', 'きょう'], ['行', 'い'], ['学校', 'がっこう'], ['行列', 'ぎょうれつ'],
  ]);
  assert.deepEqual(furiganaSpans(value), []);
  assert.deepEqual(furiganaSpans('かなだけ。', readings), []);
  assert.deepEqual(furiganaSpans('上と上', [{ text: '上', reading: '' }, { text: '上', reading: 'うえ' }]),
    [{ start: 2, end: 3, reading: 'うえ' }]);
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

test('free practice reviews a Japanese sentence without a curriculum exercise', async () => {
  const result = {
    verdict: 'revise',
    explanation: 'Use に to mark the destination of 行きました.',
    naturalJapanese: '昨日、駅に行きました。',
    furigana: {
      naturalJapanese: [{ text: '昨日', reading: 'きのう' }, { text: '駅', reading: 'えき' }, { text: '行', reading: 'い' }],
      explanation: [{ text: '行', reading: 'い' }],
    },
  };
  const response = await api(request('free-feedback', { sentence: '  昨日、駅を行きました。  ' }),
    { OPENAI_API_KEY: 'test-key' }, async (_url, options) => {
      const body = JSON.parse(options.body);
      assert.equal(body.text.format.name, 'free_practice_feedback');
      assert.deepEqual(body.text.format.schema.properties.furigana.required, ['explanation', 'naturalJapanese']);
      assert.deepEqual(JSON.parse(body.input[1].content), { sentence: '昨日、駅を行きました。' });
      return modelResponse(result);
    });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), result);
});

test('free practice validates input and requires a natural Japanese result for a revision', async () => {
  const env = { OPENAI_API_KEY: 'test-key' };
  for (const sentence of [' ', 'あ'.repeat(501)]) {
    const response = await api(request('free-feedback', { sentence }), env, () => assert.fail('Unexpected model call'));
    assert.equal(response.status, 400);
  }
  const response = await api(request('free-feedback', { sentence: '駅を行きました。' }), env,
    async () => modelResponse({ verdict: 'revise', explanation: 'Use に.', naturalJapanese: '' }));
  assert.equal(response.status, 502);
  const noJapanese = await api(request('free-feedback', { sentence: 'I went to the station.' }), env,
    async () => modelResponse({ verdict: 'not_japanese', explanation: 'Enter the sentence in Japanese.', naturalJapanese: '' }));
  assert.equal(noJapanese.status, 200);
  assert.equal((await noJapanese.json()).verdict, 'not_japanese');
});

test('structured GPT feedback uses the server credential and the selected exercise', async () => {
  const answer = 'あいすこーひーをひとつください';
  const result = {
    ...good,
    furigana: {
      whatWorked: [], correction: [], grammarTitle: [], grammar: [],
      exampleJapanese: [{ text: '緑茶', reading: 'りょくちゃ' }],
      reference: [{ text: '一', reading: 'ひと' }],
      answer: [],
    },
  };
  const response = await api(request('feedback', { scene: 'ordering-1', answer }),
    { OPENAI_API_KEY: 'test-key', OPENAI_MODEL: 'test-model' }, async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      assert.equal(options.headers.Authorization, 'Bearer test-key');
      const body = JSON.parse(options.body);
      assert.equal(body.model, 'test-model');
      assert.equal(body.reasoning, undefined);
      assert.equal(body.store, false);
      assert.equal(body.text.format.type, 'json_schema');
      assert.equal(body.text.format.strict, true);
      assert.deepEqual(body.text.format.schema.properties.furigana.required, Object.keys(result.furigana));
      assert.equal(JSON.parse(body.input[1].content).answer, answer);
      assert.equal(JSON.parse(body.input[1].content).English, curriculum[0].scenes[0].prompt);
      assert.equal(JSON.parse(body.input[1].content).target, curriculum[0].target);
      assert.match(body.input[0].content, /name the actual Japanese construction/);
      return modelResponse(result);
    });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), result);
});

test('BSD answers use the matching reference without requiring curriculum grammar', async () => {
  const scene = businessDialogues.scenes[0];
  const response = await api(request('feedback', { scene: scene.id, answer: scene.reference }),
    { OPENAI_API_KEY: 'test-key' }, async (_url, options) => {
      const { input } = JSON.parse(options.body);
      const data = JSON.parse(input[1].content);
      assert.equal(data.English, scene.prompt);
      assert.equal(data.reference, scene.reference);
      assert.equal(data.target, undefined);
      assert.match(input[0].content, /no required grammar/);
      return modelResponse({ ...good, reference: scene.reference });
    });
  assert.equal(response.status, 200);
});

test('a revision must explain a change to the submitted wording', async () => {
  const body = { scene: 'ordering-1', answer: '冷たいコーヒーを一人ください。' };
  const missing = await api(request('feedback', body), { OPENAI_API_KEY: 'test-key' },
    async () => modelResponse({ ...good, verdict: 'revise', correction: '' }));
  assert.equal(missing.status, 502);

  const correction = 'Use 「一杯」 in place of 「一人」. 「一人」 counts people, and 「一杯」 counts cups or servings.';
  const response = await api(request('feedback', body), { OPENAI_API_KEY: 'test-key' },
    async () => modelResponse({ ...good, verdict: 'revise', correction }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).correction, correction);
});

test('Luna retries incomplete feedback at medium reasoning after trying low first', async () => {
  const efforts = [];
  const body = { scene: 'ordering-1', answer: 'アイスコーヒーを一杯お願いします。' };
  const correction = 'Your wording works. To use the target, say 「アイスコーヒーを一杯ください」.';
  const response = await api(request('feedback', body), { OPENAI_API_KEY: 'test-key' }, async (_url, options) => {
    const { reasoning } = JSON.parse(options.body);
    efforts.push(reasoning.effort);
    return modelResponse({ ...good, verdict: 'alternative', correction: reasoning.effort === 'low' ? '' : correction });
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).correction, correction);
  assert.deepEqual(efforts, ['low', 'medium']);
});

test('feedback retries a Japanese correction and keeps Japanese examples in the English rewrite', async () => {
  const body = { scene: 'ordering-1', answer: 'アイスコーヒーを一人ください。' };
  const japanese = '「一人」は人を数えるので、飲み物には「一杯」を使いましょう。';
  const english = 'Use 「一杯」 for a cup. 「一人」 counts people.';
  for (const first of [japanese, 'Use 「一杯」. 「一人」は人を数えます。']) {
    let calls = 0;
    const response = await api(request('feedback', body), { OPENAI_API_KEY: 'test-key' }, async () =>
      modelResponse({ ...good, verdict: 'revise', correction: calls++ === 0 ? first : english }));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).correction, english);
    assert.equal(calls, 2);
  }

  const unusable = await api(request('feedback', body), { OPENAI_API_KEY: 'test-key' },
    async () => modelResponse({ ...good, verdict: 'revise', correction: japanese }));
  assert.equal(unusable.status, 502);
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
      assert.equal(body.model, 'gpt-6-luna');
      assert.deepEqual(body.reasoning, { effort: 'low' });
      assert.equal(JSON.parse(body.input[1].content).objective, curriculum[0].canDo);
      assert.equal(JSON.parse(body.input[1].content).practice, undefined);
      return modelResponse(variant);
    });
  assert.deepEqual(await response.json(), variant);
});

test('a follow-up uses the corrected expression and context while keeping the exercise pattern', async () => {
  const practice = {
    context: 'You’re buying a snack. Speak politely to the cashier.',
    grammar: 'Use ください after the item you’re requesting.',
    correction: 'Make a polite request instead of stating what you want.',
  };
  const variant = {
    context: 'You’re choosing a muffin at a bakery. Speak politely to the cashier.',
    prompt: 'Two blueberry muffins, please.',
    reference: 'ブルーベリーマフィンを二つください。',
  };
  const response = await api(request('variation', { scene: 'ordering-1', practice }),
    { OPENAI_API_KEY: 'test-key' }, async (_url, options) => {
      const body = JSON.parse(options.body);
      const data = JSON.parse(body.input[1].content);
      assert.deepEqual(data.practice, practice);
      assert.equal(data.patternName, curriculum[0].title);
      assert.equal(data.target, curriculum[0].target);
      assert.match(body.input[0].content, /corrected expression a natural fit/);
      return modelResponse(variant);
    });
  assert.equal(response.status, 200);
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

test('variation retries an unusable model reply and returns a fresh question', async () => {
  const previous = 'A small hot chocolate, please.';
  const fresh = {
    context: 'You’re ordering at a café. Speak politely to the barista.',
    prompt: 'One large herbal tea, please.',
    reference: '大きいハーブティーを一つください。',
  };
  for (const bad of [
    { ...fresh, prompt: previous },
    { ...fresh, prompt: previous.toUpperCase().replace('.', '!') },
    { ...fresh, context: 'Ask politely using ください.' },
    { ...fresh, reference: 'One large herbal tea, please.' },
  ]) {
    const replies = [bad, fresh];
    const response = await api(request('variation', { scene: 'ordering-1', previous }),
      { OPENAI_API_KEY: 'test-key' }, async () => modelResponse(replies.shift()));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), fresh);
    assert.equal(replies.length, 0);
  }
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
