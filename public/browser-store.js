const key = 'hakkamicro-progress-v1';
const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' });
const intervals = [1, 3, 7, 14, 30];
const tracks = ['listening', 'speaking'];
const moveDay = (day, offset) => new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10);

export function createBrowserStore(catalog, storage, clock = () => new Date()) {
  return (path, body) => {
    if (path === 'catalog') return catalog;
    const data = JSON.parse(storage.getItem(key) ?? 'null') ?? { settings: null, attempts: [], reviews: {} };
    const today = calendar.format(clock());
    if (path === 'settings') {
      data.settings = body;
      storage.setItem(key, JSON.stringify(data));
      return data.settings;
    }
    if (path === 'attempts') {
      if (!data.settings) throw new Error('請先完成學習設定。');
      if (!data.attempts.some(attempt => attempt.id === body.id)) {
        data.attempts.push({ ...body, day: today });
        for (const track of tracks) {
          if (body[track] == null) continue;
          const id = [body.phrase, body.accent, track].join('/');
          const box = body[track] ? Math.min((data.reviews[id]?.box ?? -1) + 1, intervals.length - 1) : -1;
          data.reviews[id] = {
            phrase: body.phrase, accent: body.accent, track, box,
            due: moveDay(today, box < 0 ? 0 : intervals[box])
          };
        }
        storage.setItem(key, JSON.stringify(data));
      }
    }
    const days = new Set(data.attempts.map(attempt => attempt.day));
    const stats = new Map();
    let streak = 0;
    for (let day = days.has(today) ? today : moveDay(today, -1); days.has(day); day = moveDay(day, -1)) streak++;
    for (const attempt of data.attempts) {
      const { accent, listening, speaking } = attempt;
      const progress = stats.get(accent) ?? { accent, listening: 0, correct: 0, speaking: 0, confident: 0 };
      progress.listening += Number(listening != null);
      progress.correct += listening ?? 0;
      progress.speaking += Number(speaking != null);
      progress.confident += speaking ?? 0;
      stats.set(accent, progress);
    }
    const due = Object.values(data.reviews).filter(review => review.due <= today)
      .sort((first, second) => first.due.localeCompare(second.due));
    return { settings: data.settings, due, streak, stats: [...stats.values()] };
  };
}
