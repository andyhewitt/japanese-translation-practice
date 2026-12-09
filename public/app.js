import { curriculum, findScene, places, preparedPromptKeys, promptKey } from './curriculum.js';
import { grammarFurigana, renderFurigana } from './furigana.js';
import { applyFeedback, chooseExercise, mastered, masteryTarget, newProfile, recordExercise, shouldResumeExercise } from './progress.js';

const element = (id) => document.getElementById(id);
const storageKey = 'hibi-practice-v1';
const verdictLabels = { correct: 'Correct', alternative: 'Natural alternative', revise: 'Needs revision' };
const freeVerdictLabels = { natural: 'Sounds natural', revise: 'Needs revision', not_japanese: 'Japanese needed' };
const views = ['practice', 'free-practice', 'progress'];
let canSave = true;
let profile = loadProfile();
let busy = false;
let freeBusy = false;
let offeredStart = false;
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

function notify(text = '', error = false, signIn = false, inFeedback = false) {
  message = text;
  isError = error;
  const status = element('exercise-status');
  const destination = element(inFeedback ? 'feedback-status' : 'answer-status');
  if (status.parentElement !== destination) destination.append(status);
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
  const hasPattern = Boolean(pattern.target);
  text('exercise-level', pattern.level ?? scene.category);
  text('exercise-place', places[scene.place]);
  element('exercise-review').hidden = !exercise.review;
  text('context', exercise.context);
  text('prompt', exercise.prompt);
  element('pattern-name').parentElement.hidden = !hasPattern;
  text('pattern-name', hasPattern ? pattern.title : '');
  const target = pattern.target ?? '';
  renderFurigana(element('pattern-expression'), target, grammarFurigana(target));
  text('goal', pattern.canDo ?? '© 2020 The University of Tokyo');
  const lesson = element('lesson');
  const book = pattern.level === 'A1' ? 'Starter' : 'Elementary 1';
  lesson.href = pattern.source;
  lesson.textContent = hasPattern ? 'Irodori ' + book + ' · Lesson ' + pattern.lesson : 'Business Scene Dialogue';
  lesson.title = pattern.canDo ?? 'Source and citation for this dialogue';
  element('business-license').hidden = hasPattern;
  element('answer').value = profile.draft;
  element('answer').readOnly = busy;
  text('count', profile.draft.length + ' / 500');
  text('next', exercise.feedback ? 'Next exercise' : 'Skip exercise');
  text('submit', busy ? 'Please wait…' : exercise.attempts ? 'Check again' : 'Check translation');
  element('submit').disabled = busy;
  element('next').disabled = busy;
  element('variation').disabled = busy;
  element('variation').hidden = !hasPattern;
  element('follow-up').disabled = busy;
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
  element('path-detail').hidden = !hasPattern;
  text('path-detail', 'Current pattern · ' + Math.min(credits, masteryTarget) + ' of ' + masteryTarget + ' situations');
  renderFeedback(hasPattern);
  renderStatus();
}

