import { getApp } from '../server/app.js';

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const rewrittenPath = url.searchParams.get('__vercel_path');
  if (rewrittenPath !== null) {
    url.searchParams.delete('__vercel_path');
    const qs = url.searchParams.toString();
    req.url = `/api/${rewrittenPath}${qs ? `?${qs}` : ''}`;
  }

  const app = await getApp();
  return app(req, res);
}
