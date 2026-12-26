// Only the isolated test harness can opt in. No query string or persisted config.
(() => {
  const input = window.trackerTestConfig;
  if (location.origin !== 'http://127.0.0.1:4173' || self !== top || input?.mode !== 'loopback') return;
  try {
    const key = input.anon;
    if (key !== 'mock') {
      const claims = JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
      if (claims.role !== 'anon') return;
    }
    Object.defineProperty(window, 'trackerProfiles', {value:Object.freeze({
      api:'http://127.0.0.1:54321/', key
    })});
  } catch { /* Invalid configuration keeps accounts disabled. */ }
})();
