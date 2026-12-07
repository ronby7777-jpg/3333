import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(root, 'public');
const levels = ['new', 'some', 'confident'];
const intervals = [1, 3, 7, 14, 30];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const taipei = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' });
const moveDay = (day, offset) => new Date(Date.parse(day) + 86_400_000 * offset).toISOString().slice(0, 10);

async function openDatabase(url, path) {
  let raw;
  let exec;
  let close;
  if (url) {
    const { Client } = await import('pg');
    const client = new Client({ connectionString: url });
    await client.connect();
    raw = async (sql, params) => (await client.query(sql, params)).rows;
    exec = async sql => { await client.query(sql); };
    close = () => client.end();
  } else {
    const { DatabaseSync } = await import('node:sqlite');
    if (path !== ':memory:') await mkdir(dirname(resolve(path)), { recursive: true });
    const db = new DatabaseSync(path);
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
    raw = async (sql, params) => {
      const named = Object.fromEntries(params.map((value, i) => [String(i + 1), value]));
      const statement = db.prepare(sql);
      return params.length ? statement.all(named) : statement.all();
    };
    exec = async sql => db.exec(sql);
    close = () => db.close();
  }

  const query = (sql, ...params) => raw(sql, params);
  let pending = Promise.resolve();
  function transaction(work) {
    const job = pending.then(async () => {
      await exec(url ? 'BEGIN' : 'BEGIN IMMEDIATE');
      try {
        const result = await work(query, exec);
        await exec('COMMIT');
        return result;
      } catch (error) {
        await exec('ROLLBACK');
        throw error;
      }
    });
    pending = job.catch(() => {});
    return job;
  }
  try {
    await transaction(async (_, run) => {
      if (url) await run('SELECT pg_advisory_xact_lock(20380109)');
      await run('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)');
    });
    for (const file of ['001.sql', '002-seed.sql', '003-audio.sql', '004-verified-audio.sql']) {
      const sql = await readFile(resolve(root, 'db', file), 'utf8');
      await transaction(async (q, run) => {
        if (url) await run('SELECT pg_advisory_xact_lock(20380109)');
        if ((await q('SELECT name FROM migrations WHERE name=$1', file)).length) return;
        await run(sql);
        await q('INSERT INTO migrations VALUES ($1)', file);
      });
    }
  } catch (error) {
    await close();
    throw error;
  }
  return { transaction, close };
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readJson(request) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new HttpError(415, '請使用 JSON');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 8192) throw new HttpError(413, '資料過大');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw new HttpError(400, 'JSON 格式錯誤');
  }
}

async function catalog(q) {
  const accents = await q('SELECT * FROM accents');
  const lessons = await q("SELECT * FROM lessons ORDER BY CASE id WHEN 'work' THEN 0 WHEN 'family' THEN 1 WHEN 'life' THEN 2 ELSE 3 END");
  const phrases = await q('SELECT * FROM phrases ORDER BY id');
  const variants = await q('SELECT * FROM variants ORDER BY accent');
  return {
    accents,
    lessons: lessons.map(lesson => ({
      ...lesson,
      phrases: phrases.filter(phrase => phrase.lesson === lesson.id).map(phrase => ({
        ...phrase, variants: variants.filter(variant => variant.phrase === phrase.id)
      }))
    }))
  };
}

async function progress(q, id, today) {
  const due = await q('SELECT phrase, accent, track, due FROM reviews WHERE learner=$1 AND due<=$2 ORDER BY due, phrase, accent, track', id, today);
  const dates = await q('SELECT DISTINCT day FROM attempts WHERE learner=$1 ORDER BY day DESC', id);
  let cursor = dates[0]?.day === today ? today : moveDay(today, -1);
  let streak = 0;
  for (const { day } of dates) {
    if (day !== cursor) break;
    streak++;
    cursor = moveDay(cursor, -1);
  }
  const stats = await q('SELECT accent, COUNT(listening) AS listening, SUM(listening) AS correct, COUNT(speaking) AS speaking, SUM(speaking) AS confident FROM attempts WHERE learner=$1 GROUP BY accent ORDER BY accent', id);
  return { due, streak, stats };
}

