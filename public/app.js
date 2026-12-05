import { curriculum, findScene, places } from './curriculum.js';
import { applyFeedback, chooseExercise, mastered, masteryTarget, newProfile, recordExercise } from './progress.js';

const element = (id) => document.getElementById(id);
const storageKey = 'hibi-practice-v1';
const verdictLabels = { correct: 'Correct', alternative: 'Natural alternative', revise: 'Needs revision' };
let canSave = true;
let profile = loadProfile();
let busy = false;
let installPrompt;
let message = '';
let isError = false;

function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const result = { ...newProfile(), ...saved };
    result.seen ??= {};
    for (const { scene, time } of result.history) {
      result.seen[scene] ??= time;
    }
    if (result.place && !Object.hasOwn(places, result.place)) result.place = '';
    if (result.exercise && !findScene(result.exercise.scene)) {
      result.exercise = null;
      result.draft = '';
    }
    if (result.exercise) result.seen[result.exercise.scene] ??= Date.now();
    return result;
  } catch {
    return newProfile();
  }
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {
    canSave = false;
  }
}

function createExercise() {
  recordExercise(profile, chooseExercise(profile));
  profile.draft = '';
  save();
}

function notify(text = '', error = false, signIn = false) {
  message = text;
  isError = error;
  element('sign-in').hidden = !signIn;
  renderStatus();
}

function renderStatus() {
  let status = message;
  if (!status && !navigator.onLine) status = 'You’re offline. Reconnect to get GPT feedback.';
  if (!status && !canSave) status = 'Device storage is unavailable. Progress may be lost when you close this page.';
  element('connection').textContent = status;
  element('connection').dataset.error = String(isError);
}

function text(id, value) {
  element(id).textContent = value;
}

function render() {
  const exercise = profile.exercise;
  const { scene, pattern } = findScene(exercise.scene);
  text('exercise-level', pattern.level);
  text('exercise-place', places[scene.place]);
  element('exercise-review').hidden = !exercise.review;
  text('context', exercise.context);
  text('prompt', exercise.prompt);
  text('goal', pattern.canDo);
  const lesson = element('lesson');
  const book = pattern.level === 'A1' ? 'Starter' : 'Elementary 1';
  lesson.href = pattern.source;
  lesson.textContent = 'Irodori ' + book + ' · Lesson ' + pattern.lesson;
  lesson.title = pattern.canDo;
  element('answer').value = profile.draft;
  element('answer').readOnly = busy;
  text('count', profile.draft.length + ' / 500');
  text('next', exercise.feedback ? 'Next exercise' : 'Skip exercise');
  text('submit', busy ? 'Please wait…' : exercise.attempts ? 'Check again' : 'Check translation');
  element('submit').disabled = busy;
  element('next').disabled = busy;
  element('variation').disabled = busy;
  element('change-level').disabled = busy;

  for (const button of element('places').children) {
    button.setAttribute('aria-pressed', String(button.dataset.place === profile.place));
    button.disabled = busy;
  }

  const enrolled = curriculum.filter((entry) => profile.start !== 'A2' || entry.level === 'A2');
  const total = enrolled.filter((entry) => mastered(profile, entry)).length;
  text('path-summary', total + ' of ' + enrolled.length + ' patterns mastered');
  element('mastery').max = enrolled.length;
  element('mastery').value = total;
  const credits = profile.credit[pattern.id]?.scenes.length ?? 0;
  text('path-detail', 'Current pattern · ' + Math.min(credits, masteryTarget) + ' of ' + masteryTarget + ' situations');
  renderFeedback();
  renderStatus();
}

