// MapLibre custom layer drawing the water views: textured meshes (slice, curtain, volume slices) and
// point sprites (current particles), positioned by mercator x/y plus an elevation in metres through
// MapLibre's own projectTileFor3D, so it works under globe projection and sits at real depth.
import { MercatorCoordinate } from 'maplibre-gl';

const VS = (shaderData, extra) => `#version 300 es
${shaderData.vertexShaderPrelude}
${shaderData.define}
in vec2 a_pos; in float a_elev; in vec2 a_uv; out vec2 v_uv;
void main() { gl_Position = projectTileFor3D(a_pos, a_elev); v_uv = a_uv; ${extra} }`;
const FS_TEX = `#version 300 es
precision mediump float; in vec2 v_uv; uniform sampler2D u_tex; out vec4 o;
void main() { o = texture(u_tex, v_uv); }`;
const FS_PT = `#version 300 es
precision mediump float; out vec4 o;
void main() { vec2 d = gl_PointCoord - 0.5; if (dot(d, d) > 0.25) discard; o = vec4(0.9, 0.9, 0.9, 0.9); }`;

export class WaterLayer {
  constructor() { this.id = 'water'; this.type = 'custom'; this.renderingMode = '3d'; this.items = []; this.progs = new Map(); this.pts = null; }
  onAdd(map, gl) { this.map = map; this.gl = gl; this.buf = gl.createBuffer(); }
  prog(gl, shaderData, kind) {
    const key = `${shaderData.variantName}:${kind}`;
    if (this.progs.has(key)) return this.progs.get(key);
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.slice(0, 200)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, VS(shaderData, kind === 'pt' ? 'gl_PointSize = 4.0;' : '')));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, kind === 'pt' ? FS_PT : FS_TEX));
    gl.bindAttribLocation(p, 0, 'a_pos'); gl.bindAttribLocation(p, 1, 'a_elev'); gl.bindAttribLocation(p, 2, 'a_uv');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (const n of ['u_projection_matrix', 'u_projection_fallback_matrix', 'u_projection_tile_mercator_coords', 'u_projection_clipping_plane', 'u_projection_transition', 'u_projection_tile_origin', 'u_projection_tile_origin_position', 'u_projection_clip_antimeridian', 'u_tex']) u[n] = gl.getUniformLocation(p, n);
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
    const v = new Float32Array((nx + 1) * (ny + 1) * 5), idx = new Uint32Array(nx * ny * 6); let o = 0, q = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const s = i / nx, t = j / ny, [lon, lat, el] = corner(s, t), m = MercatorCoordinate.fromLngLat([lon, lat]);
      v[o++] = m.x; v[o++] = m.y; v[o++] = el; v[o++] = s; v[o++] = t;
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.set([a, c, b, b, c, d], q); q += 6; }
    this.items.push({ ...this.upload(v, idx), tex: this.texture(canvas) });
    this.map.triggerRepaint();
  }
  setPoints(lonlat, elev) {
    const n = lonlat.length / 2, v = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) { const m = MercatorCoordinate.fromLngLat([lonlat[i * 2], lonlat[i * 2 + 1]]); v[i * 5] = m.x; v[i * 5 + 1] = m.y; v[i * 5 + 2] = elev; }
    this.pts = { v, n }; this.map.triggerRepaint();
  }
  clear() {
    const gl = this.gl; if (!gl) return;
    for (const it of this.items) { gl.deleteBuffer(it.vb); gl.deleteBuffer(it.ib); gl.deleteTexture(it.tex); }
    this.items = []; this.pts = null; this.map?.triggerRepaint();
  }
  bindAttribs(gl) {
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 8); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 20, 12);
  }
  render(gl, args) {
    if (!this.items.length && !this.pts) return;
    gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    const d = args.defaultProjectionData;
    if (this.items.length) {
      const { p, u } = this.prog(gl, args.shaderData, 'tex'); gl.useProgram(p); this.setProj(gl, u, d); gl.uniform1i(u.u_tex, 0); gl.activeTexture(gl.TEXTURE0);
      for (const it of this.items) {
        gl.bindBuffer(gl.ARRAY_BUFFER, it.vb); this.bindAttribs(gl); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.ib);
        gl.bindTexture(gl.TEXTURE_2D, it.tex); gl.drawElements(gl.TRIANGLES, it.n, gl.UNSIGNED_INT, 0);
      }
    }
    if (this.pts) {
      const { p, u } = this.prog(gl, args.shaderData, 'pt'); gl.useProgram(p); this.setProj(gl, u, d);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.pts.v, gl.DYNAMIC_DRAW); this.bindAttribs(gl); gl.drawArrays(gl.POINTS, 0, this.pts.n);
    }
    gl.disableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.depthMask(true);
  }
}
