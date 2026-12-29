// Local fixture only. No remote binding or production host.
const origin = 'https://dokfa-tracker.github.io';
let minute = -1, attempts = 0;
export default {
  async fetch(req, env) {
    const get = name => req.headers.get(name);
    const headers = {'Cache-Control':'no-store', 'Vary':'Origin'};
    const end = status => new Response(null, {status, headers});
    if (env.MODE !== 'local' || req.url !== 'https://counter.invalid/open' ||
        get('origin') !== origin) return end(403);
    headers['Access-Control-Allow-Origin'] = origin;
    if (req.method !== 'POST') return end(405);
    if (![null,'0'].includes(get('content-length')) ||
        ['content-type','content-encoding','authorization','referer','cookie'].some(k=>req.headers.has(k)) ||
        get('sec-fetch-mode') !== 'cors' || get('sec-fetch-site') !== 'cross-site' ||
        get('sec-fetch-dest') !== 'empty') return end(400);
    if (req.body) {
      if (get("content-length") !== "0") return end(400);
      try { if (!(await req.body.getReader().read()).done) return end(400); }
      catch { return end(400); }
    }
    // Best effort per isolate only. D1 enforces the global ceiling.
    const now = Math.floor(Date.now()/60000);
    if (minute !== now) { minute = now; attempts = 0; }
    if (++attempts > 60) return end(429);
    try {
      await env.DB.prepare(`INSERT INTO daily(day,opens) VALUES(date('now'),1)
        ON CONFLICT(day) DO UPDATE SET opens=opens+1 WHERE opens<10000`).run();
      return end(204);
    } catch { return end(503); }
  }
};