function renderFeedback() {
  const { feedback, event } = profile.exercise;
  const panel = element('feedback');
  const next = element('next');
  const nextContainer = feedback ? panel : element('answer-actions');
  if (next.parentElement !== nextContainer) nextContainer.append(next);
  panel.hidden = !feedback;
  updateActionPriority();
  if (!feedback) return;
  text('verdict', verdictLabels[feedback.verdict]);
  element('verdict').dataset.verdict = feedback.verdict;
  text('worked', feedback.whatWorked);
  text('correction', feedback.correction);
  text('grammar-title', feedback.grammarTitle || 'Grammar to keep');
  text('grammar', feedback.grammar);
  text('example-ja', feedback.exampleJapanese);
  text('example-en', feedback.exampleEnglish);
  text('reference', feedback.reference);
  text('readings', feedback.readings.value);
  const messages = {
    mastered: 'Pattern mastered. Your first review is due tomorrow.',
    credit: 'One new situation counts toward mastery.',
    reviewed: 'Review complete.',
  };
  text('credit-event', messages[event] ?? '');
}

function updateActionPriority() {
  const { feedback, checkedAnswer } = profile.exercise;
  const accepted = feedback?.verdict === 'correct' || feedback?.verdict === 'alternative';
  const canContinue = accepted && checkedAnswer === profile.draft.trim();
  element('submit').className = canContinue ? 'quiet' : 'primary';
  element('next').className = canContinue ? 'primary' : 'quiet';
}

function renderProgress() {
  const patterns = element('patterns');
  patterns.replaceChildren();
  for (const pattern of curriculum) {
    const row = document.createElement('div');
    const name = document.createElement('strong');
    const count = document.createElement('span');
    name.textContent = pattern.level + ' · ' + pattern.title;
    const record = profile.credit[pattern.id];
    if (mastered(profile, pattern)) {
      count.textContent = record.due <= Date.now() ? 'Review due' : 'Mastered';
    } else {
      count.textContent = (record?.scenes.length ?? 0) + ' / ' + masteryTarget;
    }
    row.append(name, count);
    patterns.append(row);
  }
  const history = element('history');
  history.replaceChildren();
  if (!profile.history.length) {
    const empty = document.createElement('p');
    empty.textContent = 'Your submitted translations will appear here.';
    history.append(empty);
  }
  for (const item of profile.history.slice(0, 12)) {
    const entry = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = item.prompt;
    entry.append(summary);
    const lines = [
      ['en', verdictLabels[item.feedback.verdict]],
      ['ja', item.answer, 'Your translation'],
      ['en', item.feedback.grammar],
      ['ja', item.feedback.reference, 'Reference translation'],
    ];
    for (const [lang, value, label] of lines) {
      const line = document.createElement('p');
      if (label) {
        const caption = document.createElement('strong');
        caption.className = 'attempt-label';
        caption.textContent = label;
        line.append(caption);
      }
      const content = document.createElement('span');
      content.lang = lang;
      content.textContent = value;
      line.append(content);
      entry.append(line);
    }
    history.append(entry);
  }
}

