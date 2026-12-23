// Visual experiments of 2026-12-23, each a toggle: ?fx=hero,craft,under,sea (or fx=all; no fx = the state before the experiments).
//   hero   sky and ground atmosphere above the sea only, HDR with the PBR Neutral tonemapper, FXAA, one colour-grade stage
//   craft  Google-Maps-style seabed imagery (data/prepare_cart.py): multi-directional hillshade, per-zoom generalisation, art-directed ramp
//   under  post stage below 0 m: per-channel absorption by real water path length, depth-driven veil and grade (see UNDER_FS)
//   sea    Cesium's built-in Water material on the view-following sea rectangle with a sun glint, animation throttled for battery
// Nothing is stored in the browser (OQ-18): the flags live in the URL only (history.replaceState keeps it in step with the buttons).
import * as Cesium from 'cesium';

export const FX_NAMES = ['hero', 'craft', 'under', 'sea'];

export function parseFx(search = location.search) {
  const v = new URLSearchParams(search).get('fx');
  const set = new Set();
  if (!v) return set;
  for (const n of v.split(',')) { if (n === 'all') FX_NAMES.forEach((x) => set.add(x)); else if (FX_NAMES.includes(n)) set.add(n); }
  return set;
}
export function writeFx(set) {
  const u = new URL(location.href);
  if (set.size) u.searchParams.set('fx', FX_NAMES.filter((n) => set.has(n)).join(',')); else u.searchParams.delete('fx');
  history.replaceState(null, '', u);
}

// Diffuse attenuation of clear ocean water per colour channel, 1/m, at 630 nm (red), 550 nm (green), 465 nm (blue):
//   K(lambda) = a_w(lambda) + b_w(lambda) / 2
// a_w: absorption of pure water, Pope and Fry 1997, Applied Optics 36, 8710 (table at omlc.org/spectra/water/data/pope97.txt):
//   0.2916 /m at 630 nm, 0.0565 /m at 550 nm, 0.0101 /m at 465 nm.
// b_w: Rayleigh scattering of sea water, Morel 1974, b_w = 0.00288 (lambda / 500 nm)^-4.32 /m: 0.0011, 0.0019, 0.0039 /m; half of it
//   is backscattered and lost from the downwelling beam (the usual first-order Kd of the clearest water).
// Check: 490 nm gives 0.0166 /m, the value usually quoted for the clearest ocean water (Kd(490), Jerlov type I / Morel and Maritorena 2001).
// Real water is murkier (plankton, sediment: coastal Adriatic Kd(490) is several times larger), so this is a clearest-water bound.
export const K_CLEAR = [0.2921, 0.0575, 0.0121];

