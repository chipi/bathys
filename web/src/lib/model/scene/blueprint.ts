// The engineering drawing: views without perspective, visible lines, faint hidden lines, and a
// section on the centre plane. It is drawn only when something changes.
import * as THREE from 'three';
import { layout, marks, type Mark, type Rect, type Shown } from '../sheet.ts';
import type { Point, SceneData, ScenePart, ViewKey } from '../types.ts';
import { shaped } from './craft.ts';
import { sharpEdges } from './edges.ts';
import { buildCopies, halfOf } from './geometry.ts';
import { sectionFaces } from './section.ts';

export interface BlueprintOptions {
	/** Builds the craft a part at a time, so that the page answers while a slow phone works. */
	sliced?: boolean;
	onFail(): void;
	onSelect(id: string | null): void;
	/** The drawing is on the screen, with what is to be written over it. */
	onDraw(marks: Mark, width: number, height: number, metre: number): void;
}

export interface Blueprint {
	show(view: Shown): void;
	cut(on: boolean): void;
	select(id: string | null): void;
	destroy(): void;
}

const PAPER = new THREE.Color('#06121b');
const INK = new THREE.Color('#cfeef8');
// Far enough out that nothing is cut.
const FAR = 100;
// How long the craft is built for before the page is given its turn, in milliseconds.
const SLICE = 60;

// One pass holds both of what an edge is told by: the part's number and the normal's two sides.
const MARK_VERTEX = `attribute vec2 tag; varying vec2 vTag; varying vec3 vNormal;
	#include <clipping_planes_pars_vertex>
	void main() {
		vTag = tag;
		vNormal = normalMatrix * normal;
		vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
		gl_Position = projectionMatrix * mvPosition;
		#include <clipping_planes_vertex>
	}`;

const MARK_FRAGMENT = `varying vec2 vTag; varying vec3 vNormal;
	#include <clipping_planes_pars_fragment>
	void main() {
		#include <clipping_planes_fragment>
		vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
		gl_FragColor = vec4(vTag, n.xy * 0.5 + 0.5);
	}`;

// The same pass says what is in front: its depth goes on to the screen, set back as far as a surface
// has to be for its own edges not to count as hidden behind it.
const EDGES = `uniform sampler2D marked, depths; uniform vec2 texel; uniform vec3 paper, ink;
	varying vec2 vUv;
	vec3 normalOf(vec4 m) {
		if (m.r + m.g < 0.001) return vec3(0.0);
		vec2 xy = m.ba * 2.0 - 1.0;
		return vec3(m.ba, sqrt(max(0.0, 1.0 - dot(xy, xy))) * 0.5 + 0.5);
	}
	// The slope of the surface itself: of the two sides, the one that does not fall off its outline.
	float slope(float d, vec2 o) {
		return min(abs(texture2D(depths, vUv + o).r - d), abs(d - texture2D(depths, vUv - o).r));
	}
	void main() {
		vec4 m = texture2D(marked, vUv);
		vec3 n = normalOf(m);
		float e = 0.0;
		for (int i = 0; i < 4; i++) {
			vec2 o = i == 0 ? vec2(texel.x, 0.0) : i == 1 ? vec2(0.0, texel.y)
				: i == 2 ? vec2(-texel.x, 0.0) : vec2(0.0, -texel.y);
			float w = i < 2 ? 1.0 : 0.3;
			vec4 by = texture2D(marked, vUv + o);
			if (distance(m.rg, by.rg) > 0.003) e = max(e, w);
			if (distance(n, normalOf(by)) > 0.22) e = max(e, w * 0.85);
		}
		float body = step(0.001, m.r + m.g);
		gl_FragColor = vec4(mix(paper + body * 0.022, ink, e), 1.0);
		float d = texture2D(depths, vUv).r;
		float back = max(slope(d, vec2(texel.x, 0.0)), slope(d, vec2(0.0, texel.y)));
		gl_FragDepth = min(1.0, d + 2.0 * back + 2.0 / 16777216.0);
	}`;

