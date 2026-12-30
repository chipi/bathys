// The village today, some sixty years on. The garage and the tool shed still stand, grown over, with the
// shark cages; the house and the cabin were taken away, and a line marks where each stood. The shapes are
// the buildings' own; what grows on them is our drawing after photographs of the remains.
import * as THREE from 'three';
import type { SiteBuilding, SiteData, SitePart } from '#lib/site/types.ts';
import { buildCopies, type ShapedPart } from '../geometry.ts';
import { noise, seeded } from './noise.ts';
import {
	body,
	crust,
	crustColour,
	domeOf,
	reefSkin,
	TINTS,
	type Dome,
	type Kind
} from './overgrown.ts';
import { nearest, underwater, type Ground } from './reef.ts';

type V = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v(0, 1, 0);
type Lamps = SiteData['lights'];

// The rule of colour wants a lamp to reckon with: one that gives no light, far below.
const dark: Lamps = [{ at: [0, -200, 0], colour: '#000000', intensity: 0, reach: 1 }];

// The old paint is gone: the crust's own colours lie on the steel, with a trace of yellow left.
function encrusted(geometry: THREE.BufferGeometry, shade = 0.5) {
	const out = geometry.index ? geometry.toNonIndexed() : geometry.clone();
	const P = out.attributes.position;
	const colour = new Float32Array(P.count * 3);
	const c = new THREE.Color();
	const at = v(0, 0, 0);
	for (let i = 0; i < P.count; i++) {
		at.fromBufferAttribute(P, i);
		crustColour(at, shade, c);
		if (noise(at.x * 6 + 9, at.y * 6, at.z * 6) > 0.8) c.set('#a89438');
		c.toArray(colour, i * 3);
	}
	out.setAttribute('color', new THREE.BufferAttribute(colour, 3));
	out.computeVertexNormals();
	return out;
}

// One shape planted many times, every root a little below what it grows from.
interface Plant {
	at: V;
	to: V;
	size: number;
}

function planter(group: THREE.Group, small: boolean) {
	const random = seeded(64);
	const material = reefSkin(dark, 2, THREE.DoubleSide);
	const beds = new Map<Kind, Plant[]>();
	return {
		random,
		plant(kind: Kind, plant: Plant) {
			beds.set(kind, [...(beds.get(kind) ?? []), plant]);
		},
		done() {
			const dummy = new THREE.Object3D();
			for (const [kind, all] of beds) {
				const list = small ? all.filter((_, i) => i % 5 < 3) : all;
				// A table is seen from below as often as not: a little of its own light keeps it from black.
				const own = kind === 'table' ? reefSkin(dark, 2, THREE.DoubleSide) : material;
				if (kind === 'table') own.emissive.set('#1e1c10');
				const mesh = new THREE.InstancedMesh(body(kind), own, list.length);
				const tints = TINTS[kind];
				list.forEach(({ at, to, size }, i) => {
					dummy.position.copy(at);
					if (kind === 'table') {
						// Level, reaching outwards.
						dummy.quaternion.setFromAxisAngle(UP, Math.atan2(-to.z, to.x));
						// Its rim hangs a little, and shows its face to who looks from beside it.
						dummy.rotateZ(-0.3);
					} else {
						dummy.quaternion.setFromUnitVectors(UP, to.clone().normalize());
						dummy.rotateY(random() * Math.PI * 2);
					}
					dummy.scale.setScalar(size);
					dummy.updateMatrix();
					mesh.setMatrixAt(i, dummy.matrix);
					mesh.setColorAt(i, new THREE.Color(tints[Math.floor(random() * tints.length)]));
				});
				mesh.name = `today-${kind}`;
				mesh.computeBoundingSphere();
				group.add(mesh);
			}
			beds.clear();
		}
	};
}

type Planter = ReturnType<typeof planter>;

interface Face {
	a: V;
	b: V;
	c: V;
	normal: V;
}

// The faces of some shapes, each turned away from a middle.
function facesOf(list: THREE.BufferGeometry[], middleOf: (centre: V) => V) {
	const out: Face[] = [];
	for (const g of list) {
		const P = g.attributes.position;
		const n = g.index ? g.index.count : P.count;
		for (let i = 0; i < n; i += 3) {
			const [a, b, c] = [0, 1, 2].map((k) =>
				v(0, 0, 0).fromBufferAttribute(P, g.index ? g.index.getX(i + k) : i + k)
			);
			const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
			const centre = a.clone().add(b).add(c).divideScalar(3);
			if (normal.dot(centre.clone().sub(middleOf(centre))) < 0) normal.negate();
			out.push({ a, b, c, normal });
		}
	}
	return out;
}