const UNDER_FS = `
uniform sampler2D colorTexture;
uniform sampler2D depthTexture;
in vec2 v_textureCoordinates;
uniform float u_camDepth;   // real metres below the sea surface (camera), > 0
uniform vec3 u_upEC;        // geodetic up at the camera, eye coordinates
uniform vec3 u_K;           // attenuation per channel, 1/m
uniform vec3 u_surface;     // light colour just under the surface (white sun and sky)
uniform float u_k;          // vertical exaggeration of the terrain
uniform float u_linear;     // 1 when the input is already linear (HDR), 0 when it is sRGB
uniform float u_floorLight; // minimum fraction of the surface light the seabed keeps (visibility lamp, not physics)
uniform float u_gain;       // eye adaptation
uniform float u_detail;     // 0 cheap, 1 full
uniform float u_debug;      // 0 off; 1 path length, 2 transmittance, 3 lit scene, 4 veil (diagnostics, ?fxdebug=n)
uniform float u_clarity;    // visibility scale: 1 = the physical coefficients, below 1 = the water is clearer than the clearest ocean (display choice)

vec3 toLinear(vec3 c) { return u_linear > 0.5 ? c : czm_srgbToLinear(c); }
vec3 fromLinear(vec3 c) { return u_linear > 0.5 ? c : czm_linearToSrgb(c); }

void main() {
  vec4 src = texture(colorTexture, v_textureCoordinates);
  // raw depth, not czm_readDepth: with the logarithmic depth buffer czm_windowToEyeCoordinates unpacks it itself (and more accurately)
  float depth = texture(depthTexture, v_textureCoordinates).r;
  bool noGeom = depth >= 0.99999;
  vec4 e = czm_windowToEyeCoordinates(gl_FragCoord.xy, depth);
  vec3 pEC = e.xyz / e.w;
  float L = noGeom ? 1.0e6 : length(pEC);
  vec3 dir = noGeom ? normalize(czm_windowToEyeCoordinates(gl_FragCoord.xy, 0.5).xyz / czm_windowToEyeCoordinates(gl_FragCoord.xy, 0.5).w) : normalize(pEC);
  float dz = dot(dir, u_upEC);                              // + looking up
  // the exaggeration stretches heights only: a real path is shorter than the drawn one when it is steep
  float stretch = sqrt(max(1.0 - dz * dz + dz * dz / (u_k * u_k), 1.0e-6));
  float D0 = u_camDepth;
  float tExit = dz > 1.0e-4 ? (D0 * u_k) / dz : 1.0e9;     // drawn distance to the surface along the ray (0 m, not exaggerated)
  bool hitsSurface = tExit < L;
  float Lw = min(L, tExit);
  float Lreal = Lw * stretch;
  // seabed depth below the surface at the end of the ray (curvature of the Earth added: d^2 / 2R)
  float hEnd = -D0 * u_k + Lw * dz + Lw * Lw * (1.0 - dz * dz) / 12742000.0;
  float Df = hitsSurface ? 0.0 : max(-hEnd / u_k, 0.0);
  vec3 K = u_K;
  vec3 Kv = K * u_clarity;
  vec3 T = exp(-Kv * Lreal);
  vec3 scene = toLinear(src.rgb);
  if (noGeom && dz > 0.0) scene = vec3(0.62, 0.80, 1.0);   // open sky seen through the surface (nothing is drawn there: the sea sheets write no depth)
  else if (noGeom) scene = vec3(0.0);
  // sunlight reaching the scene point: surface light attenuated by its depth, never below the visibility floor
  vec3 lit = max(exp(-K * Df), vec3(u_floorLight));
  vec3 Tobj = T;
  // what is seen through the surface (sky, coast) is lit at the surface and loses its light on the whole way up: that is depth, not
  // visibility, so it takes the physical coefficients
  if (hitsSurface) { lit = exp(-K * Lreal); Tobj = vec3(1.0); }
  // light scattered into the ray: surface light at the mean depth along the first stretch of the ray (about one attenuation length of blue,
  // so a horizontal ray and the ray just above or below it give the same colour)
  float Lv = min(Lw, 1.0 / (Kv.b + 1.0e-6));
  float Dm = max(D0 + 0.5 * Lv * -dz / u_k, 0.0);
  // physical coefficients for the depth, but blue never drops below 15 % of the surface value: a display floor so the deep sea reads as dark blue, not black
  vec3 veil = u_surface * max(exp(-K * Dm), vec3(0.0, 0.0, 0.15)) * 0.06;
  vec3 J = scene * lit * Tobj + veil * (1.0 - T);
  J *= u_gain;
  if (u_detail > 0.5) {
    // depth-driven grade: desaturate and cool slightly with depth, so the deep sea is not a saturated blue wall
    float lum = dot(J, vec3(0.2126, 0.7152, 0.0722));
    float g = clamp(D0 / 600.0, 0.0, 1.0);
    J = mix(J, vec3(lum) * vec3(0.78, 0.95, 1.12), 0.35 * g);
  }
  if (u_debug > 0.5) J = u_debug < 1.5 ? vec3(fract(Lreal / 100.0), min(Lreal / 3000.0, 1.0), noGeom ? 1.0 : 0.0) : u_debug < 2.5 ? T : u_debug < 3.5 ? scene * lit : veil * 5.0;
  out_FragColor = vec4(fromLinear(max(J, vec3(0.0))), src.a);
}`;

const GRADE_FS = `
uniform sampler2D colorTexture;
in vec2 v_textureCoordinates;
uniform float u_linear;
uniform float u_amount;
void main() {
  vec4 src = texture(colorTexture, v_textureCoordinates);
  vec3 c = u_linear > 0.5 ? czm_linearToSrgb(max(src.rgb, vec3(0.0))) : src.rgb;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 g = mix(vec3(lum), c, 1.0 + 0.16 * u_amount);                         // vibrance
  g = mix(g, g * g * (3.0 - 2.0 * g), 0.30 * u_amount);                       // gentle S curve
  g *= mix(vec3(1.0), mix(vec3(0.97, 1.0, 1.04), vec3(1.03, 1.0, 0.96), smoothstep(0.25, 0.85, lum)), 0.6 * u_amount);  // cool shadows, warm lights
  vec2 q = v_textureCoordinates - 0.5;
  g *= 1.0 - 0.22 * u_amount * smoothstep(0.35, 0.85, length(q * vec2(1.0, 1.15)));   // vignette
  out_FragColor = vec4(u_linear > 0.5 ? czm_srgbToLinear(clamp(g, 0.0, 1.0)) : clamp(g, 0.0, 1.0), src.a);
}`;

