// WebGL health for the HUD of both apps: counts lost WebGL contexts (a phone drops them under memory pressure) and render errors.
//   const health = trackHealth(canvas);  health.contextLost, health.contextRestored, health.errors, health.text(), health.onError(msg)
// One object for the page: when the app builds a new canvas (Cesium, after a lost context) trackHealth(newCanvas) re-attaches the
// listeners and keeps the counts.
// Cesium: health.onError is wired to scene.renderError. MapLibre: map.on('error', (e) => health.onError(e.error?.message)).
const h = {
  contextLost: 0, contextRestored: 0, errors: 0, lastError: null,
  onError(m) { h.errors++; h.lastError = String(m ?? 'error').slice(0, 120); },
  text() { return `ctxlost ${h.contextLost}${h.contextRestored ? `/restored ${h.contextRestored}` : ''}${h.errors ? `   errors ${h.errors}` : ''}`; },
};
export function trackHealth(canvas) {
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); h.contextLost++; });
  canvas.addEventListener('webglcontextrestored', () => { h.contextRestored++; });
  window.__health = h;
  return h;
}
