import { curriculum } from './curriculum.js';

export const masteryTarget = 3;

export function newProfile() {
  return {
    start: null, place: '', credit: {}, history: [], exercise: null, draft: '', lastReview: false,
    seen: {}, rotationStarts: {}, recentVariations: [],
  };
}

export function mastered(profile, pattern) {
  return (profile.credit[pattern.id]?.scenes.length ?? 0) >= masteryTarget;
}

function sceneLastSeen(profile, scene) {
  return profile.seen[scene.id] ?? 0;
}

function withoutCurrent(entries, profile) {
  const others = entries.filter(({ scene }) => scene.id !== profile.exercise?.scene);
  return others.length ? others : entries;
}

export function chooseExercise(profile, now = Date.now(), random = Math.random) {
  const inPlace = (scene) => !profile.place || scene.place === profile.place;
  const available = curriculum.filter(({ scenes }) => scenes.some(inPlace));
  const starter = available.filter(({ level }) => level === 'A1');
  const elementary = available.filter(({ level }) => level === 'A2');
  // Start at A1 until mastered. A venue with no prompts at the current level can use the other level.
  const useStarter = !elementary.length ||
    (profile.start !== 'A2' && starter.some((pattern) => !mastered(profile, pattern)));
  const active = useStarter ? starter : elementary;
  const entries = (patterns) => patterns.flatMap((pattern) => pattern.scenes.filter(inPlace)
    .map((scene) => ({ pattern, scene })));
  const pick = (pool) => pool[Math.floor(random() * pool.length)];

  const reviewPatterns = !useStarter && profile.start !== 'A2' ? available : active;
  if (!(profile.exercise?.review ?? profile.lastReview)) {
    const due = reviewPatterns.filter((pattern) => {
      const day = profile.credit[pattern.id]?.due;
      return mastered(profile, pattern) && day && day <= now;
    }).sort((a, b) => profile.credit[a.id].due - profile.credit[b.id].due)[0];
    if (due) {
      const candidates = withoutCurrent(entries([due]), profile);
      const oldest = Math.min(...candidates.map(({ scene }) => sceneLastSeen(profile, scene)));
      return { ...pick(candidates.filter(({ scene }) => sceneLastSeen(profile, scene) === oldest)), review: true };
    }
  }

  const pool = entries(active);
  const key = active[0].level + ':' + profile.place;
  let start = profile.rotationStarts[key] ?? 0;
  let remaining = pool.filter(({ scene }) => !profile.seen[scene.id] || sceneLastSeen(profile, scene) <= start);
  if (!remaining.length) {
    start = Math.max(...pool.map(({ scene }) => sceneLastSeen(profile, scene)));
    remaining = pool;
  }
  remaining = withoutCurrent(remaining, profile);
  const lastPattern = pool.find(({ scene }) => scene.id === profile.exercise?.scene)?.pattern.id;
  const different = remaining.filter(({ pattern }) => pattern.id !== lastPattern);
  if (different.length) remaining = different;
  const forCredit = remaining.filter(({ pattern, scene }) =>
    !mastered(profile, pattern) && !profile.credit[pattern.id]?.scenes.includes(scene.id));
  return { ...pick(forCredit.length ? forCredit : remaining), review: false, rotation: { key, start } };
}

export function recordExercise(profile, selection, now = Date.now()) {
  const { scene, review, rotation } = selection;
  if (rotation) profile.rotationStarts[rotation.key] = rotation.start;
  // Keep exposures ordered even when two are recorded within the same millisecond.
  profile.seen[scene.id] = Math.max(now, ...Object.values(profile.seen)) + 1;
  profile.exercise = { scene: scene.id, prompt: scene.prompt, context: scene.context, attempts: 0, review };
}

function nextReview(now, days) {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function applyFeedback(profile, exercise, scene, pattern, answer, feedback, now = Date.now()) {
  const first = exercise.attempts === 0;
  const usedPattern = feedback.verdict === 'correct';
  const progress = profile.credit[pattern.id] ?? { scenes: [], reviews: 0, due: null };
  let event = '';
  if (first && usedPattern && !mastered(profile, pattern) && !progress.scenes.includes(scene.id)) {
    progress.scenes.push(scene.id);
    event = 'credit';
    if (progress.scenes.length === masteryTarget) {
      progress.due = nextReview(now, 1);
      event = 'mastered';
    }
  } else if (exercise.review && usedPattern) {
    progress.reviews = first ? progress.reviews + 1 : 0;
    progress.due = nextReview(now, [1, 3, 7, 14, 30][Math.min(progress.reviews, 4)]);
    event = 'reviewed';
  }
  profile.credit[pattern.id] = progress;
  profile.lastReview = exercise.review;
  profile.history.unshift({ scene: scene.id, pattern: pattern.id, time: now, prompt: exercise.prompt, answer, feedback });
  profile.history = profile.history.slice(0, 50);
  exercise.attempts += 1;
  exercise.feedback = feedback;
  exercise.event = event;
  return event;
}