// Plants spread evenly by area over some faces, each leaning from straight up towards the face's way.
function sow(
	plants: Planter,
	faces: Face[],
	kind: Kind,
	wanted: number,
	size: [number, number],
	lean: number,
	fits: (n: V) => boolean = () => true
) {
	const suited = faces.filter((f) => fits(f.normal));
	const sums: number[] = [];
	let sum = 0;
	for (const f of suited) {
		sums.push((sum += f.b.clone().sub(f.a).cross(f.c.clone().sub(f.a)).length()));
	}
	if (!sum) return;
	const random = plants.random;
	for (let n = 0; n < wanted; n++) {
		const goal = random() * sum;
		let lo = 0;
		let hi = sums.length - 1;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (sums[mid] < goal) lo = mid + 1;
			else hi = mid;
		}
		const { a, b, c, normal } = suited[lo];
		const root = Math.sqrt(random());
		const share = random();
		const big = size[0] + random() ** 1.6 * (size[1] - size[0]);
		const at = a
			.clone()
			.multiplyScalar(1 - root)
			.addScaledVector(b, root * (1 - share))
			.addScaledVector(c, root * share)
			.addScaledVector(normal, -0.04 * big);
		plants.plant(kind, { at, to: UP.clone().lerp(normal, lean), size: big });
	}
}

// A rough lumpy body, pushed in and out and painted as crust.
function lumps(geometry: THREE.BufferGeometry, deep: number, shade: number) {
	geometry.computeVertexNormals();
	const P = geometry.attributes.position;
	const N = geometry.attributes.normal;
	const colour = new Float32Array(P.count * 3);
	const c = new THREE.Color();
	const p = v(0, 0, 0);
	for (let i = 0; i < P.count; i++) {
		p.fromBufferAttribute(P, i);
		const n =
			noise(p.x * 3.1, p.y * 3.1, p.z * 3.1) * 0.65 + noise(p.x * 8, p.y * 8, p.z * 8) * 0.35;
		p.x += N.getX(i) * (n - 0.45) * deep;
		p.y += N.getY(i) * (n - 0.45) * deep;
		p.z += N.getZ(i) * (n - 0.45) * deep;
		P.setXYZ(i, p.x, p.y, p.z);
		crustColour(p, shade, c)
			.multiplyScalar(0.55 + n)
			.toArray(colour, i * 3);
	}
	geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
	geometry.computeVertexNormals();
	return geometry;
}

// Takes out the faces round the portholes, so that they stay holes.
function open(g: THREE.BufferGeometry, ports: V[]) {
	const P = g.attributes.position;
	const old = g.index!.array;
	const kept: number[] = [];
	const p = v(0, 0, 0);
	const q = v(0, 0, 0);
	for (let i = 0; i < old.length; i += 3) {
		p.set(0, 0, 0);
		for (let k = 0; k < 3; k++) p.add(q.fromBufferAttribute(P, old[i + k]));
		p.divideScalar(3);
		if (!ports.some((port) => p.distanceTo(port) < 0.27)) kept.push(old[i], old[i + 1], old[i + 2]);
	}
	g.setIndex(kept);
}

// The model's steel still to be seen under and round the crust: the rim and the legs.
const STEEL = /^(rim|legs|leg-|foot-)/;
const HULL = /^dome-(far|near)$/;
const PORTS = /^portholes-(far|near)$/;

