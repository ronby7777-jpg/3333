import { createApp } from '../server.mjs';

let app;
export default async function handler(request, response) {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED;
  if (!url) {
    response.statusCode = 503;
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    return response.end(JSON.stringify({ error: '請在 Vercel 專案連接 PostgreSQL 並設定 DATABASE_URL。' }));
  }
  app ??= createApp({ url, secure: true }).catch(error => {
    app = undefined;
    throw error;
  });
  const { server } = await app;
  return server.listeners('request')[0](request, response);
}