// What each quality tier (shared/tier.js) allows: ground atmosphere and HDR are per-fragment / float-target costs, the under-water
// stage is one extra full-screen pass, the water material is per-fragment on the sea sheet; seaFps = 0 keeps the flat sea.
export const FX_TIER = [
  { ground: false, hdr: false, fxaa: false, grade: false, underDetail: 0, seaFps: 0 },
  { ground: true, hdr: false, fxaa: true, grade: true, underDetail: 1, seaFps: 8 },
  { ground: true, hdr: true, fxaa: true, grade: true, underDetail: 1, seaFps: 15 },
];

const smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const upW = new Cesium.Cartesian3(), upE = new Cesium.Cartesian3();

// Created inside build(): everything here belongs to one scene and is rebuilt after a lost WebGL context.
export function attachFx(scene, state) {
  const set = state.set;
  const fx = { state, tier: FX_TIER[2], seaMaterial: null, lastAnim: 0, busyUntil: 0, animTicks: 0 };
  const stages = scene.postProcessStages;
  const uniforms = {
    u_camDepth: () => Math.max(-scene.camera.positionCartographic.height / scene.verticalExaggeration, 0),
    u_upEC: () => {
      Cesium.Ellipsoid.WGS84.geodeticSurfaceNormal(scene.camera.positionWC, upW);
      return Cesium.Matrix4.multiplyByPointAsVector(scene.camera.viewMatrix, upW, upE);
    },
    u_K: () => new Cesium.Cartesian3(...K_CLEAR),
    u_surface: () => new Cesium.Cartesian3(1.0, 1.0, 1.0),
    u_k: () => scene.verticalExaggeration,
    u_linear: () => (scene.highDynamicRange ? 1 : 0),
    u_floorLight: () => 0.4,
    u_gain: () => 1.0 + 2.2 * smooth(15, 300, Math.max(-scene.camera.positionCartographic.height / scene.verticalExaggeration, 0)),
    u_detail: () => fx.tier.underDetail,
    u_clarity: () => state.clarity,
    u_debug: () => state.debug ?? 0,
  };
  const under = new Cesium.PostProcessStage({ name: 'bathys_under', fragmentShader: UNDER_FS, uniforms });
  under.enabled = false;
  const grade = new Cesium.PostProcessStage({ name: 'bathys_grade', fragmentShader: GRADE_FS, uniforms: { u_linear: uniforms.u_linear, u_amount: () => 1.0 } });
  grade.enabled = false;
  stages.add(under);
  stages.add(grade);
  fx.under = under; fx.grade = grade;

  scene.skyAtmosphere.perFragmentAtmosphere = false;
  const noHdr = !scene.highDynamicRangeSupported;
  fx.hdrSupported = !noHdr;

  // preRender: everything that depends on the camera height. The sky and ground haze would paint over the surface seen from below,
  // so they are on only at or above 0 m; the under-water stage is on only below it.
  fx.update = () => {
    const above = scene.camera.positionCartographic.height >= 0;
    const hero = set.has('hero'), t = fx.tier;
    scene.skyAtmosphere.show = hero && above;
    scene.globe.showGroundAtmosphere = hero && above && t.ground;
    under.enabled = set.has('under') && !above;
    grade.enabled = hero && t.grade;
  };

  // Settings that do not depend on the camera: HDR, tonemapper, FXAA. Called on toggle, tier change and after a rebuild.
  fx.apply = (tierIndex, pixelRatio = 1) => {
    fx.tier = FX_TIER[tierIndex ?? 2];
    const hero = set.has('hero'), t = fx.tier;
    scene.highDynamicRange = hero && t.hdr && fx.hdrSupported;
    // PBR Neutral (Cesium's default) subtracts 0.04 from every channel and took 25 levels off the blue of the baked, unlit imagery;
    // Modified Reinhard leaves those mid-tones as they were and only rolls off highlights above 1 (sun glint, atmosphere rim)
    stages.tonemapper = Cesium.Tonemapper.MODIFIED_REINHARD;
    stages.exposure = 1.0;
    // FXAA only where the canvas has fewer than 2 pixels per CSS pixel (a desktop at DPR 1): a phone canvas at 3 or more already hides the stair-steps,
    // and in the software-GL measurement FXAA was the most expensive single part of the hero pass
    stages.fxaa.enabled = hero && t.fxaa && pixelRatio < 2;
    scene.skyAtmosphere.perFragmentAtmosphere = false;
    fx.update();
    scene.requestRender();
  };

  // Animated sea under requestRenderMode: a frame is drawn only when something changed, so the waves would freeze. A timer asks for
  // one frame every 1000 / seaFps ms while the water sheet is on screen (camera under 30 km and above the sea, tab visible), and
  // otherwise nothing is requested, so an idle phone draws nothing. Frames drawn for the camera are not counted as animation.
  fx.animate = (now) => {
    const fps = fx.tier.seaFps;
    if (!set.has('sea') || !fx.seaMaterial || fps <= 0 || document.hidden) return;
    const h = scene.camera.positionCartographic.height;
    if (h < 0 || h > 30000) return;
    if (now - fx.lastAnim >= 900 / fps) { fx.lastAnim = now; fx.animTicks++; scene.requestRender(); }
  };
  fx.camBusy = () => { fx.busyUntil = performance.now() + 300; };
  scene.camera.changed.addEventListener(fx.camBusy);
  scene.camera.moveStart.addEventListener(fx.camBusy);
  // the governor in tier.js reads the interval between drawn frames; a 15 fps animation frame would look like a slow frame
  fx.animationOnly = (now) => fx.seaMaterial != null && fx.tier.seaFps > 0 && now > fx.busyUntil;
  return fx;
}

