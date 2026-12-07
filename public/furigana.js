const kanjiRuns = /[\p{Script=Han}々]+/gu;
const kanaReading = /^[\p{Script=Hiragana}ー]+$/u;

// These words have fixed readings in the curriculum's grammar hints.
const grammarReadings = {
  行: 'い', 動詞: 'どうし', 形: 'けい', 語幹: 'ごかん', 動作: 'どうさ',
  痛: 'いた', 一度: 'いちど', 一度言: 'いちどい', 願: 'ねが', 入: 'はい',
  来: 'き', 人: 'ひと', 場所: 'ばしょ', 貸: 'か', 大丈夫: 'だいじょうぶ',
  前: 'まえ', 中: 'なか', 形容詞: 'けいようし',
};

export function grammarFurigana(value) {
  return Array.from(value.matchAll(kanjiRuns), ([text]) => ({ text, reading: grammarReadings[text] }));
}

export function furiganaSpans(value, annotations) {
  if (!Array.isArray(annotations)) return [];
  const runs = Array.from(value.matchAll(kanjiRuns));
  const spans = [];
  let next = 0;
  for (const entry of annotations) {
    const index = runs.findIndex(([text], i) => i >= next && text === entry?.text);
    if (index === -1) continue;
    next = index + 1;
    const reading = entry.reading;
    if (typeof reading !== 'string' || reading.length > 60 || !kanaReading.test(reading)) continue;
    const match = runs[index];
    spans.push({ start: match.index, end: match.index + match[0].length, reading });
  }
  return spans;
}

export function renderFurigana(element, value, annotations) {
  const spans = furiganaSpans(value, annotations);
  if (!spans.length) {
    element.textContent = value;
    return;
  }
  const document = element.ownerDocument;
  const contents = document.createDocumentFragment();
  let cursor = 0;
  for (const { start, end, reading } of spans) {
    const ruby = document.createElement('ruby');
    ruby.lang = 'ja';
    const pronunciation = document.createElement('rt');
    pronunciation.textContent = reading;
    const opening = document.createElement('rp');
    opening.textContent = '(';
    const closing = document.createElement('rp');
    closing.textContent = ')';
    ruby.append(value.slice(start, end), opening, pronunciation, closing);
    contents.append(value.slice(cursor, start), ruby);
    cursor = end;
  }
  contents.append(value.slice(cursor));
  element.replaceChildren(contents);
}