function renderFeedback(hasPattern) {
  const { checkedAnswer, feedback, event } = profile.exercise;
  const panel = element('feedback');
  const next = element('next');
  const nextContainer = element(feedback ? 'feedback-actions' : 'answer-actions');
  if (next.parentElement !== nextContainer) nextContainer.append(next);
  panel.hidden = !feedback;
  element('follow-up').hidden = !hasPattern || (feedback?.verdict !== 'revise' && feedback?.verdict !== 'alternative');
  updateActionPriority();
  if (!feedback) return;
  text('verdict', verdictLabels[feedback.verdict]);
  element('verdict').dataset.verdict = feedback.verdict;
  const readings = feedback.furigana;
  element('feedback-attempt').hidden = !checkedAnswer;
  renderFurigana(element('submitted-translation'), checkedAnswer ?? '', readings?.answer);
  renderFurigana(element('worked'), feedback.whatWorked, readings?.whatWorked);
  element('answer-correction').hidden = !feedback.correction;
  text('correction-title', feedback.verdict === 'alternative' ? 'Try the target pattern' : 'What to improve');
  renderFurigana(element('correction'), feedback.correction, readings?.correction);
  renderFurigana(element('grammar-title'), feedback.grammarTitle || 'Grammar to keep', readings?.grammarTitle);
  renderFurigana(element('grammar'), feedback.grammar, readings?.grammar);
  renderFurigana(element('example-ja'), feedback.exampleJapanese, readings?.exampleJapanese);
  text('example-en', feedback.exampleEnglish);
  renderFurigana(element('reference'), feedback.reference, readings?.reference);
  const legacyReadings = readings ? '' : feedback.readings?.value ?? '';
  text('readings', legacyReadings);
  element('readings').hidden = !legacyReadings;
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
    const readings = item.feedback.furigana;
    const lines = [
      ['en', verdictLabels[item.feedback.verdict]],
      ['ja', item.answer, 'Your translation', readings?.answer],
      ['en', item.feedback.correction, item.feedback.verdict === 'alternative' ? 'Try the target pattern' : 'What to improve', readings?.correction],
      ['en', item.feedback.grammar, '', readings?.grammar],
      ['ja', item.feedback.reference, 'Reference translation', readings?.reference],
    ];
    for (const [lang, value, label, annotations] of lines) {
      if (!value) continue;
      const line = document.createElement('p');
      if (label) {
        const caption = document.createElement('strong');
        caption.className = 'attempt-label';
        caption.textContent = label;
        line.append(caption);
      }
      const content = document.createElement('span');
      content.lang = lang;
      renderFurigana(content, value, annotations);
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

async function showVariation(followUp = false) {
  const exercise = profile.exercise;
  if (!navigator.onLine) {
    notify('You’re offline. Reconnect to generate a question, or continue with a prepared exercise.', true, false, followUp);
    return;
  }
  busy = true;
  notify(followUp ? 'Preparing a follow-up for this pattern…' : 'Preparing a new exercise…', false, false, followUp);
  render();
  let generated = false;
  try {
    const recent = [...profile.recentVariations, ...profile.history.map(({ prompt }) => prompt)];
    const avoid = [...new Set(recent)].filter((prompt) => !preparedPromptKeys.has(promptKey(prompt))).slice(0, 8);
    const practice = followUp ? {
      context: exercise.context,
      correction: exercise.feedback.correction.slice(0, 500),
      grammar: exercise.feedback.grammar.slice(0, 500),
    } : undefined;
    const variation = await post('variation', { scene: exercise.scene, previous: exercise.prompt, avoid, practice });
    const key = promptKey(variation.prompt);
    if (!key || preparedPromptKeys.has(key) || [exercise.prompt, ...recent].some((prompt) => promptKey(prompt) === key)) {
      notify('That question was a repeat. Try generating again or continue with a prepared exercise.', true, false, followUp);
      return;
    }
    profile.exercise = { ...exercise, ...variation, variation, attempts: 0, feedback: null, checkedAnswer: null, event: '' };
    profile.recentVariations.unshift(variation.prompt);
    profile.recentVariations = profile.recentVariations.slice(0, 100);
    profile.draft = '';
    save();
    notify();
    generated = true;
  } catch (error) {
    notify(getError(error), true, error.code === 'sign_in_required', followUp);
  } finally {
    busy = false;
    render();
    if (!element('practice').hidden) {
      if (generated) element('prompt').focus();
      else if (followUp) element('follow-up').focus({ preventScroll: true });
    }
  }
}

function mayLeaveDraft() {
  return !shouldResumeExercise(profile) || window.confirm('Switch exercise and discard this draft?');
}

function nextExercise() {
  notify();
  createExercise();
  render();
  element('prompt').focus();
}

function openView(name) {
  for (const view of views) {
    element(view).hidden = view !== name;
    const tab = element(view + '-tab');
    if (view === name) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  const url = new URL(window.location.href);
  if (name === 'free-practice') url.searchParams.set('view', 'free');
  else if (url.searchParams.get('view') === 'free') url.searchParams.delete('view');
  if (url.searchParams.get('resume') === 'practice') url.searchParams.delete('resume');
  if (url.href !== window.location.href) window.history.replaceState(null, '', url);
  if (name === 'practice') {
    if (!profile.exercise) createExercise();
    render();
    if (!profile.start && !offeredStart) {
      offeredStart = true;
      element('level-dialog').showModal();
    }
  } else if (name === 'free-practice') {
    renderFreePractice();
  } else {
    renderProgress();
  }
}

function setFreeStatus(message = '', error = false, signIn = false) {
  const status = element('free-status');
  status.textContent = message || (!navigator.onLine ? 'You’re offline. Reconnect to check your sentence.' :
    !canSave ? 'Device storage is unavailable. Your draft may be lost when you close this page.' : '');
  status.dataset.error = String(error);
  element('free-sign-in').hidden = !signIn;
}

function renderFreePractice() {
  const { draft, checkedSentence, feedback } = profile.freePractice;
  const result = draft.trim() === checkedSentence ? feedback : null;
  text('free-count', draft.length + ' / 500');
  element('free-submit').disabled = freeBusy;
  element('free-answer').readOnly = freeBusy;
  text('free-submit', freeBusy ? 'Checking sentence…' : 'Check sentence');
  element('free-feedback').hidden = !result;
  if (!result) return;
  text('free-verdict', freeVerdictLabels[result.verdict]);
  element('free-verdict').dataset.verdict = result.verdict === 'natural' ? 'correct' : 'revise';
  renderFurigana(element('free-explanation'), result.explanation, result.furigana?.explanation);
  element('free-reference').hidden = !result.naturalJapanese;
  renderFurigana(element('free-natural'), result.naturalJapanese, result.furigana?.naturalJapanese);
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
element('follow-up').addEventListener('click', () => {
  const verdict = profile.exercise.feedback?.verdict;
  if (!busy && (verdict === 'revise' || verdict === 'alternative') && mayLeaveDraft()) void showVariation(true);
});
for (const view of views) {
  element(view + '-tab').addEventListener('click', () => openView(view));
}

element('free-answer').addEventListener('input', (event) => {
  profile.freePractice.draft = event.target.value;
  save();
  if (element('free-sign-in').hidden) setFreeStatus();
  renderFreePractice();
});

element('free-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (freeBusy) return;
  const sentence = profile.freePractice.draft.trim();
  if (!sentence) {
    setFreeStatus('Write a sentence in Japanese first.', true);
    element('free-answer').focus();
    return;
  }
  if (!navigator.onLine) {
    setFreeStatus('You’re offline. Reconnect to check your sentence.', true);
    return;
  }
  freeBusy = true;
  setFreeStatus('Checking your sentence…');
  renderFreePractice();
  let reviewed = false;
  try {
    const feedback = await post('free-feedback', { sentence });
    Object.assign(profile.freePractice, { checkedSentence: sentence, feedback });
    save();
    setFreeStatus();
    reviewed = true;
  } catch (error) {
    setFreeStatus(getError(error), true, error.code === 'sign_in_required');
  } finally {
    freeBusy = false;
    renderFreePractice();
    if (reviewed && !element('free-practice').hidden) element('free-feedback-title').focus();
  }
});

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

for (const eventName of ['online', 'offline']) {
  window.addEventListener(eventName, () => {
    if (!busy) notify();
    if (!freeBusy && element('free-sign-in').hidden) setFreeStatus();
  });
}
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

element('free-answer').value = profile.freePractice.draft;
setFreeStatus();
const pageParams = new URLSearchParams(window.location.search);
const initialView = pageParams.get('view') === 'free' ? 'free-practice' : 'practice';
if (initialView === 'practice' && profile.exercise && pageParams.get('resume') !== 'practice' &&
    !shouldResumeExercise(profile)) createExercise();
openView(initialView);
