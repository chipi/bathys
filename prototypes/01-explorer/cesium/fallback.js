// M3: when WebGL 2 is missing or the scene cannot be built, show one image and a line of text instead of a blank page.
// The markup is static in index.html (#fallback); this only reveals it and says why.
export function hasWebGL2() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function showFallback(reason) {
  const el = document.getElementById('fallback');
  if (!el) return;
  el.hidden = false;
  const why = el.querySelector('[data-why]');
  if (why) why.textContent = reason;
  for (const id of ['app', 'ui', 'hud', 'water', 'legend']) { const n = document.getElementById(id); if (n) n.style.display = 'none'; }
  window.__fallback = reason;
}