async function post(route, data) {
  const response = await fetch('/api/' + route, {
    method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  if (response.type === 'opaqueredirect' || response.status === 401) {
    throw Object.assign(new Error('Sign in again, then retry. Your draft stays on this device.'), { code: 'sign_in_required' });
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The tutor is temporarily unavailable. Please try again.');
  }
  if (!response.ok) throw new Error(payload.error || 'The tutor could not respond. Please try again.');
  return payload;
}

function getError(error) {
  return error instanceof TypeError ? 'Connection lost. Please reconnect and retry.' : error.message;
}

function promptKey(prompt) {
  return prompt.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

const preparedPromptKeys = new Set(curriculum.flatMap(({ scenes }) => scenes.map(({ prompt }) => promptKey(prompt))));

async function showVariation() {
  const exercise = profile.exercise;
  if (!navigator.onLine) {
    notify('You’re offline. Reconnect to generate a variation, or skip to a prepared exercise.', true);
    return;
  }
  busy = true;
  notify('Preparing a new exercise…');
  render();
  try {
    const recent = [...profile.recentVariations, ...profile.history.map(({ prompt }) => prompt)];
    const avoid = [...new Set(recent)].filter((prompt) => !preparedPromptKeys.has(promptKey(prompt))).slice(0, 8);
    const variation = await post('variation', { scene: exercise.scene, previous: exercise.prompt, avoid });
    const key = promptKey(variation.prompt);
    if (!key || preparedPromptKeys.has(key) || [exercise.prompt, ...recent].some((prompt) => promptKey(prompt) === key)) {
      notify('That variation repeated a question. Try generating again or skip to a prepared exercise.', true);
      return;
    }
    profile.exercise = { ...exercise, ...variation, variation, attempts: 0, feedback: null, checkedAnswer: null, event: '' };
    profile.recentVariations.unshift(variation.prompt);
    profile.recentVariations = profile.recentVariations.slice(0, 100);
    profile.draft = '';
    save();
    notify();
  } catch (error) {
    notify(getError(error), true, error.code === 'sign_in_required');
  } finally {
    busy = false;
    render();
  }
}

function mayLeaveDraft() {
  return !profile.draft.trim() || profile.exercise.checkedAnswer === profile.draft.trim() ||
    window.confirm('Switch exercise and discard this draft?');
}

function nextExercise() {
  notify();
  createExercise();
  render();
  element('prompt').focus();
}

function openView(name) {
  const isPractice = name === 'practice';
  element('practice').hidden = !isPractice;
  element('progress').hidden = isPractice;
  element('practice-tab').removeAttribute('aria-current');
  element('progress-tab').removeAttribute('aria-current');
  element(name + '-tab').setAttribute('aria-current', 'page');
  if (!isPractice) renderProgress();
}

for (const [place, label] of [['', 'Any situation'], ...Object.entries(places)]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.place = place;
  button.addEventListener('click', () => {
    if (busy || profile.place === place || !mayLeaveDraft()) return;
    profile.place = place;
    nextExercise();
  });
  element('places').append(button);
}

element('answer').addEventListener('input', (event) => {
  profile.draft = event.target.value;
  save();
  text('count', profile.draft.length + ' / 500');
  updateActionPriority();
  if ((isError && element('sign-in').hidden) || !canSave) notify();
});

element('answer-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy) return;
  const answer = profile.draft.trim();
  if (!answer) {
    notify('Write your Japanese translation first.', true);
    element('answer').focus();
    return;
  }
  if (!navigator.onLine) {
    notify('You’re offline. Reconnect and submit your saved draft.', true);
    return;
  }

  const exercise = profile.exercise;
  const { scene, pattern } = findScene(exercise.scene);
  busy = true;
  notify('Checking your translation…');
  render();
  let reviewed = false;
  try {
    const feedback = await post('feedback', { scene: scene.id, answer, variation: exercise.variation });
    applyFeedback(profile, exercise, scene, pattern, answer, feedback);
    exercise.checkedAnswer = answer;
    save();
    notify();
    reviewed = true;
  } catch (error) {
    notify(getError(error), true, error.code === 'sign_in_required');
  } finally {
    busy = false;
    render();
    if (!element('progress').hidden) renderProgress();
    if (reviewed && !element('practice').hidden) element('feedback-title').focus();
  }
});

element('next').addEventListener('click', () => {
  if (!busy && mayLeaveDraft()) nextExercise();
});
element('variation').addEventListener('click', () => {
  if (!busy && mayLeaveDraft()) void showVariation();
});
element('practice-tab').addEventListener('click', () => openView('practice'));
element('progress-tab').addEventListener('click', () => openView('progress'));
element('change-level').addEventListener('click', () => element('level-dialog').showModal());

for (const button of element('level-dialog').querySelectorAll('[data-level]')) {
  button.addEventListener('click', () => {
    const level = button.dataset.level;
    if (profile.start === level || busy) {
      element('level-dialog').close();
      return;
    }
    if (!mayLeaveDraft()) return;
    profile.start = level;
    profile.place = '';
    element('level-dialog').close();
    nextExercise();
  });
}

window.addEventListener('online', () => { if (!busy) notify(); });
window.addEventListener('offline', () => { if (!busy) notify(); });
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => { element('install').hidden = true; });
element('install').hidden = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
element('install').addEventListener('click', async () => {
  if (!installPrompt) {
    element('install-dialog').showModal();
    return;
  }
  await installPrompt.prompt();
  installPrompt = undefined;
});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

if (!profile.exercise) createExercise();
render();
if (!profile.start) element('level-dialog').showModal();
