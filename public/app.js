const view = document.querySelector('#view');
const status = document.querySelector('#status');
const settingsButton = document.querySelector('#settings');
const state = { catalog: null, today: null };
let browserStore;
let disposePractice = () => {};

function node(tag, text, attrs = {}) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  for (const [name, value] of Object.entries(attrs)) item.setAttribute(name, value);
  return item;
}

function button(label, action, className = '') {
  const item = node('button', label, { type: 'button', class: className });
  item.addEventListener('click', () => Promise.resolve().then(action).catch(report));
  return item;
}

function report(error) {
  status.textContent = error.message;
}

function show(...elements) {
  disposePractice();
  disposePractice = () => {};
  view.replaceChildren(...elements);
  const heading = view.querySelector('h1');
  heading?.setAttribute('tabindex', '-1');
  heading?.focus({ preventScroll: true });
}

async function api(path, method = 'GET', body) {
  if (browserStore) return browserStore(path, body);
  const response = await fetch('/api/' + path, {
    method,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  });
  const data = await response.json();
  if (path === 'catalog' && response.status === 503 && data.code === 'DATABASE_NOT_CONFIGURED') {
    const [{ createBrowserStore }, catalog] = await Promise.all([
      import('/browser-store.js'),
      fetch('/catalog.json').then(result => {
        if (!result.ok) throw new Error('暫時無法載入教材。');
        return result.json();
      })
    ]);
    browserStore = createBrowserStore(catalog, localStorage);
    return catalog;
  }
  if (!response.ok) throw new Error(data.error);
  return data;
}

function select(label, options, current) {
  const container = node('label', label);
  const input = node('select');
  for (const [value, text] of options) input.append(node('option', text, { value }));
  if (current != null) input.value = current;
  container.append(input);
  return [container, input];
}

const panel = () => node('section', '', { class: 'panel stack' });
const row = (...items) => {
  const container = node('div', '', { class: 'row' });
  container.append(...items);
  return container;
};
const accentName = id => state.catalog.accents.find(accent => accent.id === id)?.label ?? id;
const accentSamples = ['sixian', 'hailu', 'dapu', 'raoping', 'zhaoan', 'south'];

function settings() {
  if (!state.catalog) return;
  const previous = state.today?.settings ?? {};
  const form = node('form', '', { class: 'panel stack' });
  const levels = [['new', '剛開始'], ['some', '會一些'], ['confident', '能應付日常']];
  const [accentLabel, accent] = select('主修腔調',
    state.catalog.accents.map(item => [item.id, item.label]), previous.accent ?? 'sixian');
  const [listenLabel, listen] = select('聽力程度', levels, previous.listening);
  const [speakLabel, speak] = select('口說程度', levels, previous.speaking);
  const [minutesLabel, minutes] = select('每日目標', [3, 5, 10].map(time => [time, time + ' 分鐘']), previous.minutes);
  const submit = node('button', '儲存設定', { type: 'submit' });
  form.append(node('h1', '學習設定'));
  if (browserStore) form.append(node('p', '進度保存在這個瀏覽器。'));
  form.append(accentLabel, listenLabel, speakLabel, minutesLabel, row(submit, button('返回課程', home, 'quiet')));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
      await api('settings', 'PUT', { accent: accent.value, listening: listen.value, speaking: speak.value, minutes: Number(minutes.value) });
      await refreshProgress();
      home();
    } catch (error) { report(error); }
    finally { submit.disabled = false; }
  });
  show(form);
}

function home() {
  const today = state.today;
  const hero = node('section', '', { class: 'hero' });
  hero.append(node('h1', '留三分鐘，講一句客語。'));
  if (today?.settings) {
    hero.append(node('p', accentName(today.settings.accent) + '主修 · 每日 ' + today.settings.minutes +
      ' 分鐘 · 連續學習 ' + today.streak + ' 天'));
  }
  if (browserStore) hero.append(node('p', '進度保存在這個瀏覽器。'));
  const queue = today?.due ?? [];
  const first = queue[0];
  const target = first && state.catalog.lessons.find(lesson => lesson.phrases.some(phrase => phrase.id === first.phrase));
  const recommended = state.catalog.lessons[(today?.streak ?? 0) % state.catalog.lessons.length];
  hero.append(row(
    button('今日微任務', () => practice(recommended)),
    button('跨腔調練習', accentPractice, 'quiet'),
    ...(target ? [button('快速複習 · ' + queue.length, () => practice(target, first.accent, first))] : [])
  ));
  const library = node('section');
  library.append(node('h2', '情境微課程'));
  const grid = node('div', '', { class: 'grid' });
  for (const lesson of state.catalog.lessons) {
    const card = button('', () => practice(lesson), 'card');
    card.append(node('span', lesson.category + ' · ' + lesson.minutes + ' 分鐘', { class: 'muted' }),
      node('strong', lesson.title), node('span', lesson.scenario));
    grid.append(card);
  }
  library.append(grid);
  const record = panel();
  record.append(node('h2', '聽說進度'));
  for (const stat of today?.stats ?? []) {
    record.append(node('p', accentName(stat.accent) + ' · 聽讀答對 ' + (stat.correct ?? 0) + '／' + stat.listening +
      ' · 口說自評熟練 ' + (stat.confident ?? 0) + '／' + stat.speaking));
  }
  if (!today?.stats?.length) record.append(node('p', '完成第一個練習後，這裡會顯示你的進度。'));
  show(hero, library, record);
}

