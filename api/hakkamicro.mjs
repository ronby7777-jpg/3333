import { createApp } from '../server.mjs';

let app;
export default async function handler(request, response) {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED;
  if (!url) {
    response.statusCode = 503;
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    return response.end(JSON.stringify({ code: 'DATABASE_NOT_CONFIGURED', error: '雲端資料庫尚未連線。' }));
  }
  app ??= createApp({ url, secure: true }).catch(error => {
    app = undefined;
    throw error;
  });
  const { server } = await app;
  return server.listeners('request')[0](request, response);
}
