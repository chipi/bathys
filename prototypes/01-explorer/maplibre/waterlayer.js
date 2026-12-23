// MapLibre custom layers: SeaLayer (translucent sea surface at 0 m, seen from above and below) and
// WaterLayer (slice and curtain meshes, current particles with trails, a ray-marched 3D-texture volume).
// Everything is positioned by mercator x/y plus an elevation in metres through MapLibre's own
// projectTileFor3D, so it works under globe projection and is occluded by terrain.
import { MercatorCoordinate } from 'maplibre-gl';

const PROJ = ['u_projection_matrix', 'u_projection_fallback_matrix', 'u_projection_tile_mercator_coords', 'u_projection_clipping_plane', 'u_projection_transition', 'u_projection_tile_origin', 'u_projection_tile_origin_position', 'u_projection_clip_antimeridian'];
const OWN = ['u_tex', 'u_size', 'u_under', 'u_cam', 'u_ext', 'u_sigma', 'u_inside', 'u_seed', 'u_nz'];

const vs = (sd, uv, extra) => `#version 300 es
${sd.vertexShaderPrelude}
${sd.define}
in vec2 a_pos; in float a_elev; in ${uv} a_uv; out ${uv} v_uv; uniform float u_size;
void main() { gl_Position = projectTileFor3D(a_pos, a_elev); v_uv = a_uv; ${extra} }`;

const FS = {
  tex: `#version 300 es
precision mediump float; in vec2 v_uv; uniform sampler2D u_tex; out vec4 o;
void main() { o = texture(u_tex, v_uv); }`,
  pt: `#version 300 es
precision mediump float; in vec2 v_uv; out vec4 o;
void main() { vec2 d = gl_PointCoord - 0.5; if (dot(d, d) > 0.25) discard; o = vec4(vec3(0.95), 1.0) * 0.95; }`,
  line: `#version 300 es
precision mediump float; in vec2 v_uv; out vec4 o;
void main() { o = vec4(vec3(0.95), 1.0) * v_uv.x * 0.8; }`,
  // sea surface: bluer and a little stronger when seen from below; the mesh rim fades out
  sea: `#version 300 es
precision mediump float; in vec2 v_uv; uniform float u_under; out vec4 o;
void main() {
  float e = max(abs(v_uv.x - 0.5), abs(v_uv.y - 0.5)) * 2.0;
  float fade = 1.0 - smoothstep(0.7, 1.0, e);
  vec4 c = u_under > 0.5 ? vec4(0.30, 0.60, 0.82, 0.42) : vec4(0.08, 0.32, 0.52, 0.30);
  o = vec4(c.rgb * c.a, c.a) * fade;
}`,
  // ray march through a 3D texture: the fragment is only a trigger on the box surface; the ray is camera -> fragment
  // in volume coordinates (x east, y south, z = depth fraction); the texture is stored with z = sqrt(depth fraction)
  vol: `#version 300 es
precision highp float; precision highp sampler3D;
in vec3 v_uv; uniform sampler3D u_tex; uniform vec3 u_cam; uniform vec3 u_ext; uniform float u_sigma; uniform float u_inside; uniform float u_seed; uniform float u_nz; out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + u_seed) * 43758.5453); }
void main() {
  vec3 d = v_uv - u_cam;
  vec3 inv = 1.0 / (d + vec3(equal(d, vec3(0.0))) * 1e-6);
  vec3 ta = (vec3(0.0) - u_cam) * inv, tb = (vec3(1.0) - u_cam) * inv;
  vec3 lo = min(ta, tb), hi = max(ta, tb);
  float tmin = max(max(lo.x, lo.y), lo.z), tmax = min(min(hi.x, hi.y), hi.z);
  if (tmax <= max(tmin, 0.0)) discard;
  float eps = 2e-3 * (tmax - tmin) + 1e-4;
  bool isEntry = abs(1.0 - tmin) < eps, isExit = abs(1.0 - tmax) < eps;
  if (u_inside > 0.5 ? !isExit : !isEntry) discard;
  float t0 = max(tmin, 0.0), t1 = tmax;
  const int N = 72;
  float len = length(d * u_ext) * (t1 - t0) / float(N);
  float j = hash(gl_FragCoord.xy);
  vec3 acc = vec3(0.0); float a = 0.0;
  for (int i = 0; i < N; i++) {
    float t = t0 + (t1 - t0) * (float(i) + j) / float(N);
    vec3 p = u_cam + d * t;
    vec4 s = texture(u_tex, vec3(p.x, p.y, (sqrt(max(p.z, 0.0)) * (u_nz - 1.0) + 0.5) / u_nz));
    if (s.a < 0.02) continue;
    float sa = 1.0 - exp(-u_sigma * len * s.a);
    acc += (1.0 - a) * sa * (s.rgb / s.a);
    a += (1.0 - a) * sa;
    if (a > 0.97) break;
  }
  o = vec4(acc, a);
}`,
};