const HATCH = `void main() {
	float s = step(0.55, fract((gl_FragCoord.x + gl_FragCoord.y) / 5.0));
	gl_FragColor = vec4(mix(vec3(0.16, 0.36, 0.45), vec3(0.95, 0.98, 1.0), s), 1.0);
}`;

export function createBlueprint(
	container: HTMLElement,
	data: SceneData,
	options: BlueprintOptions
): Blueprint {
	const plan = data.blueprint!;
	const renderer = new THREE.WebGLRenderer({ antialias: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.localClippingEnabled = true;
	renderer.autoClear = false;
	const planes = Object.fromEntries(
		Object.entries(plan.cut).map(([name, { normal }]) => [
			name,
			new THREE.Plane(new THREE.Vector3().fromArray(normal), FAR)
		])
	);
	const unhidden = new Set(plan.unhidden);
	const inner = new Set(plan.inner);
	const markScene = new THREE.Scene();
	const hiddenScene = new THREE.Scene();
	const shownScene = new THREE.Scene();
	const picked: THREE.Mesh[] = [];
	const hiddenLines: { line: THREE.LineSegments; inner: boolean }[] = [];
	const chosenLines = new Map<string, THREE.LineSegments[]>();
	const halved = new Set(data.halves?.parts ?? []);

	/** The sharp edges of a part, without the join of its two halves, which is no feature of it. */
	function edgesOf(geometry: THREE.BufferGeometry, part: ScenePart) {
		let found = sharpEdges(geometry, 16);
		if (halved.has(part.id)) {
			const kept: number[] = [];
			for (let i = 0; i < found.length; i += 6) {
				if (Math.abs(found[i + 2]) < 1e-3 && Math.abs(found[i + 5]) < 1e-3) continue;
				for (let k = i; k < i + 6; k++) kept.push(found[k]);
			}
			found = kept;
		}
		return new THREE.BufferGeometry().setAttribute(
			'position',
			new THREE.Float32BufferAttribute(found, 3)
		);
	}

	// Every part that one plane cuts is one mesh in each pass, so that a ship costs no more calls than a
	// float. A part keeps a mesh of its own for the press that finds it.
	const solids = new Map<string, { at: number[]; normal: number[]; tag: number[] }>();
	const edged = new Map<string, number[]>();
	const pickable = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
	const add = (to: number[], from: ArrayLike<number>) => {
		for (let i = 0; i < from.length; i++) to.push(from[i]);
	};

	function take(part: ScenePart, n: number) {
		// The seams between planks are a surface's finish, and no line of a drawing.
		if (!shaped(part) || part.params.ribbons) return;
		const clip = part.cut ? [planes[part.cut]] : [];
		let copies = buildCopies(part, data.parts).map(({ geometry }) => geometry);
		if (halved.has(part.id)) copies = copies.flatMap((g) => [halfOf(g, 1), halfOf(g, -1)]);
		for (const geometry of copies) {
			const edges = edgesOf(geometry, part);
			const chosen = new THREE.LineSegments(
				edges,
				new THREE.LineBasicMaterial({ color: '#ffb648', clippingPlanes: clip, depthTest: false })
			);
			chosen.visible = false;
			shownScene.add(chosen);
			chosenLines.set(part.id, [...(chosenLines.get(part.id) ?? []), chosen]);
			// A fitting whose mount is not documented is drawn dashed, and only dashed.
			if (part.mount) {
				const dashed = new THREE.LineSegments(
					edges,
					new THREE.LineDashedMaterial({
						color: INK,
						dashSize: 0.07,
						gapSize: 0.05,
						depthTest: false
					})
				);
				dashed.computeLineDistances();
				shownScene.add(dashed);
				continue;
			}
			const mesh = new THREE.Mesh(geometry, pickable);
			mesh.userData.part = part;
			picked.push(mesh);
			const key = part.cut ?? '';
			const solid = solids.get(key) ?? { at: [], normal: [], tag: [] };
			solids.set(key, solid);
			const flat = geometry.index ? geometry.toNonIndexed() : geometry;
			add(solid.at, flat.attributes.position.array);
			add(solid.normal, flat.attributes.normal.array);
			const own = [((n + 1) % 64) / 64 + 0.01, (Math.floor((n + 1) / 64) % 4) / 4 + 0.1];
			for (let i = 0; i < flat.attributes.position.count; i++) add(solid.tag, own);
			if (flat !== geometry) flat.dispose();
			// Corrugated partitions would grey out the end view.
			if (unhidden.has(part.id)) continue;
			const group = `${key} ${inner.has(part.id) ? 'inner' : ''}`;
			const lines = edged.get(group) ?? [];
			edged.set(group, lines);
			add(lines, edges.attributes.position.array);
		}
	}
	function join() {
		const attribute = (values: number[], size: number) =>
			new THREE.Float32BufferAttribute(values, size);
		for (const [key, { at, normal, tag }] of solids) {
			const both = { side: THREE.DoubleSide, clippingPlanes: key ? [planes[key]] : [] };
			const geometry = new THREE.BufferGeometry()
				.setAttribute('position', attribute(at, 3))
				.setAttribute('normal', attribute(normal, 3))
				.setAttribute('tag', attribute(tag, 2));
			const mark = new THREE.ShaderMaterial({
				vertexShader: MARK_VERTEX,
				fragmentShader: MARK_FRAGMENT,
				clipping: true,
				...both
			});
			markScene.add(new THREE.Mesh(geometry, mark));
		}
		for (const [group, at] of edged) {
			const [key, inside] = group.split(' ');
			const line = new THREE.LineSegments(
				new THREE.BufferGeometry().setAttribute('position', attribute(at, 3)),
				new THREE.LineBasicMaterial({
					color: '#7fc3da',
					transparent: true,
					opacity: 0.17,
					depthFunc: THREE.GreaterDepth,
					depthWrite: false,
					clippingPlanes: key ? [planes[key]] : []
				})
			);
			hiddenScene.add(line);
			hiddenLines.push({ line, inner: inside === 'inner' });
		}
	}
	const hatch = new THREE.ShaderMaterial({
		side: THREE.DoubleSide,
		vertexShader:
			'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
		fragmentShader: HATCH
	});
	const faces = new THREE.Scene();
	faces.add(sectionFaces(plan.sections, data.parts, hatch));

	const marked = new THREE.WebGLRenderTarget(1, 1, {
		minFilter: THREE.NearestFilter,
		magFilter: THREE.NearestFilter,
		depthTexture: new THREE.DepthTexture(1, 1)
	});
	const edge = new THREE.ShaderMaterial({
		depthFunc: THREE.AlwaysDepth,
		uniforms: {
			marked: { value: marked.texture },
			depths: { value: marked.depthTexture },
			texel: { value: new THREE.Vector2() },
			paper: { value: PAPER.clone().convertLinearToSRGB() },
			ink: { value: INK.clone().convertLinearToSRGB() }
		},
		vertexShader:
			'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
		fragmentShader: EDGES
	});
	const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), edge);
	const screen = new THREE.Scene();
	screen.add(quad);
	const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

	let shown: Shown = 'sheet';
	let cutting = false;
	let selected: string | null = null;
	let rects: Partial<Record<ViewKey, Rect>> = {};
	let frame = 0;
	// What the marks on hand were made for, and how many of its views they hold.
	let made = '';
	let done = 0;
	// A single view is looked into: closer, and moved over.
	const zoom = { k: 1, x: 0, y: 0 };
	const canvas = renderer.domElement;
	canvas.setAttribute('aria-hidden', 'true');
	container.append(canvas);

	function aim(key: ViewKey, rect: Rect) {
		const view = plan.views[key];
		const dir = new THREE.Vector3().fromArray(view.dir);
		const up = new THREE.Vector3().fromArray(view.up);
		const right = new THREE.Vector3().crossVectors(up, dir);
		const centre = right
			.clone()
			.multiplyScalar((view.u[0] + view.u[1]) / 2)
			.addScaledVector(up, (view.v[0] + view.v[1]) / 2);
		const w = (view.u[1] - view.u[0]) / 2;
		const h = (view.v[1] - view.v[0]) / 2;
		const unit = (2 * w) / rect.w;
		const z = shown === 'sheet' ? { k: 1, x: 0, y: 0 } : zoom;
		const camera = new THREE.OrthographicCamera(
			-w / z.k - z.x * unit,
			w / z.k - z.x * unit,
			h / z.k + z.y * unit,
			-h / z.k + z.y * unit,
			1,
			200
		);
		camera.up.copy(up);
		camera.position.copy(centre).addScaledVector(dir, 80);
		camera.lookAt(centre);
		camera.updateMatrixWorld();
		return camera;
	}

	// Only the side is cut, on the centre plane; the others stay whole.
	function section(key: ViewKey) {
		const on = cutting && key === 'side';
		for (const [name, plane] of Object.entries(planes)) {
			plane.constant = on ? plan.cut[name].at : FAR;
		}
	}

	// The craft is drawn whole for each view, so no frame draws it for more than one. Views not yet
	// marked wait for the next frame, and the picture on the screen stands until all of them are. A mark
	// that is chosen or let go draws none of the craft again.
	let taken = 0;
	let built = false;
	let waiting: ReturnType<typeof setTimeout> | undefined;
	function build() {
		const until = options.sliced ? performance.now() + SLICE : Infinity;
		while (taken < data.parts.length && performance.now() < until) {
			take(data.parts[taken], taken);
			taken += 1;
		}
		if (taken < data.parts.length) {
			waiting = setTimeout(build);
			return;
		}
		join();
		built = true;
		invalidate();
	}

	function draw() {
		frame = 0;
		if (!built) return;
		const width = container.clientWidth;
		const height = container.clientHeight;
		if (!width || !height) return;
		const ratio = renderer.getPixelRatio();
		const size = new THREE.Vector2(width, height).multiplyScalar(ratio).floor();
		const placed = layout(plan.views, shown, width, height);
		rects = placed.rects;
		const views = Object.entries(rects) as [ViewKey, Rect][];
		const wanted = [width, height, shown, cutting, zoom.k, zoom.x, zoom.y].join(' ');
		if (wanted !== made) {
			made = wanted;
			done = 0;
		}
		if (done < views.length) {
			const [key, rect] = views[done];
			renderer.setClearColor(0x000000, 1);
			if (!done) {
				if (marked.width !== size.x || marked.height !== size.y) marked.setSize(size.x, size.y);
				marked.viewport.set(0, 0, size.x, size.y);
				marked.scissorTest = false;
				renderer.setRenderTarget(marked);
				renderer.clear();
			}
			const box = [rect.x, height - rect.y - rect.h, rect.w, rect.h].map((v) =>
				Math.round(v * ratio)
			) as [number, number, number, number];
			marked.viewport.set(...box);
			marked.scissor.set(...box);
			marked.scissorTest = true;
			renderer.setRenderTarget(marked);
			section(key);
			renderer.render(markScene, aim(key, rect));
			done += 1;
			if (done < views.length) return invalidate();
		}
		renderer.setSize(width, height, false);
		edge.uniforms.texel.value.set(1 / size.x, 1 / size.y);
		renderer.setRenderTarget(null);
		renderer.setViewport(0, 0, width, height);
		renderer.setScissorTest(false);
		renderer.clear();
		renderer.render(screen, flat);
		for (const one of hiddenLines) one.line.visible = cutting || !one.inner;
		for (const [id, lines] of chosenLines) {
			for (const line of lines) line.visible = id === selected;
		}
		for (const [key, rect] of views) {
			renderer.setViewport(rect.x, height - rect.y - rect.h, rect.w, rect.h);
			renderer.setScissor(rect.x, height - rect.y - rect.h, rect.w, rect.h);
			renderer.setScissorTest(true);
			const camera = aim(key, rect);
			section(key);
			renderer.render(hiddenScene, camera);
			renderer.render(shownScene, camera);
			if (cutting && key === 'side') renderer.render(faces, camera);
		}
		renderer.setScissorTest(false);
		const at = (key: ViewKey, point: Point): [number, number] => {
			const rect = rects[key]!;
			const v = new THREE.Vector3().fromArray(point).project(aim(key, rect));
			return [rect.x + ((v.x + 1) / 2) * rect.w, rect.y + ((1 - v.y) / 2) * rect.h];
		};
		const metre = placed.scale * (shown === 'sheet' ? 1 : zoom.k);
		options.onDraw(marks(plan, shown, cutting, metre, rects, at), width, height, metre);
		container.dataset.shown = `${shown}${cutting ? ' cut' : ''}`;
	}

	function invalidate() {
		if (!frame) frame = requestAnimationFrame(draw);
	}

	// The part under a point, on whichever view holds it.
	function pick(x: number, y: number): string | null {
		for (const [key, rect] of Object.entries(rects) as [ViewKey, Rect][]) {
			if (x < rect.x || x > rect.x + rect.w || y < rect.y || y > rect.y + rect.h) continue;
			const ray = new THREE.Raycaster();
			const point = new THREE.Vector2(
				((x - rect.x) / rect.w) * 2 - 1,
				-((y - rect.y) / rect.h) * 2 + 1
			);
			ray.setFromCamera(point, aim(key, rect));
			section(key);
			const hit = ray.intersectObjects(picked, false).find((found) => {
				const { cut } = found.object.userData.part as ScenePart;
				return !cut || planes[cut].distanceToPoint(found.point) >= 0;
			});
			return (hit?.object.userData.part as ScenePart | undefined)?.id ?? null;
		}
		return null;
	}

	let pressed: { x: number; y: number; fromX: number; fromY: number } | null = null;
	// The wheel looks closer into a single view once it has been pressed.
	let held = false;
	const down = (event: PointerEvent) => {
		held = true;
		pressed = { x: event.clientX, y: event.clientY, fromX: zoom.x, fromY: zoom.y };
	};
	const move = (event: PointerEvent) => {
		if (!pressed || shown === 'sheet' || zoom.k <= 1) return;
		zoom.x = pressed.fromX + event.clientX - pressed.x;
		zoom.y = pressed.fromY + event.clientY - pressed.y;
		invalidate();
	};
	const up = (event: PointerEvent) => {
		const from = pressed;
		pressed = null;
		if (!from || Math.hypot(event.clientX - from.x, event.clientY - from.y) > 5) return;
		const box = canvas.getBoundingClientRect();
		options.onSelect(pick(event.clientX - box.left, event.clientY - box.top));
	};
	const away = () => (held = false);
	const wheel = (event: WheelEvent) => {
		if (!held || shown === 'sheet') return;
		event.preventDefault();
		zoom.k = THREE.MathUtils.clamp(zoom.k * Math.exp(-event.deltaY * 0.0015), 1, 8);
		if (zoom.k === 1) zoom.x = zoom.y = 0;
		invalidate();
	};
	const lost = (event: Event) => {
		event.preventDefault();
		options.onFail();
	};
	canvas.addEventListener('pointerdown', down);
	canvas.addEventListener('pointerleave', away);
	window.addEventListener('pointermove', move);
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('wheel', wheel, { passive: false });
	canvas.addEventListener('webglcontextlost', lost);
	const sized = new ResizeObserver(invalidate);
	sized.observe(container);
	build();

	return {
		show(view) {
			shown = view;
			Object.assign(zoom, { k: 1, x: 0, y: 0 });
			invalidate();
		},
		cut(on) {
			cutting = on;
			invalidate();
		},
		select(id) {
			selected = id;
			invalidate();
		},
		destroy() {
			cancelAnimationFrame(frame);
			clearTimeout(waiting);
			sized.disconnect();
			window.removeEventListener('pointermove', move);
			for (const scene of [markScene, hiddenScene, shownScene, faces]) {
				scene.traverse((o) => {
					if (!(o instanceof THREE.Mesh || o instanceof THREE.LineSegments)) return;
					o.geometry.dispose();
					(o.material as THREE.Material).dispose();
				});
			}
			quad.geometry.dispose();
			edge.dispose();
			marked.depthTexture?.dispose();
			marked.dispose();
			for (const mesh of picked) mesh.geometry.dispose();
			pickable.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
			canvas.remove();
		}
	};
}
