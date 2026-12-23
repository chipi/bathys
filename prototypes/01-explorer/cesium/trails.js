// Flow-line trails for the particle layers: one instanced draw call of screen-space quads (a line of constant pixel width,
// fading toward the tail), positions rewritten each frame. Written against Cesium's DrawCommand because Cesium's polylines
// rebuild their vertex data on every position change, too slow for ~5,000 segments per frame on a phone.
import * as Cesium from 'cesium';

const VS = `
in vec2 corner;   // x: 0 at the segment start, 1 at its end; y: side, -1 or +1
in vec3 posA;
in vec3 posB;
in vec2 fade;     // alpha at the start and at the end
out float v_alpha;
uniform float u_width;
void main() {
  vec4 a = czm_modelViewProjection * vec4(posA, 1.0);
  vec4 b = czm_modelViewProjection * vec4(posB, 1.0);
  float al = mix(fade.x, fade.y, corner.x);
  if (a.w <= 1.0 || b.w <= 1.0 || al <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); v_alpha = 0.0; return; }
  vec2 res = czm_viewport.zw;
  vec2 d = (b.xy / b.w - a.xy / a.w) * res * 0.5;
  float l = length(d);
  vec2 n = l > 1e-4 ? vec2(-d.y, d.x) / l : vec2(0.0, 1.0);
  vec4 p = mix(a, b, corner.x);
  p.xy += n * corner.y * u_width * 0.5 * 2.0 / res * p.w;
  gl_Position = p;
  v_alpha = al;
}`;
const FS = `
in float v_alpha;
uniform vec3 u_color;
void main() { out_FragColor = vec4(u_color * v_alpha, v_alpha); }`;

export class Trails {
  // widthPx: line width in CSS pixels, multiplied by the render resolution scale
  constructor(scene, { widthPx = 2.2, color = [0.92, 0.97, 1.0] } = {}) {
    this.scene = scene; this.widthPx = widthPx; this.color = new Cesium.Cartesian3(...color);
    this.n = 0; this.len = 0; this.points = null; this.command = null; this.show = true;
    this.frame = new Cesium.Matrix4(); this.centre = new Cesium.Cartesian3();
    this.east = new Cesium.Cartesian3(); this.north = new Cesium.Cartesian3(); this.up = new Cesium.Cartesian3();
  }