async function saveAttempt(q, learner, data, today, postgres) {
  const { id, phrase, accent, listening = null, speaking = null } = data;
  if (!uuid.test(id ?? '') || typeof phrase !== 'string' || typeof accent !== 'string' ||
      ![null, 0, 1].includes(listening) || ![null, 0, 1].includes(speaking) ||
      (listening === null && speaking === null)) throw new HttpError(400, '練習資料有誤');

  if (postgres) await q('SELECT id FROM learners WHERE id=$1 FOR UPDATE', learner);
  const variant = await q('SELECT 1 FROM variants WHERE phrase=$1 AND accent=$2', phrase, accent);
  if (!variant.length) throw new HttpError(400, '這個句型沒有指定腔調的教材');
  const inserted = await q(
    'INSERT INTO attempts VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING RETURNING id',
    learner, id, phrase, accent, listening, speaking, today
  );
  if (!inserted.length) return;
  for (const [track, result] of Object.entries({ listening, speaking })) {
    if (result === null) continue;
    const [previous] = await q('SELECT box FROM reviews WHERE learner=$1 AND phrase=$2 AND accent=$3 AND track=$4',
      learner, phrase, accent, track);
    const box = result ? Math.min((previous?.box ?? -1) + 1, intervals.length - 1) : -1;
    const due = moveDay(today, result ? intervals[box] : 0);
    await q('INSERT INTO reviews VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (learner,phrase,accent,track) DO UPDATE SET box=excluded.box,due=excluded.due',
      learner, phrase, accent, track, box, due);
  }
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav'
};
const json = (response, data, status = 200) => {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
};

export async function createApp({ url, path = ':memory:', secure = false } = {}) {
  const db = await openDatabase(url, path);
  const server = createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      const pathname = new URL(request.url, 'http://localhost').pathname;
      const method = request.method;
      if (pathname === '/health' && method === 'GET') {
        await db.transaction(q => q('SELECT 1'));
        return json(response, { status: 'ok' });
      }
      if (pathname.startsWith('/api/')) {
        if (method !== 'GET' && request.headers['sec-fetch-site'] === 'cross-site') {
          throw new HttpError(403, '請從學習平台操作');
        }
        const body = ['PUT', 'POST'].includes(method) ? await readJson(request) : null;
        const cookie = request.headers.cookie?.match(/(?:^|;\s*)hakka_session=([^;]+)/)?.[1];
        const today = taipei.format(new Date());
        const data = await db.transaction(async q => {
          const [learner] = uuid.test(cookie ?? '') ? await q('SELECT * FROM learners WHERE id=$1', cookie) : [];
          if (pathname === '/api/catalog' && method === 'GET') return catalog(q);
          if (pathname === '/api/settings' && method === 'PUT') {
            const { accent, listening, speaking, minutes } = body;
            if (typeof accent !== 'string' || !levels.includes(listening) || !levels.includes(speaking) ||
                ![3, 5, 10].includes(minutes) || !(await q('SELECT id FROM accents WHERE id=$1', accent)).length) {
              throw new HttpError(400, '請確認腔調、程度與每日目標');
            }
            const id = learner?.id ?? randomUUID();
            const [settings] = await q('INSERT INTO learners VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO UPDATE SET accent=excluded.accent,listening=excluded.listening,speaking=excluded.speaking,minutes=excluded.minutes RETURNING accent,listening,speaking,minutes',
              id, accent, listening, speaking, minutes);
            return { session: id, settings };
          }
          if (pathname === '/api/today' && method === 'GET') {
            if (!learner) return { settings: null, due: [], streak: 0, stats: [] };
            const { accent, listening, speaking, minutes } = learner;
            return { settings: { accent, listening, speaking, minutes }, ...await progress(q, learner.id, today) };
          }
          if (pathname === '/api/attempts' && method === 'POST') {
            if (!learner) throw new HttpError(401, '請先完成學習設定');
            await saveAttempt(q, learner.id, body, today, Boolean(url));
            return progress(q, learner.id, today);
          }
          throw new HttpError(404, '找不到此功能');
        });
        if (data.session) {
          response.setHeader('Set-Cookie', 'hakka_session=' + data.session + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000' + (secure ? '; Secure' : ''));
          return json(response, data.settings);
        }
        return json(response, data);
      }
      if (method !== 'GET' && method !== 'HEAD') throw new HttpError(405, '不支援此方法');
      const file = resolve(publicDir, '.' + (pathname === '/' ? '/index.html' : decodeURIComponent(pathname)));
      const type = mime[extname(file)];
      if (!type || !file.startsWith(publicDir + sep)) throw new HttpError(404, '找不到檔案');
      const content = await readFile(file).catch(() => { throw new HttpError(404, '找不到檔案'); });
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Content-Length': content.length });
      response.end(method === 'HEAD' ? undefined : content);
    } catch (error) {
      if (!error.status) console.error(error);
      json(response, { error: error.status ? error.message : '服務暫時無法使用' }, error.status ?? 503);
    }
  });
  return { server, close: async () => {
    if (server.listening) await new Promise((resolveClose, reject) => server.close(error => error ? reject(error) : resolveClose()));
    await db.close();
  } };
}

if (globalThis.process?.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const production = process.env.NODE_ENV === 'production';
  const url = process.env.DATABASE_URL;
  if (production && !url) throw new Error('DATABASE_URL is required in production');
  const app = await createApp({ url, path: process.env.SQLITE_PATH || './data/hakkamicro.sqlite', secure: production });
  const port = Number(process.env.PORT || 3000);
  app.server.listen(port, '0.0.0.0', () => console.log('HakkaMicro listening on port ' + port));
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { await app.close(); });
}
