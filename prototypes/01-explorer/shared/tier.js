// S1: quality tiers. setTier(n) applies one row of TIERS through the `apply` callback the app passes in (Cesium: resolutionScale,
// maximumScreenSpaceError, particle count, ray-march steps). A capability probe picks the start tier, a frame-time governor drops one
// tier when the rolling median of drawn frames stays above 33 ms for 2 s. Nothing is stored in the browser (owner decision OQ-18,
// no localStorage, sessionStorage or cookies): the tier is detected again on every visit.
// ?tier=n in the URL pins a tier: no probe, no governor (the harness uses it so screenshots are not taken at a lower tier).
export const TIERS = [
  { name: 'low', dprCap: 1, mse: 6, particles: 0.4, steps: 32 },
  { name: 'medium', dprCap: 1.5, mse: 3, particles: 0.7, steps: 48 },
  { name: 'high', dprCap: 2, mse: 2, particles: 1, steps: 72 },
];
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

// Reads MAX_TEXTURE_SIZE and, if the browser offers it, the renderer name (WEBGL_debug_renderer_info: missing is fine, it only
// stops the software-renderer check). Mid-range Android reports 8192, recent iPhones and desktop GPUs 16384.
export function probe() {
  const info = { maxTexture: 0, renderer: '', cores: navigator.hardwareConcurrency || 0, memoryGB: navigator.deviceMemory || 0, dpr: window.devicePixelRatio || 1 };
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) {
      info.maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) info.renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch { /* leave zeros: the lowest tier below */ }
  let t = 2;
  if (SOFTWARE.test(info.renderer)) t = 0;
  else if (info.maxTexture < 4096) t = 0;
  else if (info.maxTexture < 16384) t = 1;
  if ((info.cores && info.cores <= 2) || (info.memoryGB && info.memoryGB <= 2)) t = Math.min(t, 0);
  else if ((info.cores && info.cores <= 4) || (info.memoryGB && info.memoryGB <= 3)) t = Math.min(t, 1);
  if (info.dpr * info.dpr * window.innerWidth * window.innerHeight > 6e6) t = Math.max(0, t - 1);
  return { tier: t, ...info };
}

export function createTiers(apply) {
  const forced = new URLSearchParams(location.search).get('tier');
  const pr = probe();
  const t = { tier: 2, probe: pr, forced: forced !== null, governor: forced === null, drops: 0, listeners: [] };
  const clamp = (n) => Math.max(0, Math.min(TIERS.length - 1, n | 0));
  t.set = (n) => {
    t.tier = clamp(n);
    apply(TIERS[t.tier], t.tier);
    t.listeners.forEach((f) => f(t.tier));
  };
  const start = forced !== null ? clamp(+forced) : pr.tier;
  t.startSource = forced !== null ? 'url' : 'probe';

  // frame-time governor: feed it the interval between drawn frames from postRender. Gaps over 500 ms are idle time under
  // requestRenderMode (nothing changed, no frame drawn), not slow frames, and are skipped.
  const win = []; let blockedUntil = 0;
  t.frame = (dt, now = performance.now()) => {
    if (!t.governor || dt > 500 || document.hidden || now < blockedUntil) return;
    win.push([now, dt]);
    while (win.length && now - win[0][0] > 2000) win.shift();
    if (win.length < 15 || now - win[0][0] < 1900) return;
    const med = win.map((w) => w[1]).sort((a, b) => a - b)[win.length >> 1];
    if (med > 33 && t.tier > 0) {
      t.drops++; t.lastDrop = { from: t.tier, median: +med.toFixed(1), at: Math.round(now) };
      win.length = 0; blockedUntil = now + 3000;
      t.set(t.tier - 1);
    }
  };
  t.start = () => t.set(start);
  return t;
}
