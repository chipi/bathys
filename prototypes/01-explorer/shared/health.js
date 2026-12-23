// WebGL health for the HUD of both apps: counts lost WebGL contexts (a phone drops them under memory pressure) and render errors.
//   const health = trackHealth(canvas);  health.contextLost, health.errors, health.text(), health.onError(msg)
// Cesium: health.onError is wired to scene.renderError. MapLibre: map.on('error', (e) => health.onError(e.error?.message)).
export function trackHealth(canvas) {
  const h = { contextLost: 0, contextRestored: 0, errors: 0, lastError: null, onError(m) { h.errors++; h.lastError = String(m ?? 'error').slice(0, 120); }, text() { return `ctxlost ${h.contextLost}${h.errors ? `   errors ${h.errors}` : ''}`; } };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); h.contextLost++; });
  canvas.addEventListener('webglcontextrestored', () => { h.contextRestored++; });
  window.__health = h;
  return h;
}