function audioPlayer(url, label, onError) {
  const audio = node('audio', '', { controls: '', src: url, preload: 'none', 'aria-label': label });
  audio.addEventListener('error', onError);
  const speed = button('慢速 0.75×', () => {
    audio.playbackRate = audio.playbackRate === 1 ? .75 : 1;
    speed.textContent = audio.playbackRate === 1 ? '慢速 0.75×' : '切回原速 1×';
  }, 'quiet');
  return row(audio, speed);
}

function accentPractice() {
  const content = panel();
  content.append(button('返回課程', home, 'quiet'), node('h1', '六腔對照試聽'),
    node('p', '依序聽各腔調的道謝、招呼和道別。'));
  const [label, accent] = select('試聽腔調', accentSamples.map(id => [id, accentName(id)]), state.today?.settings?.accent);
  const player = node('div', '', { class: 'stack' });
  const source = node('a', '來源：教育部臺灣客語拼音學習網', { href: 'https://happyhakka.moe.edu.tw/Advanced/qa_q1.html', target: '_blank', rel: 'noopener' });
  const transcript = ['恁仔細', '承蒙你', '勞瀝', '承蒙你', '勞力', '多謝'];
  function update() {
    const index = accentSamples.indexOf(accent.value);
    const message = node('p', '', { role: 'status' });
    player.replaceChildren(audioPlayer('https://happyhakka.moe.edu.tw/Advanced/sounds/qa_list/a2-' + (index + 1) + '.mp3',
      accentName(accent.value) + '示範', () => { message.textContent = '音檔暫時無法播放，請前往來源頁試聽。'; }),
    node('p', transcript[index] + ' · 大家好 · 正來尞'), message);
  }
  accent.addEventListener('change', update);
  update();
  content.append(label, player, source);
  show(content);
}