class Base {
  constructor(id) { this.id = id; this.type = 'custom'; this.renderingMode = '3d'; this.progs = new Map(); }
  prog(gl, sd, kind, uv = 'vec2', extra = '') {
    const key = `${sd.variantName}:${kind}`;
    if (this.progs.has(key)) return this.progs.get(key);
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.slice(0, 200)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs(sd, uv, extra)));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS[kind]));
    gl.bindAttribLocation(p, 0, 'a_pos'); gl.bindAttribLocation(p, 1, 'a_elev'); gl.bindAttribLocation(p, 2, 'a_uv');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (const n of [...PROJ, ...OWN]) u[n] = gl.getUniformLocation(p, n);
    const r = { p, u }; this.progs.set(key, r); return r;
  }
  setProj(gl, u, d) {
    gl.uniformMatrix4fv(u.u_projection_matrix, false, d.mainMatrix); gl.uniformMatrix4fv(u.u_projection_fallback_matrix, false, d.fallbackMatrix);
    gl.uniform4f(u.u_projection_tile_mercator_coords, ...d.tileMercatorCoords); gl.uniform4f(u.u_projection_clipping_plane, ...d.clippingPlane);
    gl.uniform1f(u.u_projection_transition, d.projectionTransition); gl.uniform4f(u.u_projection_tile_origin, ...d.tileOrigin);
    gl.uniform2f(u.u_projection_tile_origin_position, ...d.tileOriginPosition); if (u.u_projection_clip_antimeridian) gl.uniform1i(u.u_projection_clip_antimeridian, d.clipAntimeridian ? 1 : 0);
  }
  upload(verts, idx) {
    const gl = this.gl, vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    return { vb, ib, n: idx.length };
  }
  bindAttribs(gl, nuv = 2) {
    const stride = (3 + nuv) * 4;
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, stride, 8); gl.vertexAttribPointer(2, nuv, gl.FLOAT, false, stride, 12);
  }
  unbindAttribs(gl) { gl.disableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); }
  begin(gl, depthTest = true) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (depthTest) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false); gl.disable(gl.CULL_FACE);
  }
  end(gl) { this.unbindAttribs(gl); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); }
}

// triangles of an (nx+1) x (ny+1) vertex grid
function gridIndices(nx, ny, base = 0, out = [], flip = false) {
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    out.push(a, c, b, b, c, d);
  }
  return out;
}