function garage(building: SiteBuilding, small: boolean, time: { value: number }) {
	const group = new THREE.Group();
	if (!building.data) return group;
	const data = building.data;
	const place = new THREE.Matrix4()
		.makeRotationY(building.turn)
		.setPosition(building.position[0], building.position[1], building.position[2]);
	const steel: { id: string; geometry: THREE.BufferGeometry }[] = [];
	const hull: THREE.BufferGeometry[] = [];
	const ports: V[] = [];
	for (const part of data.parts) {
		if (!part.modelled || part.shape === 'paint' || part.mount) continue;
		if (!STEEL.test(part.id) && !HULL.test(part.id) && !PORTS.test(part.id)) continue;
		for (const { geometry } of buildCopies(part as ShapedPart, data.parts)) {
			geometry.applyMatrix4(place);
			if (HULL.test(part.id)) hull.push(geometry);
			else if (PORTS.test(part.id)) {
				geometry.computeBoundingBox();
				ports.push(geometry.boundingBox!.getCenter(v(0, 0, 0)));
			} else steel.push({ id: part.id, geometry });
		}
	}
	const box = new THREE.Box3();
	for (const g of hull) {
		g.computeBoundingBox();
		box.union(g.boundingBox!);
	}
	const middle = v((box.min.x + box.max.x) / 2, box.min.y + 1.1, (box.min.z + box.max.z) / 2);
	const dome = domeOf(hull, middle, box.min.y);
	const rust = reefSkin(dark, 3, THREE.DoubleSide);
	for (const { geometry } of steel) group.add(new THREE.Mesh(encrusted(geometry, 0.9), rust));

	// The body of growth, open at the portholes, and the room inside it.
	const { mesh, outside } = crust(dome, ports, dark, small);
	open(mesh.geometry, ports);
	const high = Math.max(...ports.map((p) => p.y)) + 0.45;
	group.add(mesh, room(dome, ports, high), skinOfAir(dome, high, time), beams(ports, middle, time));

	// What grows out of the crust.
	const plants = planter(group, small);
	const random = plants.random;
	const near = (p: V) => ports.some((port) => p.distanceTo(port) < 0.55);
	const grow = (
		kind: Kind,
		wanted: number,
		from: [number, number],
		size: [number, number],
		lean: (out: V) => V,
		sunk = 0.05
	) => {
		for (let i = 0, tries = 0; i < wanted && tries < wanted * 5; tries++) {
			const a = random() * Math.PI * 2;
			// Even over the dome's face, not crowded at the top.
			const [lo, hi] = [Math.cos(from[0]), Math.cos(from[1])];
			const b = Math.acos(lo + (hi - lo) * random());
			const at = outside(a, b).at;
			if (near(at)) continue;
			const out = at.clone().sub(middle).normalize();
			const big = size[0] + random() ** 1.6 * (size[1] - size[0]);
			plants.plant(kind, { at: at.addScaledVector(out, -sunk * big), to: lean(out), size: big });
			i++;
		}
	};
	const up = (lean: number) => (out: V) => UP.clone().lerp(out, lean);
	grow('mound', 80, [0, 1.5], [0.45, 1.3], up(0.85), 0.09);
	grow('knob', 130, [0.2, 2], [0.22, 0.55], up(1), 0.08);
	grow('staghorn', 60, [0, 1.25], [0.55, 1.2], up(0.55));
	grow('bush', 45, [0.3, 1.3], [0.4, 0.8], up(0.6));
	grow('bush', 50, [1.45, dome.foot], [0.45, 1], (out) => out.clone().add(v(0, -0.35, 0)));
	grow('tubes', 55, [0.8, dome.foot], [0.5, 1.1], up(1));
	// Few, and good: where a reader sees their faces and their rims.
	for (const [a, b, size] of [
		[3.5, 1.3, 1.55],
		[2.55, 1.55, 1.2],
		[4.6, 1.45, 1.3],
		[0.5, 1.35, 1.05]
	]) {
		const at = outside(a, b).at;
		const out = at.clone().sub(middle).normalize();
		// Rooted deep, so that the crust holds half of it.
		plants.plant('table', { at: at.addScaledVector(out, -0.2 * size), to: out, size });
	}
	const hang = () => v(random() * 0.2 - 0.1, -1, random() * 0.2 - 0.1);
	grow('whip', 85, [dome.foot - 0.3, dome.foot], [0.6, 1.3], hang, 0);

	// The legs in sleeves of crust, with soft corals at the joints.
	for (const { id, geometry } of steel) {
		if (id !== 'legs' && id !== 'legs-lower') continue;
		const P = geometry.attributes.position;
		geometry.computeBoundingBox();
		const { min, max } = geometry.boundingBox!;
		const [low, top] = [v(0, 0, 0), v(0, 0, 0)];
		let [lows, tops] = [0, 0];
		for (let i = 0; i < P.count; i++) {
			const p = v(0, 0, 0).fromBufferAttribute(P, i);
			if (p.y < min.y + 0.12) {
				low.add(p);
				lows++;
			}
			if (p.y > max.y - 0.12) {
				top.add(p);
				tops++;
			}
		}
		if (!lows || !tops) continue;
		low.divideScalar(lows);
		top.divideScalar(tops);
		// Nothing of a leg reaches up into the room.
		if (top.y > box.min.y) top.lerp(low, (top.y - box.min.y) / (top.y - low.y));
		const along = top.clone().sub(low);
		const sleeve = new THREE.CylinderGeometry(0.13, 0.17, along.length(), 16, 22, true);
		sleeve.applyQuaternion(
			new THREE.Quaternion().setFromUnitVectors(UP, along.clone().normalize())
		);
		const half = low.clone().addScaledVector(along, 0.5);
		sleeve.translate(half.x, half.y, half.z);
		group.add(new THREE.Mesh(lumps(sleeve, 0.17, 0.8), rust));
		for (let i = 0; i < 9; i++) {
			const at = low.clone().addScaledVector(along, i < 3 ? 0.02 + i * 0.03 : random());
			const out = v(random() - 0.5, 0.1, random() - 0.5).normalize();
			at.addScaledVector(out, 0.14);
			const size = 0.22 + random() * 0.28;
			plants.plant(i % 3 ? 'bush' : 'knob', { at, to: out.add(v(0, 0.3, 0)), size });
		}
	}
	plants.done();
	return group;
}

const towards = (a: number, b: number) =>
	v(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a));