function practice(lesson, requested, review = null) {
  const start = Date.now();
  const attemptId = crypto.randomUUID();
  const phrase = lesson.phrases.find(item => item.id === review?.phrase) ??
    lesson.phrases.find(item => item.id.startsWith('verified-')) ?? lesson.phrases[0];
  const preferred = requested ?? state.today?.settings?.accent ?? 'sixian';
  const variant = phrase.variants.find(item => item.accent === preferred) ?? phrase.variants[0];
  const content = panel();
  const [accentLabel, accent] = select('本次練習腔調', phrase.variants.map(item => [item.accent, accentName(item.accent)]), variant.accent);
  accent.addEventListener('change', () => practice(lesson, accent.value, review));
  content.append(button('返回課程', home, 'quiet'), node('h1', lesson.title), node('p', variant.audio ? phrase.prompt : lesson.scenario), accentLabel);
  if (preferred !== variant.accent) content.append(node('p', '主修腔調教材準備中，本篇提供' + accentName(variant.accent) + '練習。'));
  const audioStatus = node('p', '', { role: 'status' });
  const sourceName = new URL(variant.source).hostname === 'happyhakka.moe.edu.tw' ? '教育部臺灣客語拼音學習網' : '哈客網路學院';
  const source = node('a', variant.audio ? '音源：' + sourceName : '到教育部網站試聽', { href: variant.source, target: '_blank', rel: 'noopener', class: 'button quiet' });
  const phraseLine = node('p', variant.text + (variant.roman ? ' · ' + variant.roman : ''));
  phraseLine.hidden = Boolean(variant.audio);
  const legend = node('legend', variant.audio ? '聽音選義' : '看句選義');
  if (variant.audio) {
    content.append(audioPlayer(variant.audio, accentName(variant.accent) + '示範', () => {
      audioStatus.textContent = '音檔暫時無法播放，可以改做看句選義。';
      phraseLine.hidden = false;
      legend.textContent = '看句選義';
    }), audioStatus);
  }
  content.append(row(source, button('顯示客語文字', () => { phraseLine.hidden = false; }, 'quiet')), phraseLine);

  const answer = node('fieldset');
  answer.append(legend);
  const distractors = phrase.id === 'verified-exam' ? ['先打招呼，再道別，最後道謝', '先道別，再道謝，最後打招呼'] :
    ['請稍等一下', '今天休息'];
  const choices = [phrase.meaning, ...distractors].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
  for (const choice of choices) {
    const label = node('label');
    label.append(node('input', '', { type: 'radio', name: 'answer', value: choice }), document.createTextNode(choice));
    answer.append(label);
  }
  const feedback = node('p', '', { role: 'status' });
  answer.addEventListener('change', () => {
    const correct = answer.querySelector(':checked')?.value === phrase.meaning;
    feedback.textContent = (correct ? '答對了。' : '再對照一下。') + '「' + variant.text + '」是「' + phrase.meaning + '」。' + phrase.note;
    phraseLine.hidden = false;
    for (const choice of answer.querySelectorAll('input')) choice.disabled = true;
  });
  content.append(answer, feedback);
  const speak = panel();
  speak.append(node('h2', '開口跟讀'), node('p', phrase.prompt));
  const hint = node('p', variant.text + (variant.roman ? ' · ' + variant.roman : ''));
  hint.hidden = true;
  speak.append(button('查看回覆提示', () => { hint.hidden = false; }, 'quiet'), hint);
  if (variant.audio) speak.append(audioPlayer(variant.audio, '跟讀示範', () => { hint.hidden = false; }));
  const [ratingLabel, rating] = select('口說自評', [['', '跳過口說'], ['0', '還需要練習'], ['1', '能自己說出來']], '');
  const cleanupRecorder = addRecorder(speak);
  const save = button('完成練習', async () => {
    const chosen = answer.querySelector(':checked');
    if (!chosen && rating.value === '') throw new Error('請先完成選義或口說自評。');
    if (!state.today) throw new Error('目前離線，請在恢復連線後重新開啟頁面以同步進度。');
    if (!state.today.settings) throw new Error('請先完成學習設定再儲存紀錄。');
    save.disabled = true;
    try {
      const progress = await api('attempts', 'POST', {
        id: attemptId, phrase: phrase.id, accent: variant.accent,
        listening: chosen ? Number(chosen.value === phrase.meaning) : null,
        speaking: rating.value === '' ? null : Number(rating.value)
      });
      Object.assign(state.today, progress);
      const summary = panel();
      summary.append(node('h1', '本次練習完成'),
        node('p', '1 句 · ' + Math.max(1, Math.round((Date.now() - start) / 1000)) + ' 秒 · 連續學習 ' + progress.streak + ' 天'),
        button('返回首頁', home));
      show(summary);
    } finally { save.disabled = false; }
  });
  speak.append(ratingLabel, save);
  show(content, speak);
  disposePractice = cleanupRecorder;
}

function addRecorder(container) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    container.append(node('p', '這個瀏覽器目前無法錄音，仍可自行跟讀與自評。'));
    return () => {};
  }
  let active = true;
  let stream;
  let recorder;
  let timer;
  let recordingUrl;
  const playback = node('audio', '', { controls: '', 'aria-label': '我的錄音' });
  playback.hidden = true;
  const toggle = button('開始錄音', async () => {
    if (recorder?.state === 'recording') {
      toggle.disabled = true;
      recorder.stop();
      return;
    }
    toggle.disabled = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active) { stream.getTracks().forEach(track => track.stop()); return; }
      recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        clearTimeout(timer);
        stream.getTracks().forEach(track => track.stop());
        if (!active) return;
        if (recordingUrl) URL.revokeObjectURL(recordingUrl);
        recordingUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
        playback.src = recordingUrl;
        playback.hidden = false;
        toggle.textContent = '重新錄音';
        toggle.disabled = false;
      };
      recorder.start();
      toggle.textContent = '停止錄音';
      timer = setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 30_000);
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      throw new Error('無法使用麥克風。你仍可直接跟讀並自評。');
    } finally { toggle.disabled = false; }
  }, 'quiet');
  container.append(row(toggle, playback), node('p', '錄音最多 30 秒，留在本頁回放。請對照示範音後自行評估。', { class: 'muted' }));
  return () => {
    active = false;
    clearTimeout(timer);
    if (recorder?.state === 'recording') recorder.stop();
    stream?.getTracks().forEach(track => track.stop());
    if (recordingUrl) URL.revokeObjectURL(recordingUrl);
  };
}

async function refreshProgress() {
  state.today = await api('today');
  status.textContent = '';
}

settingsButton.addEventListener('click', settings);
async function start() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js');
      const ready = await Promise.race([navigator.serviceWorker.ready, new Promise(resolve => setTimeout(resolve, 1200))]);
      ready?.active?.postMessage('cache-catalog');
    } catch { /* API and lessons still work without a service worker. */ }
  }
  state.catalog = await api('catalog');
  try { await refreshProgress(); }
  catch {
    status.textContent = '目前無法同步進度，已快取的課程仍可瀏覽。';
  }
  if (state.today && !state.today.settings) settings();
  else home();
}
start().catch(report);
