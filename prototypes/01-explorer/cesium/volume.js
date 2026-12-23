// Ray-marched volume for the water layers: a Cesium material on the back faces of a box that spans the area (sea surface down
// to the deepest water). Each pixel marches a ray from the camera (or from the sea surface, seen from outside) to the box's
// far face, converts every sample point to longitude / latitude / depth and reads the packed 3D data (see volumeAtlas in
// shared/water.js) with trilinear filtering. Cells with no data are transparent, so the seabed and the coast cut the volume.
// The ray does not stop at terrain between the camera and the volume (depth test is off, the back faces are below the seabed).
import * as Cesium from 'cesium';

const SOURCE = `
czm_material czm_getMaterial(czm_materialInput materialInput)
{
  czm_material material = czm_getDefaultMaterial(materialInput);
  material.alpha = 0.0;
  vec3 camW = czm_inverseView[3].xyz;
  vec3 endW = (czm_inverseView * vec4(-materialInput.positionToEyeEC, 1.0)).xyz;
  vec3 dir = endW - camW;
  float tmax = length(dir);
  dir /= tmax;
  const float R = 6378137.0;
  const vec3 S = vec3(1.0, 1.0, 1.0033640898);
  vec3 o = camW / R * S, d = dir * S;
  float A = dot(d, d), B = dot(o, d), C = dot(o, o) - 1.0, disc = B * B - A * C;
  float t0 = 0.0;
  if (C > 0.0) {
    if (disc < 0.0) return material;
    t0 = max(0.0, (-B - sqrt(disc)) / A * R);
  }
  float len = tmax - t0;
  if (len <= 0.0) return material;
  const int N = 72;
  float dt = len / float(N);
  float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  float sigma = vp.w / (vp.y * vp.z);
  const float a = 6378137.0, b = 6356752.314245, e2 = 0.00669437999014, ep2 = 0.00673949674228;
  vec3 col = vec3(0.0);
  float acc = 0.0;
  for (int i = 0; i < N; i++) {
    float t = t0 + (float(i) + jitter) * dt;
    vec3 p = camW + dir * t;
    float pr = length(p.xy);
    float th = atan(p.z * a, pr * b), sth = sin(th), cth = cos(th);
    float lat = atan(p.z + ep2 * b * sth * sth * sth, pr - e2 * a * cth * cth * cth);
    float lon = atan(p.y, p.x);
    float sl = sin(lat);
    float h = pr / cos(lat) - a / sqrt(1.0 - e2 * sl * sl);
    float depth = -h / vp.z;
    float u = (lon - rect.x) / (rect.z - rect.x), v = (lat - rect.y) / (rect.w - rect.y);
    if (u < 0.0 || u > 1.0 || v < 0.0 || v > 1.0 || depth < 0.0 || depth > vp.y) continue;
    float zf = sqrt(depth / vp.y) * (vp.x - 1.0);
    float z0 = floor(zf), z1 = min(z0 + 1.0, vp.x - 1.0), fz = zf - z0;
    float uu = clamp(u, 0.5 / dims.x, 1.0 - 0.5 / dims.x), vv = clamp(v, 0.5 / dims.y, 1.0 - 0.5 / dims.y);
    vec4 c0 = texture(atlas, vec2((mod(z0, dims.z) + uu) / dims.z, 1.0 - (floor(z0 / dims.z) + 1.0 - vv) / dims.w));
    vec4 c1 = texture(atlas, vec2((mod(z1, dims.z) + uu) / dims.z, 1.0 - (floor(z1 / dims.z) + 1.0 - vv) / dims.w));
    float aa = mix(c0.a, c1.a, fz);
    if (aa < 0.02) continue;
    vec3 c = mix(c0.rgb * c0.a, c1.rgb * c1.a, fz) / aa;
    float ai = (1.0 - exp(-sigma * dt * aa)) * (1.0 - acc);
    col += c * ai;
    acc += ai;
    if (acc > 0.97) break;
  }
  material.diffuse = acc > 0.0 ? col / acc : vec3(0.0);
  material.alpha = acc;
  return material;
}`;

// vol: the object from volumeAtlas(); k: vertical exaggeration; tau: optical depth of a straight look down through the whole volume
// steps: ray-march samples per pixel (a quality tier knob)
export function volumePrimitive(vol, k, tau = 2.2, steps = 72) {
  const [w, s, e, n] = vol.rect.map(Cesium.Math.toRadians);
  const material = new Cesium.Material({
    translucent: true,
    fabric: {
      type: `BathysVolume${steps}`,
      uniforms: {
        atlas: Cesium.Material.DefaultImageId,
        rect: new Cesium.Cartesian4(w, s, e, n),
        dims: new Cesium.Cartesian4(vol.w, vol.h, vol.cols, vol.rows),
        vp: new Cesium.Cartesian4(vol.nz, vol.dmax, k, tau),
      },
      source: SOURCE.replace('const int N = 72;', `const int N = ${Math.max(8, Math.round(steps))};`),
    },
  });
  material.uniforms.atlas = vol.canvas;  // not in the fabric: Material deep-clones its fabric, and a canvas cannot be cloned
  const appearance = new Cesium.MaterialAppearance({
    material, translucent: true, closed: false, flat: true,
    renderState: { blending: Cesium.BlendingState.ALPHA_BLEND, depthTest: { enabled: false }, depthMask: false, cull: { enabled: true, face: Cesium.CullFace.FRONT } },
  });
  const geometry = new Cesium.RectangleGeometry({
    rectangle: new Cesium.Rectangle(w, s, e, n), height: 0, extrudedHeight: -vol.dmax * k, granularity: Cesium.Math.RADIANS_PER_DEGREE * 1.0,
    vertexFormat: Cesium.MaterialAppearance.MaterialSupport.TEXTURED.vertexFormat,
  });
  return new Cesium.Primitive({ geometryInstances: new Cesium.GeometryInstance({ geometry }), appearance, asynchronous: false });
}