// The room inside: dim blue-green, brown with sponges, lighter near the ports; dry and dark over the air.
function room(dome: Dome, ports: V[], high: number) {
	const [round, down] = [130, 80];
	const points: number[] = [];
	const colours: number[] = [];
	const index: number[] = [];
	const c = new THREE.Color();
	for (let j = 0; j <= down; j++) {
		for (let i = 0; i <= round; i++) {
			const a = ((i % round) / round) * Math.PI * 2;
			const b = (j / down) * dome.foot;
			const at = towards(a, b)
				.multiplyScalar(dome.radius(a, b) * 0.95)
				.add(dome.middle);
			points.push(at.x, at.y, at.z);
			const growth = noise(at.x * 6.5, at.y * 6.5, at.z * 6.5);
			c.set('#1c3833').lerp(
				new THREE.Color('#453624'),
				THREE.MathUtils.smoothstep(growth, 0.45, 0.72)
			);
			const lit = Math.max(...ports.map((p) => Math.exp(-(p.distanceTo(at) ** 2) * 1.6)));
			c.multiplyScalar(0.35 + noise(at.x * 14, at.y * 14, at.z * 14) * 0.5 + lit * 1.6);
			if (at.y > high) c.set('#030706');
			c.toArray(colours, colours.length);
		}
	}
	for (let j = 0; j < down; j++) {
		for (let i = 0; i < round; i++) {
			const a = j * (round + 1) + i;
			const b = a + round + 1;
			index.push(a, a + 1, b, a + 1, b + 1, b);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
	g.setIndex(index);
	open(g, ports);
	const group = new THREE.Group();
	const walls = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
	group.add(new THREE.Mesh(g, walls));
	// Tube worms on the walls.
	const worms = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.012, 0.007, 0.13, 5).translate(0, 0.065, 0),
		new THREE.MeshBasicMaterial({ color: '#b9a98a' }),
		90
	);
	const random = seeded(3);
	const dummy = new THREE.Object3D();
	for (let i = 0; i < 90; i++) {
		const a = random() * Math.PI * 2;
		const b = 0.8 + random() * (dome.foot - 0.9);
		const out = towards(a, b);
		dummy.position
			.copy(out)
			.multiplyScalar(dome.radius(a, b) * 0.95)
			.add(dome.middle);
		dummy.quaternion.setFromUnitVectors(
			UP,
			out
				.negate()
				.add(v(0, 0.6, 0))
				.normalize()
		);
		dummy.scale.setScalar(dummy.position.y > high ? 0 : 0.5 + random());
		dummy.updateMatrix();
		worms.setMatrixAt(i, dummy.matrix);
		worms.setColorAt(i, new THREE.Color().setScalar(0.25 + random() * 0.4));
	}
	group.add(worms);
	// Each port is a round opening with the blue of the sea beyond it.
	const sea = new THREE.ShaderMaterial({
		fog: false,
		vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
		fragmentShader: `varying vec2 vUv;
      void main() {
        vec3 c = mix(vec3(0.07, 0.22, 0.34), vec3(0.36, 0.66, 0.78), smoothstep(0.05, 1.0, vUv.y));
        gl_FragColor = vec4(c * (1.0 - 0.5 * smoothstep(0.36, 0.5, length(vUv - 0.5))), 1.0);
        #include <colorspace_fragment>
      }`
	});
	const iron = new THREE.MeshBasicMaterial({ color: '#24301f' });
	for (const port of ports) {
		const away = port.clone().sub(dome.middle).normalize();
		const disc = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), sea);
		disc.position.copy(port).addScaledVector(away, -0.04);
		disc.lookAt(disc.position.clone().sub(away));
		const ring = new THREE.TorusGeometry(0.215, 0.055, 8, 26);
		const R = ring.attributes.position;
		for (let i = 0; i < R.count; i++) {
			const n = 0.82 + noise(R.getX(i) * 22, R.getY(i) * 22, port.x * 9) * 0.4;
			R.setXY(i, R.getX(i) * n, R.getY(i) * n);
		}
		const collar = new THREE.Mesh(ring, iron);
		collar.position.copy(disc.position).addScaledVector(away, -0.03);
		collar.quaternion.copy(disc.quaternion);
		group.add(disc, collar);
	}
	return group;
}

// The skin of the trapped air seen from below: a mirror that moves, bright where a lamp strikes it, with
// the bubbles that have gathered there.
function skinOfAir(dome: Dome, high: number, time: { value: number }) {
	const group = new THREE.Group();
	const { middle } = dome;
	// How wide the dome is at that height.
	let wide = 1;
	for (let b = 0; b < 1.6; b += 0.02) {
		const r = dome.radius(0, b);
		if (middle.y + Math.cos(b) * r <= high) {
			wide = Math.sin(b) * r * 0.94;
			break;
		}
	}
	const lamp = v(middle.x + 0.25, high, middle.z + 0.2);
	const mirror = new THREE.ShaderMaterial({
		side: THREE.DoubleSide,
		transparent: true,
		uniforms: { time, lamp: { value: lamp } },
		vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
		fragmentShader: `uniform float time; uniform vec3 lamp; varying vec3 vW;
      void main() {
        // Long, slow waves, as on a mirror that is hardly stirred.
        vec2 p = vW.xz;
        float a = sin(p.y * 5.2 + p.x * 1.1 - time * 0.5 + 1.3 * sin(p.x * 1.7 + time * 0.35)) * 0.8
          + sin(p.y * 9.0 - p.x * 2.0 + time * 0.3 + sin(p.x * 2.6)) * 0.2;
        vec3 ray = normalize(vW - cameraPosition);
        float slant = 1.0 - abs(ray.y);
        vec3 c = mix(vec3(0.05, 0.16, 0.18), vec3(0.62, 0.74, 0.76), clamp(slant * 0.95 + a * 0.12, 0.0, 1.0));
        c += vec3(0.16, 0.2, 0.2) * smoothstep(0.55, 0.95, a) - vec3(0.06) * smoothstep(0.45, 0.9, -a);
        vec2 q = vW.xz - lamp.xz + vec2(a, -a) * 0.05;
        float spot = exp(-dot(q, q) * 9.0);
        c += vec3(1.0, 0.96, 0.82) * spot * (0.75 + 0.25 * a);
        gl_FragColor = vec4(c, 0.92);
        #include <colorspace_fragment>
      }`
	});
	const pool = new THREE.Mesh(new THREE.CircleGeometry(wide, 64).rotateX(Math.PI / 2), mirror);
	pool.position.set(middle.x, high, middle.z);
	group.add(pool);
	const random = seeded(9);
	const bubbles = new THREE.InstancedMesh(
		new THREE.SphereGeometry(1, 10, 6),
		new THREE.MeshBasicMaterial({ color: '#e8f4f4', transparent: true, opacity: 0.8 }),
		60
	);
	const dummy = new THREE.Object3D();
	for (let i = 0; i < 60; i++) {
		const r = random() ** 2 * 0.55;
		const a = random() * Math.PI * 2;
		const size = 0.008 + random() ** 3 * 0.035;
		dummy.position.set(lamp.x + Math.cos(a) * r, high - size * 0.4, lamp.z + Math.sin(a) * r);
		dummy.scale.set(size, size * 0.6, size);
		dummy.updateMatrix();
		bubbles.setMatrixAt(i, dummy.matrix);
	}
	group.add(bubbles);
	return group;
}

