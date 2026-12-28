import { useEffect } from 'react';
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&';

// Decodes each new heading once. Home has its own animation, so it is skipped.
export default function useDecode() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new WeakSet();
    const run = (node) => {
      const final = node.data;
      let step = 0, last = final;
      const tick = () => {
        if (node.data !== last) return; // React changed the text, so leave it alone
        step += Math.max(1, final.length / 20);
        last = [...final].map((c, i) => (i < step || c === ' ' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('');
        if (step >= final.length) last = final;
        node.data = last;
        if (last !== final) setTimeout(tick, 40);
      };
      tick();
    };
    const scan = () => document.querySelectorAll('main h1, main h2, main h3, .tabs a').forEach((el) => {
      if (seen.has(el) || el.closest('.home .stage, .home > h1')) return;
      seen.add(el);
      el.setAttribute('aria-label', el.textContent);
      el.childNodes.forEach((n) => n.nodeType === 3 && n.data.trim() && run(n));
      setTimeout(() => el.removeAttribute('aria-label'), 1500);
    });
    const watcher = new MutationObserver(scan);
    watcher.observe(document.body, { childList: true, subtree: true });
    scan();
    return () => watcher.disconnect();
  }, []);
}
