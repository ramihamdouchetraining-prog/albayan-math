// خادم محلي بسيط لتجربة المنصة:  node dev-server.js  ثم افتح http://localhost:4173
// BAYAN_OFFLINE=1 node dev-server.js  ⟸ يقدّم إعداداً بلا قاعدة بيانات (للتجربة دون المساس بالبيانات الحقيقية)
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname, PORT = process.env.PORT || 4173, OFFLINE = !!process.env.BAYAN_OFFLINE;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.sql': 'text/plain; charset=utf-8', '.pdf': 'application/pdf', '.zip': 'application/zip', '.tex': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  if (OFFLINE && p === '/js/config.js') {
    res.writeHead(200, { 'Content-Type': MIME['.js'], 'Cache-Control': 'no-cache' });
    return res.end("window.BAYAN = window.BAYAN || {}; BAYAN.config = { supabaseUrl: '', supabaseKey: '', siteName: 'منصة البيان (محلي)' };");
  }
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}).listen(PORT, () => console.log(`Bayan platform: http://localhost:${PORT}${OFFLINE ? ' (offline config)' : ''}`));
