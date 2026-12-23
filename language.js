'use strict';
(() => {
  const link = document.querySelector('.lang-switch a');
  const key = 'yaxuan-language-transition';
  const sections = ['profile','skills','works','journal','player','calendar','mailbox'];
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (saved && saved.path === location.pathname && Date.now()-saved.at < 15000) {
      sessionStorage.removeItem(key);
      document.querySelectorAll('#journal details').forEach((d,i) => d.open = !!saved.details[i]);
      if (saved.section) {
        const el = document.getElementById(saved.section);
        if (el) requestAnimationFrame(() => window.scrollTo({ top: window.scrollY+el.getBoundingClientRect().top-saved.offset, behavior:'instant' }));
      }
    }
  } catch {}
  link.addEventListener('click', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const dest = new URL(link.href);
    dest.hash = location.hash;
    const section = sections.map(id => document.getElementById(id)).find(el => {
      const r = el.getBoundingClientRect();
      return r.top <= 12 && r.bottom > 12;
    });
    try {
      sessionStorage.setItem(key,JSON.stringify({path:dest.pathname,at:Date.now(),section:section?.id,offset:section?.getBoundingClientRect().top,details:[...document.querySelectorAll('#journal details')].map(d=>d.open)}));
    } catch {}
    link.href = dest.href;
  });
})();
