// Serves site/ on localhost with the document skeleton that publishing adds.
// Also backs Help answers (free model keys in .env), Contact messages
// (saved to messages.jsonl), the paid plans (QUIZ_TEST_KEY in .env unlocks them all here)
// and the admin page's visit counts, which have no place on localhost.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'site');
const inbox = path.join(__dirname, '..', 'messages.jsonl');
try { process.loadEnvFile(path.join(__dirname, '..', '.env')); } catch { /* no .env yet */ }
const port = +process.env.PORT || 8791;
// without a real Firebase project, accounts run on the local emulators (npm run emulators)
if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
  process.env.FIREBASE_AUTH_EMULATOR_HOST ||= 'localhost:9099';
  process.env.FIRESTORE_EMULATOR_HOST ||= 'localhost:8080';
}
const origins = [`http://localhost:${port}`, `http://127.0.0.1:${port}`];
const types = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json' };
const head = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">'
  + '<style>:root{color-scheme:light;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>';

const reply = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };

function readBody(req) {
  return new Promise((ok, bad) => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > 64000) { bad(new Error('too large')); req.destroy(); } });
    req.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { bad(e); } });
  });
}

async function api(req, res) {
  // only this app's own pages may spend the key or write to the inbox
  if (!origins.includes(req.headers.origin)) return reply(res, 403, { code: 'forbidden' });
  let body;
  try { body = await readBody(req); } catch { return reply(res, 400, { code: 'invalid_request' }); }
  if (req.url === '/api/contact') {
    fs.appendFile(inbox, JSON.stringify({ ...body, at: new Date().toISOString() }) + '\n', e => reply(res, e ? 500 : 200, { ok: !e }));
    return;
  }
  if (req.url === '/api/ask') {
    const { askFree, validPrompt } = await import('../functions/_lib/llm.mjs');
    if (!validPrompt(body.prompt)) return reply(res, 400, { code: 'invalid_request' });
    const answer = await askFree(body.prompt, process.env);
    return answer ? reply(res, 200, answer) : reply(res, 503, { code: 'unavailable' });
  }
  if (req.url === '/api/consent') {
    const { confirmConsent } = await import('../functions/_lib/consent.mjs');
    const [status, out] = await confirmConsent(body, process.env);
    return reply(res, status, out);
  }
  if (req.url === '/api/visit') {
    const { recordEvent } = await import('../functions/_lib/analytics.mjs');
    const [status, out] = await recordEvent(body, process.env);
    return reply(res, status, out);
  }
  if (req.url === '/api/admin') {
    const { adminStats } = await import('../functions/_lib/analytics.mjs');
    const [status, out] = await adminStats(body, process.env);
    return reply(res, status, out);
  }
  if (req.url === '/api/quiz') {
    const { quizPass } = await import('../functions/_lib/pass.mjs');
    const [status, out] = await quizPass(body, process.env);
    return reply(res, status, out);
  }
  reply(res, 404, { code: 'not_found' });
}

http.createServer(async (req, res) => {
  if (req.method === 'POST') return api(req, res);
  if (req.url === '/api/shop') {
    const { shopInfo } = await import('../functions/_lib/pass.mjs');
    return reply(res, 200, shopInfo(process.env));
  }
  const url = decodeURIComponent(req.url.split('?')[0]);
  const rel = url === '/' ? 'index.html' : url.slice(1);
  const file = path.join(root, rel);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(rel)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(rel === 'index.html' ? head + data + '</body></html>' : data);
  });
}).listen(port, '127.0.0.1', () => {
  const ai = process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY || process.env.LLM_BASE_URL;
  console.log(`Lamplight: http://localhost:${port}${ai ? '' : ' (no AI key in .env, Help will use the topic guides)'}`);
});
