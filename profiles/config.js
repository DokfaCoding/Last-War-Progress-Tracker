// Build-time Pages gate or isolated loopback harness only.
(() => {
  // Build-time switches only. No URL, global override or storage opt-in on Pages.
  const pages = Object.freeze({enabled:false, signup:false, google:false, publishableKey:''});
  const base='/Last-War-Progress-Tracker/';
  if(location.origin==='https://dokfacoding.github.io'){
    if(self!==top || !pages.enabled || ![base,base+'index.html',base+'profiles/',base+'profiles/index.html'].includes(location.pathname)
       || !/^sb_publishable_[A-Za-z0-9_-]{16,160}$/.test(pages.publishableKey))return;
    Object.defineProperty(window,'trackerProfiles',{value:Object.freeze({
      api:'https://rkxitpawkrvswktkcmgo.supabase.co/',key:pages.publishableKey,
      pages:true,base,signup:pages.signup,google:pages.google
    })});
    return;
  }
  const input = window.trackerTestConfig;
  if (location.origin !== 'http://127.0.0.1:4173' || self !== top || input?.mode !== 'loopback') return;
  try {
    const key = input.anon;
    if (key !== 'mock') {
      const claims = JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
      if (claims.role !== 'anon') return;
    }
    Object.defineProperty(window, 'trackerProfiles', {value:Object.freeze({
      api:'http://127.0.0.1:54321/', key,base:'/',pages:false,signup:true,google:true
    })});
  } catch { /* Invalid configuration keeps accounts disabled. */ }
})();