// Daylight falling through the ports into the dark: soft at its edges, fading downwards, stirring a
// little as the sea above moves.
function beams(ports: V[], middle: V, time: { value: number }) {
	const group = new THREE.Group();
	ports.forEach((port, i) => {
		const away = port.clone().sub(middle).normalize();
		const down = v(-away.x * 0.6, -1, -away.z * 0.6).normalize();
		const light = new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
			side: THREE.DoubleSide,
			uniforms: { time, own: { value: i * 2.1 } },
			vertexShader: `varying vec3 vN; varying vec3 vE; varying float vT; uniform float time, own;
        void main() {
          vT = clamp(-position.y / 2.1, 0.0, 1.0);
          vec3 p = position + vec3(sin(time * 0.6 + own + vT * 3.0), 0.0, cos(time * 0.5 + own)) * 0.06 * vT;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vN = normalize(normalMatrix * normal);
          vE = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
			fragmentShader: `varying vec3 vN; varying vec3 vE; varying float vT; uniform float time, own;
        void main() {
          float soft = pow(abs(dot(normalize(vN), normalize(vE))), 2.5);
          float a = soft * (1.0 - vT) * (1.0 - vT) * (0.85 + 0.15 * sin(time * 1.3 + own));
          gl_FragColor = vec4(0.5, 0.82, 0.9, a * 0.5);
        }`
		});
		const shaft = new THREE.Mesh(
			new THREE.CylinderGeometry(0.17, 0.42, 2.1, 24, 8, true).translate(0, -1.05, 0),
			light
		);
		shaft.position.copy(port).addScaledVector(away, -0.12);
		shaft.quaternion.setFromUnitVectors(v(0, -1, 0), down);
		group.add(shaft);
	});
	return group;
}

// Blocks of reef on the sand round the garage, as the photographs show them.
function blocks(at: [number, number, number], surface: Ground, small: boolean) {
	const group = new THREE.Group();
	const plants = planter(group, small);
	const rock = reefSkin(dark, 4);
	// Round the back and the sides, clear of the ways a reader looks from.
	const spots: [number, number, number][] = [
		[4.6, -2.2, 1.1],
		[5.4, 0.4, 0.8],
		[3.6, -4.8, 1.3],
		[0.4, -5.4, 0.9],
		[-3.2, -5, 0.75],
		[4.2, 3.4, 0.7],
		[-5.2, -1.8, 0.55],
		[-2.6, 4.6, 0.5]
	];
	for (const [dx, dz, size] of spots) {
		const found = nearest(surface, [at[0] + dx, at[1], at[2] + dz]).at;
		const ball = new THREE.SphereGeometry(size, 36, 24);
		ball.scale(1.2, 0.7, 1).translate(found.x, found.y + size * 0.2, found.z);
		group.add(new THREE.Mesh(lumps(ball, size * 0.55, 0.35), rock));
		const faces = facesOf([ball], () => found);
		const above = (n: V) => n.y > 0.15;
		sow(plants, faces, 'knob', Math.round(size * 8), [0.3, 0.9], 0.8, above);
		sow(plants, faces, 'staghorn', Math.round(size * 4), [0.35, 0.8], 0.5, above);
		sow(plants, faces, 'bush', Math.round(size * 5), [0.3, 0.7], 0.8);
	}
	plants.done();
	return group;
}

// The shapes of the site's own parts that pass, drawn where the site has them.
function partsOf(all: SitePart[], wanted: (part: SitePart) => boolean) {
	return all
		.filter(wanted)
		.flatMap((part) =>
			buildCopies(part as unknown as ShapedPart, all as unknown as ShapedPart[]).map(
				({ geometry }) => geometry
			)
		);
}

function middleOfShape(g: THREE.BufferGeometry) {
	g.computeBoundingBox();
	return g.boundingBox!.getCenter(v(0, 0, 0));
}

// The tool shed as photographs show it now: a thick-set gable, its broad walls about half a metre of
// steel and growth, a rounded doorway at each end and the light of the far one seen through it. It stands
// where the site's shed stands and is as long; its thickness is judged by eye.
function shed(parts: SitePart[], small: boolean) {
	const group = new THREE.Group();
	const made = parts.find(
		(p) => p.group === 'shed' && p.shape === 'sweep' && p.finish === 'yellow-dull'
	);
	const params = made?.params as { from: number[]; to: number[] } | undefined;
	if (!params) return group;
	const { from, to } = params;
	const curve = (points: [number, number][]) =>
		new THREE.CatmullRomCurve3(
			points.map(([z, y]) => v(0, y, z)),
			false,
			'centripetal'
		);
	const outline = curve([
		[-2.05, 0],
		[-1.45, 1.1],
		[-0.8, 2.15],
		[0, 2.55],
		[0.8, 2.15],
		[1.45, 1.1],
		[2.05, 0]
	]);
	const doorway = curve([
		[-1.08, 0],
		[-1.02, 0.95],
		[-0.68, 1.55],
		[0, 1.82],
		[0.68, 1.55],
		[1.02, 0.95],
		[1.08, 0]
	]);
	const [long, round] = small ? [34, 40] : [52, 60];
	const middle = v((from[0] + to[0]) / 2, from[1] + 0.8, from[2]);
	// A point of the tunnel: how far along, how far round, and how far from the doorway to the outside.
	const point = (s: number, t: number, out: number) => {
		const inner = doorway.getPoint(t);
		const outer = outline.getPoint(t);
		const y = inner.y + (outer.y - inner.y) * out;
		const z = inner.z + (outer.z - inner.z) * out;
		// Its feet are bedded in the sand.
		const p = v(from[0] + (to[0] - from[0]) * s, from[1] + y - 0.16, from[2] + z);
		const way = v(0, y - 0.6, z).normalize();
		const body = noise(p.x * 2.4, p.y * 2.4, p.z * 2.4);
		const knob = Math.max(0, noise(p.x * 6, p.y * 6 + 4, p.z * 6) - 0.45);
		p.addScaledVector(way, out * (body * 0.3 + knob * 0.34 - 0.1));
		// The two fronts are lumpy, not cut flat.
		if (s === 0 || s === 1) p.x += (s ? 1 : -1) * (body - 0.4 + knob) * 0.34 * Math.sin(out * 3.1);
		return p;
	};
	const material = reefSkin(dark, 3, THREE.DoubleSide);
	const sheet = (rows: number, cols: number, at: (i: number, j: number) => V, shade: number) => {
		const points: number[] = [];
		const colours: number[] = [];
		const uvs: number[] = [];
		const index: number[] = [];
		const c = new THREE.Color();
		for (let j = 0; j <= rows; j++) {
			for (let i = 0; i <= cols; i++) {
				const p = at(i / cols, j / rows);
				points.push(p.x, p.y, p.z);
				const hollow = 0.6 + noise(p.x * 5 + 2, p.y * 5, p.z * 5) * 0.8;
				crustColour(p, 0.5, c)
					.multiplyScalar(shade * hollow)
					.toArray(colours, colours.length);
				uvs.push((i / cols) * 3, j / rows);
			}
		}
		for (let j = 0; j < rows; j++) {
			for (let i = 0; i < cols; i++) {
				const p = j * (cols + 1) + i;
				const q = p + cols + 1;
				index.push(p, p + 1, q, p + 1, q + 1, q);
			}
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
		g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
		g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
		g.setIndex(index);
		g.computeVertexNormals();
		group.add(new THREE.Mesh(g, material));
		return g;
	};
	const outer = sheet(long, round, (t, s) => point(s, t, 1), 1.1);
	sheet(long, round, (t, s) => point(s, t, 0), 0.8);
	const fronts = [0, 1].map((s) => sheet(10, round, (t, k) => point(s, t, k), 1.05));
	const plants = planter(group, small);
	const faces = facesOf([outer], (at) => v(at.x, middle.y, middle.z));
	const top = (n: V) => n.y > 0.25;
	const side = (n: V) => Math.abs(n.y) <= 0.55;
	sow(plants, faces, 'knob', 110, [0.22, 0.6], 1);
	sow(plants, faces, 'staghorn', 22, [0.35, 0.75], 0.5, top);
	sow(plants, faces, 'bush', 28, [0.3, 0.7], 0.8, side);
	sow(plants, faces, 'tubes', 20, [0.4, 0.9], 1, side);
	// Corals on the fronts too, round the doorways.
	const front = facesOf(fronts, () => middle);
	sow(plants, front, 'knob', 70, [0.14, 0.42], 1);
	sow(plants, front, 'bush', 10, [0.2, 0.42], 0.9);
	sow(plants, front, 'tubes', 10, [0.3, 0.5], 1);
	plants.done();
	return group;
}

// The things of one group, sorted into those that stand apart from each other.
function apart(list: THREE.BufferGeometry[], reach: number) {
	const found: { at: V; shapes: THREE.BufferGeometry[] }[] = [];
	for (const g of list) {
		const at = middleOfShape(g);
		const near = found.find((f) => Math.hypot(f.at.x - at.x, f.at.z - at.z) < reach);
		if (near) near.shapes.push(g);
		else found.push({ at, shapes: [g] });
	}
	return found.sort((a, b) => b.shapes.length - a.shapes.length);
}

// Two shark cages are left, covered in soft corals: one on the terrace and one down the wall. Of the fish
// pens the feet of the frames are left, with a few of their coloured panes.
function cages(parts: SitePart[], surface: Ground, small: boolean) {
	const group = new THREE.Group();
	const steel = (name: string) =>
		partsOf(parts, (p) => p.group === name && p.finish === 'steel' && p.shape === 'tube');
	const standing = apart(steel('cages'), 3.5).slice(0, 2);
	const second = standing[1];
	if (second) {
		// Down the wall, beyond the Deep Cabin's ledge.
		const ledge = nearest(surface, [-11.5, -27, -6.5]).at;
		const move = v(ledge.x - second.at.x, ledge.y + 1 - second.at.y, ledge.z - second.at.z);
		for (const g of second.shapes) g.translate(move.x, move.y, move.z);
		second.at.add(move);
	}
	const low = steel('pens').filter((g) => middleOfShape(g).y < -11.75);
	const material = reefSkin(dark, 3);
	const plants = planter(group, small);
	const pens = apart(low, 2.5);
	for (const found of [...standing, ...pens]) {
		const tall = standing.includes(found);
		for (const g of found.shapes) group.add(new THREE.Mesh(encrusted(g), material));
		const faces = facesOf(found.shapes, () => found.at);
		sow(plants, faces, 'knob', tall ? 55 : 10, [0.14, 0.36], 1);
		sow(plants, faces, 'bush', tall ? 45 : 7, [0.25, 0.65], 0.7);
		sow(plants, faces, 'tubes', tall ? 14 : 3, [0.3, 0.6], 0.8);
	}
	plants.done();
	const random = seeded(33);
	const panes = ['#8f3f38', '#35588a', '#c9d2c8'].map((colour) => {
		const made = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.8 });
		underwater(made, dark);
		return made;
	});
	pens.slice(0, 5).forEach(({ at }, i) => {
		const pane = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.025, 0.4), panes[i % 3]);
		const x = at.x + (random() - 0.5) * 0.9;
		const z = at.z + (random() - 0.5) * 0.9;
		pane.position.set(x, nearest(surface, [x, at.y, z]).at.y + 0.07, z);
		pane.rotation.set((random() - 0.5) * 0.4, random() * 3, (random() - 0.5) * 0.4);
		group.add(pane);
	});
	return group;
}

// Rubble and small corals between the ruins, thick in clumps; thin where the house stood, so that its
// line is seen.
function rubble(surface: Ground, house: [number, number, number], small: boolean) {
	const group = new THREE.Group();
	const random = seeded(52);
	const stone = new THREE.IcosahedronGeometry(1, 0);
	const count = small ? 260 : 480;
	const stones = new THREE.InstancedMesh(lumps(stone, 0.7, 0.3), reefSkin(dark, 1), count);
	const plants = planter(group, small);
	const dummy = new THREE.Object3D();
	let n = 0;
	const clumps = Array.from({ length: 60 }, () => [-9 + random() * 25, -19 + random() * 41]);
	for (let tries = 0; n < count && tries < count * 6; tries++) {
		const [cx, cz] = clumps[Math.floor(random() * clumps.length)];
		const x = cx + (random() - 0.5) * 2.8;
		const z = cz + (random() - 0.5) * 2.8;
		if (Math.hypot(x - house[0], z - house[2]) < 6 && random() < 0.94) continue;
		const at = nearest(surface, [x, -12, z]).at;
		if (at.y < -13) continue;
		const size = 0.04 + random() ** 2.5 * 0.3;
		dummy.position.set(x, at.y + size * 0.2, z);
		dummy.rotation.set(random() * 3, random() * 6, random() * 3);
		dummy.scale.set(size, size * 0.6, size * (0.6 + random() * 0.6));
		dummy.updateMatrix();
		stones.setMatrixAt(n, dummy.matrix);
		if (n % 4 === 0) {
			const kind = n % 16 === 0 ? 'bush' : n % 12 === 0 ? 'staghorn' : 'knob';
			const big = 0.2 + random() * 0.4;
			plants.plant(kind, { at: at.clone().setY(at.y - 0.02), to: UP, size: big });
		}
		n++;
	}
	stones.count = n;
	stones.name = 'today-rubble';
	stones.computeBoundingSphere();
	group.add(stones);
	plants.done();
	return group;
}

// Where a building stood: a thin pale line round the ground it covered.
function outline(building: SiteBuilding, surface: Ground) {
	const step = 0.2;
	const cells = new Set<string>();
	if (building.data) {
		const place = new THREE.Matrix4()
			.makeRotationY(building.turn)
			.setPosition(building.position[0], building.position[1], building.position[2]);
		const shell = building.data.parts.filter(
			(p) => p.modelled && p.shape !== 'paint' && !p.mount && p.finish.startsWith('yellow')
		);
		const [a, b, c] = [v(0, 0, 0), v(0, 0, 0), v(0, 0, 0)];
		for (const part of shell) {
			for (const { geometry } of buildCopies(part as ShapedPart, building.data.parts)) {
				geometry.applyMatrix4(place);
				const P = geometry.attributes.position;
				const n = geometry.index ? geometry.index.count : P.count;
				for (let i = 0; i < n; i += 3) {
					[a, b, c].forEach((u, k) =>
						u.fromBufferAttribute(P, geometry.index ? geometry.index.getX(i + k) : i + k)
					);
					// Points enough across the face to fill every cell it covers.
					const fine = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c)) / 0.1));
					for (let u = 0; u <= fine; u++) {
						for (let w = 0; w <= fine - u; w++) {
							const x = a.x + ((b.x - a.x) * u + (c.x - a.x) * w) / fine;
							const z = a.z + ((b.z - a.z) * u + (c.z - a.z) * w) / fine;
							cells.add(`${Math.round(x / step)},${Math.round(z / step)}`);
						}
					}
				}
			}
		}
	}
	const edge = [...cells]
		.map((key) => key.split(',').map(Number))
		.filter(([i, k]) =>
			[
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1]
			].some(([di, dk]) => !cells.has(`${i + di},${k + dk}`))
		);
	const mesh = new THREE.InstancedMesh(
		new THREE.PlaneGeometry(step * 0.75, step * 0.75).rotateX(-Math.PI / 2),
		new THREE.MeshBasicMaterial({ color: '#efead0', transparent: true, opacity: 0.45 }),
		edge.length
	);
	const dummy = new THREE.Object3D();
	edge.forEach(([i, k], n) => {
		const at = nearest(surface, [i * step, building.position[1], k * step]).at;
		dummy.position.set(i * step, at.y + 0.08, k * step);
		dummy.updateMatrix();
		mesh.setMatrixAt(n, dummy.matrix);
	});
	mesh.name = `stood-${building.model}`;
	mesh.computeBoundingSphere();
	return mesh;
}

/** The remains as they are now, to stand on the same reef as the village of 1963. */
export function remains(data: SiteData, surface: Ground, small: boolean, time = { value: 0 }) {
	const group = new THREE.Group();
	// Daylight from the sea above; no lamp of 1963 burns.
	const sun = new THREE.DirectionalLight('#e8f6ff', 2.4);
	sun.position.set(-8, 20, 9);
	group.add(sun, new THREE.HemisphereLight('#c8ecf4', '#48685c', 1.5));
	for (const building of data.buildings) {
		if (building.model === 'saucer-hangar') {
			group.add(garage(building, small, time), blocks(building.position, surface, small));
		} else group.add(outline(building, surface));
	}
	const house = data.buildings.find((b) => b.model === 'starfish-house');
	group.add(shed(data.parts, small), cages(data.parts, surface, small));
	group.add(rubble(surface, house?.position ?? [0, 0, 0], small));
	return group;
}

// The fish of the garage today; which they are is our choice.
const FISH: SiteData['life'] = [
	{ kind: 'sardine', at: [0.4, -10.75, -9.8], spread: [1.9, 0.8, 1.9], count: 170, size: 0.075 },
	{ kind: 'soldierfish', at: [1.9, -10.7, -8.9], spread: [1, 0.4, 1], count: 7, size: 0.2 },
	{
		kind: 'grouper',
		at: [-0.4, -11.2, -8.8],
		spread: [0, 0, 0],
		count: 1,
		size: 0.62,
		heading: 3.6
	},
	{ kind: 'goldie', at: [-0.8, -7.6, -8.2], spread: [2, 0.8, 1.6], count: 40, size: 0.09 },
	{ kind: 'goldie', at: [-3, -9.4, -10.4], spread: [1, 1.4, 2], count: 26, size: 0.09 }
];

/** The same site today, as far as its own file holds it: day, no lamps, today's fish and divers. */
export function today(data: SiteData): SiteData {
	return {
		...data,
		water: {
			...data.water,
			colours: [
				[0, '#8fd0dc', 1.6],
				[6, '#4f9fba', 1.3],
				[12, '#2f7d9f', 1.05],
				[27, '#14496e', 0.5],
				[60, '#04132e', 0.1],
				[110, '#010812', 0.02]
			],
			fog: 0.026,
			air: []
		},
		lights: dark,
		glow: {},
		ships: [],
		bubbles: [],
		figures: [
			{ group: 'today', pose: 'swim', suit: 'black', at: [-4.4, -10.6, -12.4], turn: 2.3 },
			{ group: 'today', pose: 'swim', suit: 'black', at: [-0.3, -11.1, -11.4], turn: 0.4 }
		],
		buildings: [],
		parts: [],
		life: [...data.life.filter(({ kind }) => ['fusilier', 'butterflyfish'].includes(kind)), ...FISH]
	};
}