// ---- sea surface -------------------------------------------------------------------------------------------
// A flat translucent mesh at 0 m, re-centred and re-sized when the camera moves or zooms enough. Facets are
// small near the camera (0.2 degrees at most across 128 cells, chord sag about 10 m), which is what the Cesium
// sphere lacked.
export class SeaLayer extends Base {
  constructor(getCam) { super('sea'); this.getCam = getCam; this.mesh = null; this.N = 128; this.enabled = true; }
  onAdd(map, gl) { this.map = map; this.gl = gl; }
  remesh() {
    const map = this.map, c = map.getCenter(), z = map.getZoom(), W = map.getContainer().clientWidth;
    const spanLon = (360 * W) / (512 * 2 ** z) / Math.max(Math.cos((c.lat * Math.PI) / 180), 0.05);
    // wide enough for a pitched view to the horizon, never more than 170 degrees
    const E = Math.min(170, Math.max(0.05, spanLon * 5)), N = this.N;
    const m = MercatorCoordinate.fromLngLat([c.lng, c.lat]), hx = E / 360 / 2, hy = Math.min(hx, 0.5);
    const v = new Float32Array((N + 1) * (N + 1) * 5); let o = 0;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const s = i / N, t = j / N, y = Math.min(1, Math.max(0, m.y - hy + 2 * hy * t));
      v[o++] = m.x - hx + 2 * hx * s; v[o++] = y; v[o++] = 0; v[o++] = s; v[o++] = t;
    }
    const gl = this.gl;
    if (this.mesh) { gl.deleteBuffer(this.mesh.vb); gl.deleteBuffer(this.mesh.ib); }
    this.mesh = { ...this.upload(v, new Uint32Array(gridIndices(N, N))), cx: c.lng, cy: c.lat, z, E };
  }
  render(gl, args) {
    if (!this.enabled) return;
    const c = this.map.getCenter(), z = this.map.getZoom(), M = this.mesh;
    if (!M || Math.abs(z - M.z) > 0.7 || Math.abs(c.lng - M.cx) > M.E * 0.12 || Math.abs(c.lat - M.cy) > M.E * 0.12) this.remesh();
    const { p, u } = this.prog(gl, args.shaderData, 'sea'); gl.useProgram(p); this.setProj(gl, u, args.defaultProjectionData);
    gl.uniform1f(u.u_under, this.getCam().alt < 0 ? 1 : 0);
    this.begin(gl);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.mesh.vb); this.bindAttribs(gl); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.mesh.ib);
    gl.drawElements(gl.TRIANGLES, this.mesh.n, gl.UNSIGNED_INT, 0);
    this.end(gl);
  }
}