// The sea sheet's appearance. Water material (Material.js 'Water'): normal map in tangent space, specular term from the sun
// (scene.light), `fadeFactor` flattens the normals with distance. Cesium animates it with czm_frameNumber * animationSpeed, so the
// wave speed is per drawn frame: animationSpeed is set from the animation rate (about 0.6 phase units per second) and a frame
// drawn for the camera moves the water by one more step, which is the price of using the built-in material.
export function waterAppearance(rectWidthM, fps) {
  const frequency = Math.min(Math.max(rectWidthM / 5, 50), 24000);   // one wave texture repeat about 5 m; capped for float precision of st * frequency
  const material = new Cesium.Material({ fabric: { type: 'Water', uniforms: {
    baseWaterColor: new Cesium.Color(0.04, 0.30, 0.50, 0.5),
    blendColor: new Cesium.Color(0.04, 0.30, 0.50, 0.5),
    normalMap: '/cesium/Assets/Textures/waterNormals.jpg',
    frequency,
    animationSpeed: 0.6 / Math.max(fps, 1),
    amplitude: 2.5,
    specularIntensity: 0.8,
    fadeFactor: 3.0e6 / frequency,           // normals are flat beyond about 3 km from the camera
  } } });
  const appearance = new Cesium.MaterialAppearance({
    material, translucent: true, flat: false, closed: false,
    materialSupport: Cesium.MaterialAppearance.MaterialSupport.ALL,
    renderState: { blending: Cesium.BlendingState.ALPHA_BLEND, depthTest: { enabled: true }, depthMask: false, cull: { enabled: false } },
  });
  return { appearance, material };
}

// Cesium loads a material image without mipmaps, so the 5 m waves would shimmer toward the horizon. Once the normal map texture exists it
// is given mipmaps and a trilinear, anisotropic sampler (reads the material's private texture table; if that changes, the waves just shimmer).
export function mipmapWater(material, scene) {
  if (!material || material._bathysMip) return;
  const tex = material._textures?.normalMap;
  if (!tex || tex === scene.context.defaultTexture) return;
  try {
    tex.generateMipmap();
    tex.sampler = new Cesium.Sampler({ wrapS: Cesium.TextureWrap.REPEAT, wrapT: Cesium.TextureWrap.REPEAT, minificationFilter: Cesium.TextureMinificationFilter.LINEAR_MIPMAP_LINEAR, magnificationFilter: Cesium.TextureMagnificationFilter.LINEAR, maximumAnisotropy: Math.min(8, scene.context.maximumTextureFilterAnisotropy) });
    material._bathysMip = true;
  } catch { material._bathysMip = true; }
}