  // (re)configure for n particles with `len` positions each; centre = [lon, lat] degrees of the local frame
  setup(n, len, centre) {
    this.destroyGpu(); this.n = n; this.len = len;
    const ell = Cesium.Ellipsoid.WGS84;
    Cesium.Cartesian3.fromDegrees(centre[0], centre[1], 0, ell, this.centre);
    Cesium.Transforms.eastNorthUpToFixedFrame(this.centre, ell, this.frame);
    const f = this.frame;
    this.ex = f[0]; this.ey = f[1]; this.ez = f[2]; this.nx = f[4]; this.ny = f[5]; this.nz = f[6]; this.ux = f[8]; this.uy = f[9]; this.uz = f[10];
    this.stride = len + 1;                       // one padding point per particle keeps instance m = points m and m + 1
    this.points = new Float32Array(n * this.stride * 3);
    const ctx = this.scene.context, inst = n * this.stride;
    const fade = new Float32Array(inst * 2);
    for (let i = 0; i < n; i++) for (let s = 0; s < this.stride; s++) {
      const m = i * this.stride + s, live = s < len - 1;
      fade[m * 2] = live ? 0.9 * (1 - s / (len - 1)) ** 1.5 : 0; fade[m * 2 + 1] = live ? 0.9 * (1 - (s + 1) / (len - 1)) ** 1.5 : 0;
    }
    this.pointBuffer = Cesium.Buffer.createVertexBuffer({ context: ctx, typedArray: this.points, usage: Cesium.BufferUsage.DYNAMIC_DRAW });
    const cornerBuf = Cesium.Buffer.createVertexBuffer({ context: ctx, typedArray: new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), usage: Cesium.BufferUsage.STATIC_DRAW });
    const fadeBuf = Cesium.Buffer.createVertexBuffer({ context: ctx, typedArray: fade, usage: Cesium.BufferUsage.STATIC_DRAW });
    const F = Cesium.ComponentDatatype.FLOAT;
    this.vao = new Cesium.VertexArray({ context: ctx, attributes: [
      { index: 0, vertexBuffer: cornerBuf, componentsPerAttribute: 2, componentDatatype: F },
      { index: 1, vertexBuffer: this.pointBuffer, componentsPerAttribute: 3, componentDatatype: F, offsetInBytes: 0, strideInBytes: 12, instanceDivisor: 1 },
      { index: 2, vertexBuffer: this.pointBuffer, componentsPerAttribute: 3, componentDatatype: F, offsetInBytes: 12, strideInBytes: 12, instanceDivisor: 1 },
      { index: 3, vertexBuffer: fadeBuf, componentsPerAttribute: 2, componentDatatype: F, instanceDivisor: 1 },
    ] });
    this.program = Cesium.ShaderProgram.fromCache({ context: ctx, vertexShaderSource: VS, fragmentShaderSource: FS, attributeLocations: { corner: 0, posA: 1, posB: 2, fade: 3 } });
    const renderState = Cesium.RenderState.fromCache({ depthTest: { enabled: true }, depthMask: false, blending: Cesium.BlendingState.PRE_MULTIPLIED_ALPHA_BLEND });
    this.command = new Cesium.DrawCommand({
      primitiveType: Cesium.PrimitiveType.TRIANGLE_STRIP, vertexArray: this.vao, shaderProgram: this.program, renderState,
      count: 4, instanceCount: inst, pass: Cesium.Pass.TRANSLUCENT, cull: false, modelMatrix: this.frame,
      boundingVolume: new Cesium.BoundingSphere(this.centre, 1e6), owner: this,
      uniformMap: { u_width: () => this.widthPx * (this.scene.pixelRatio || 1), u_color: () => this.color },
    });
  }

  // write positions from a trail ({n, len, head, stride 2|3, hist}) of degrees (and depth in metres when stride is 3);
  // height = -depth * k (or -depthM * k for the 2 stride case)
  write(trail, k, depth2d = 0) {
    const { n, len, head, stride, hist } = trail, pts = this.points, ell = Cesium.Ellipsoid.WGS84.radii, a = ell.x, e2 = 1 - (ell.z * ell.z) / (a * a);
    const cx = this.centre.x, cy = this.centre.y, cz = this.centre.z, D = Math.PI / 180;
    for (let i = 0; i < n; i++) {
      let o = i * this.stride * 3;
      for (let s = 0; s < len; s++, o += 3) {
        const slot = (head - s + len) % len, q = (slot * n + i) * stride;
        const lon = hist[q] * D, lat = hist[q + 1] * D, h = -(stride === 3 ? hist[q + 2] : depth2d) * k;
        const sl = Math.sin(lat), cl = Math.cos(lat), N = a / Math.sqrt(1 - e2 * sl * sl);
        const x = (N + h) * cl * Math.cos(lon) - cx, y = (N + h) * cl * Math.sin(lon) - cy, z = (N * (1 - e2) + h) * sl - cz;
        pts[o] = this.ex * x + this.ey * y + this.ez * z; pts[o + 1] = this.nx * x + this.ny * y + this.nz * z; pts[o + 2] = this.ux * x + this.uy * y + this.uz * z;
      }
      pts[o] = pts[o - 3]; pts[o + 1] = pts[o - 2]; pts[o + 2] = pts[o - 1];
    }
    this.pointBuffer.copyFromArrayView(pts);
    this.scene.requestRender();
  }

  update(frameState) {
    if (this.show && this.command && frameState.passes.render) frameState.commandList.push(this.command);
  }
  destroyGpu() {
    if (!this.command) return;
    this.vao.destroy(); this.pointBuffer.destroy(); this.command = null; this.vao = null;
  }
  isDestroyed() { return false; }
  destroy() { this.destroyGpu(); return Cesium.destroyObject(this); }
}