// ---- water views ---------------------------------------------------------------------------------------------
export class WaterLayer extends Base {
  constructor(getCam) {
    super('water'); this.getCam = getCam; this.items = []; this.pts = null; this.vol = null;
  }
  onAdd(map, gl) { this.map = map; this.gl = gl; this.buf = gl.createBuffer(); this.lbuf = gl.createBuffer(); }
  texture(canvas) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    return t;
  }
  // grid mesh: corner(s, t) -> [lon, lat, elevation]
  addGrid(canvas, nx, ny, corner) {
    const v = new Float32Array((nx + 1) * (ny + 1) * 5); let o = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const s = i / nx, t = j / ny, [lon, lat, el] = corner(s, t), m = MercatorCoordinate.fromLngLat([lon, lat]);
      v[o++] = m.x; v[o++] = m.y; v[o++] = el; v[o++] = s; v[o++] = t;
    }
    this.items.push({ ...this.upload(v, new Uint32Array(gridIndices(nx, ny))), tex: this.texture(canvas) });
    this.map.triggerRepaint();
  }
  // Volume: the shared atlas (nz layers of W x H RGBA tiles, alpha 255 = water, layers evenly spaced in sqrt(depth) down
  // to vol.dmax, top row of a tile = north) becomes one RGBA8 3D texture; the sea is stored with colour premultiplied.
  setVolume(vol, r, k) {
    const gl = this.gl, { w, h, nz, cols } = vol;
    const src = vol.canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, vol.canvas.width, vol.canvas.height).data, data = new Uint8Array(w * h * nz * 4);
    for (let z = 0; z < nz; z++) for (let j = 0; j < h; j++) {
      const so = (((z / cols | 0) * h + j) * vol.canvas.width + (z % cols) * w) * 4;
      data.set(src.subarray(so, so + w * 4), (z * h + j) * w * 4);
    }
    const dmax = vol.dmax, tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D, tex);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, w, h, nz, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, wrap, gl.CLAMP_TO_EDGE);
    // box surface, tessellated so it follows the globe: top, bottom and four sides; attribute = x, y, elev, then volume (s, t, u)
    const verts = [], idx = [], elev = -dmax * k;
    const face = (nx, ny, f) => {
      const base = verts.length / 6;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const [s, t, u] = f(i / nx, j / ny), m = MercatorCoordinate.fromLngLat([r[0] + (r[2] - r[0]) * s, r[3] - (r[3] - r[1]) * t]);
        verts.push(m.x, m.y, u * elev, s, t, u);
      }
      gridIndices(nx, ny, base, idx);
    };
    face(24, 16, (a, b) => [a, b, 0]); face(24, 16, (a, b) => [a, b, 1]);
    face(24, 8, (a, b) => [a, 0, b]); face(24, 8, (a, b) => [a, 1, b]);
    face(16, 8, (a, b) => [0, a, b]); face(16, 8, (a, b) => [1, a, b]);
    this.vol = { ...this.upload(new Float32Array(verts), new Uint32Array(idx)), tex, r, k, dmax, nz };
    this.map.triggerRepaint();
  }
  // Current particles. p = lon/lat pairs (stride 2, one elevation) or lon/lat/depth triples (stride 3); trail = the
  // shared ring buffer { n, len, head, stride, hist } of past positions, newest at slot `head`.
  setPoints(p, elev, trail, stride = 2, k = 1) { this.pts = { p, elev, trail, stride, k }; this.map.triggerRepaint(); }
  mercator(lon, lat) { return [(lon + 180) / 360, 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)]; }
  pointVerts() {
    const P = this.pts, n = P.p.length / P.stride, v = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) {
      const [x, y] = this.mercator(P.p[i * P.stride], P.p[i * P.stride + 1]);
      v[i * 5] = x; v[i * 5 + 1] = y; v[i * 5 + 2] = P.stride === 3 ? -P.p[i * 3 + 2] * P.k : P.elev;
    }
    return { v, n };
  }
  trailVerts() {
    const { trail: T, stride, elev, k } = this.pts, out = new Float32Array((T.len - 1) * T.n * 10); let o = 0;
    const at = (slot, i, tmp) => {
      const b = (slot * T.n + i) * stride, [x, y] = this.mercator(T.hist[b], T.hist[b + 1]);
      tmp[0] = x; tmp[1] = y; tmp[2] = stride === 3 ? -T.hist[b + 2] * k : elev;
    };
    const A = [0, 0, 0], B = [0, 0, 0];
    for (let s = 0; s < T.len - 1; s++) {
      const sa = (T.head - s + T.len) % T.len, sb = (sa - 1 + T.len) % T.len, a0 = (1 - s / T.len) ** 2, a1 = (1 - (s + 1) / T.len) ** 2;
      for (let i = 0; i < T.n; i++) {
        const ba = (sa * T.n + i) * stride, bb = (sb * T.n + i) * stride;
        if (T.hist[ba] === T.hist[bb] && T.hist[ba + 1] === T.hist[bb + 1]) continue;
        at(sa, i, A); at(sb, i, B);
        out[o++] = A[0]; out[o++] = A[1]; out[o++] = A[2]; out[o++] = a0; out[o++] = 0;
        out[o++] = B[0]; out[o++] = B[1]; out[o++] = B[2]; out[o++] = a1; out[o++] = 0;
      }
    }
    return { v: out.subarray(0, o), n: o / 5 };
  }
  clear() {
    const gl = this.gl; if (!gl) return;
    for (const it of this.items) { gl.deleteBuffer(it.vb); gl.deleteBuffer(it.ib); gl.deleteTexture(it.tex); }
    if (this.vol) { gl.deleteBuffer(this.vol.vb); gl.deleteBuffer(this.vol.ib); gl.deleteTexture(this.vol.tex); }
    this.items = []; this.pts = null; this.vol = null; this.map?.triggerRepaint();
  }
  render(gl, args) {
    if (!this.items.length && !this.pts && !this.vol) return;
    const d = args.defaultProjectionData, sd = args.shaderData;
    this.begin(gl);
    if (this.items.length) {
      const { p, u } = this.prog(gl, sd, 'tex'); gl.useProgram(p); this.setProj(gl, u, d); gl.uniform1i(u.u_tex, 0); gl.activeTexture(gl.TEXTURE0);
      for (const it of this.items) {
        gl.bindBuffer(gl.ARRAY_BUFFER, it.vb); this.bindAttribs(gl); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.ib);
        gl.bindTexture(gl.TEXTURE_2D, it.tex); gl.drawElements(gl.TRIANGLES, it.n, gl.UNSIGNED_INT, 0);
      }
    }
    if (this.vol) this.drawVolume(gl, sd, d);
    if (this.pts) {
      const dpr = this.map.getPixelRatio?.() ?? window.devicePixelRatio;
      if (this.pts.trail) {
        const { p, u } = this.prog(gl, sd, 'line'); gl.useProgram(p); this.setProj(gl, u, d);
        const t = this.trailVerts(); gl.bindBuffer(gl.ARRAY_BUFFER, this.lbuf); gl.bufferData(gl.ARRAY_BUFFER, t.v, gl.DYNAMIC_DRAW); this.bindAttribs(gl, 2);
        gl.drawArrays(gl.LINES, 0, t.n);
      }
      const { p, u } = this.prog(gl, sd, 'pt', 'vec2', 'gl_PointSize = u_size;'); gl.useProgram(p); this.setProj(gl, u, d); gl.uniform1f(u.u_size, 3.0 * dpr);
      const pv = this.pointVerts();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, pv.v, gl.DYNAMIC_DRAW); this.bindAttribs(gl); gl.drawArrays(gl.POINTS, 0, pv.n);
    }
    gl.bindTexture(gl.TEXTURE_3D, null);
    this.end(gl);
  }
  drawVolume(gl, sd, d) {
    const V = this.vol, cam = this.getCam(), [w, s, e, n] = V.r;
    // camera in volume coordinates: s east, t south, u = depth fraction (the box is dmax * k tall in the scene)
    const cs = (cam.lon - w) / (e - w), ct = (n - cam.lat) / (n - s), cu = -cam.alt / (V.dmax * V.k);
    const inside = cs >= 0 && cs <= 1 && ct >= 0 && ct <= 1 && cu >= 0 && cu <= 1;
    const { p, u } = this.prog(gl, sd, 'vol', 'vec3'); gl.useProgram(p); this.setProj(gl, u, d);
    const mlat = Math.cos((((n + s) / 2) * Math.PI) / 180);
    gl.uniform3f(u.u_cam, cs, ct, cu); gl.uniform3f(u.u_ext, (e - w) * 111320 * mlat, (n - s) * 111320, V.dmax * V.k);
    gl.uniform1f(u.u_sigma, 2.6 / (V.dmax * V.k)); gl.uniform1f(u.u_inside, inside ? 1 : 0); gl.uniform1f(u.u_seed, 0); gl.uniform1f(u.u_nz, V.nz);
    gl.uniform1i(u.u_tex, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, V.tex); gl.activeTexture(gl.TEXTURE0);
    if (inside) gl.disable(gl.DEPTH_TEST); else gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER, V.vb); this.bindAttribs(gl, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, V.ib);
    gl.drawElements(gl.TRIANGLES, V.n, gl.UNSIGNED_INT, 0);
    gl.enable(gl.DEPTH_TEST);
  }
}
