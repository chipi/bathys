// The engineering drawing: views without perspective, visible lines, faint hidden lines, and a
// section on the centre plane. It is drawn only when something changes.
import * as THREE from 'three';
import { layout, marks, type Mark, type Rect, type Shown } from '../sheet.ts';
import type { Point, SceneData, ScenePart, ViewKey } from '../types.ts';
import { shaped } from './craft.ts';
import { buildCopies, halfOf } from './geometry.ts';
import { sectionFaces } from './section.ts';

export interface BlueprintOptions {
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

const EDGES = `uniform sampler2D ids, normals; uniform vec2 texel; uniform vec3 paper, ink;
	varying vec2 vUv;
	void main() {
		vec3 id = texture2D(ids, vUv).rgb, n = texture2D(normals, vUv).rgb;
		float e = 0.0;
		for (int i = 0; i < 4; i++) {
			vec2 o = i == 0 ? vec2(texel.x, 0.0) : i == 1 ? vec2(0.0, texel.y)
				: i == 2 ? vec2(-texel.x, 0.0) : vec2(0.0, -texel.y);
			float w = i < 2 ? 1.0 : 0.3;
			if (distance(id, texture2D(ids, vUv + o).rgb) > 0.003) e = max(e, w);
			if (distance(n, texture2D(normals, vUv + o).rgb) > 0.22) e = max(e, w * 0.85);
		}
		float body = step(0.001, id.r + id.g + id.b);
		gl_FragColor = vec4(mix(paper + body * 0.022, ink, e), 1.0);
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
	const idScene = new THREE.Scene();
	const normalScene = new THREE.Scene();
	const depthScene = new THREE.Scene();
	const hiddenScene = new THREE.Scene();
	const shownScene = new THREE.Scene();
	const picked: THREE.Mesh[] = [];
	const hiddenLines: { line: THREE.LineSegments; inner: boolean }[] = [];
	const chosenLines = new Map<string, THREE.LineSegments[]>();
	const halved = new Set(data.halves?.parts ?? []);

	/** The sharp edges of a part, without the join of its two halves, which is no feature of it. */
	function edgesOf(geometry: THREE.BufferGeometry, part: ScenePart) {
		const edges = new THREE.EdgesGeometry(geometry, 16);
		if (!halved.has(part.id)) return edges;
		const p = edges.attributes.position;
		const kept: number[] = [];
		for (let i = 0; i < p.count; i += 2) {
			if (Math.abs(p.getZ(i)) < 1e-3 && Math.abs(p.getZ(i + 1)) < 1e-3) continue;
			kept.push(p.getX(i), p.getY(i), p.getZ(i), p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1));
		}
		edges.dispose();
		return new THREE.BufferGeometry().setAttribute(
			'position',
			new THREE.Float32BufferAttribute(kept, 3)
		);
	}

	data.parts.forEach((part, n) => {
		if (!shaped(part)) return;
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
			const own = new THREE.Color().setRGB(
				((n + 1) % 64) / 64 + 0.01,
				(Math.floor((n + 1) / 64) % 4) / 4 + 0.1,
				0.5
			);
			const both = { side: THREE.DoubleSide, clippingPlanes: clip };
			const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: own, ...both }));
			mesh.userData.part = part;
			idScene.add(mesh);
			picked.push(mesh);
			normalScene.add(new THREE.Mesh(geometry, new THREE.MeshNormalMaterial(both)));
			const solid = new THREE.MeshBasicMaterial({
				colorWrite: false,
				polygonOffset: true,
				polygonOffsetFactor: 2,
				polygonOffsetUnits: 2,
				...both
			});
			depthScene.add(new THREE.Mesh(geometry, solid));
			// Corrugated partitions would grey out the end view.
			if (unhidden.has(part.id)) continue;
			const line = new THREE.LineSegments(
				edges,
				new THREE.LineBasicMaterial({
					color: '#7fc3da',
					transparent: true,
					opacity: 0.17,
					depthFunc: THREE.GreaterDepth,
					depthWrite: false,
					clippingPlanes: clip
				})
			);
			hiddenScene.add(line);
			hiddenLines.push({ line, inner: inner.has(part.id) });
		}
	});
	const hatch = new THREE.ShaderMaterial({
		side: THREE.DoubleSide,
		vertexShader:
			'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
		fragmentShader: HATCH
	});
	const faces = new THREE.Scene();
	faces.add(sectionFaces(plan.sections, data.parts, hatch));

	const target = () =>
		new THREE.WebGLRenderTarget(1, 1, {
			minFilter: THREE.NearestFilter,
			magFilter: THREE.NearestFilter
		});
	const idTarget = target();
	const normalTarget = target();
	const edge = new THREE.ShaderMaterial({
		depthTest: false,
		depthWrite: false,
		uniforms: {
			ids: { value: idTarget.texture },
			normals: { value: normalTarget.texture },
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

	function draw() {
		frame = 0;
		const width = container.clientWidth;
		const height = container.clientHeight;
		if (!width || !height) return;
		renderer.setSize(width, height, false);
		const size = renderer.getDrawingBufferSize(new THREE.Vector2());
		const ratio = renderer.getPixelRatio();
		const placed = layout(plan.views, shown, width, height);
		rects = placed.rects;
		const views = Object.entries(rects) as [ViewKey, Rect][];
		renderer.setClearColor(0x000000, 1);
		for (const [to, scene] of [
			[idTarget, idScene],
			[normalTarget, normalScene]
		] as const) {
			if (to.width !== size.x || to.height !== size.y) to.setSize(size.x, size.y);
			to.scissorTest = false;
			renderer.setRenderTarget(to);
			renderer.clear();
			for (const [key, rect] of views) {
				const box = [rect.x, height - rect.y - rect.h, rect.w, rect.h].map((v) =>
					Math.round(v * ratio)
				) as [number, number, number, number];
				to.viewport.set(...box);
				to.scissor.set(...box);
				to.scissorTest = true;
				renderer.setRenderTarget(to);
				section(key);
				renderer.render(scene, aim(key, rect));
			}
			to.viewport.set(0, 0, size.x, size.y);
			to.scissorTest = false;
		}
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
			renderer.clearDepth();
			renderer.render(depthScene, camera);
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

	const invalidate = () => {
		if (!frame) frame = requestAnimationFrame(draw);
	};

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
	invalidate();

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
			sized.disconnect();
			window.removeEventListener('pointermove', move);
			for (const scene of [idScene, normalScene, depthScene, hiddenScene, shownScene, faces]) {
				scene.traverse((o) => {
					if (!(o instanceof THREE.Mesh || o instanceof THREE.LineSegments)) return;
					o.geometry.dispose();
					(o.material as THREE.Material).dispose();
				});
			}
			quad.geometry.dispose();
			edge.dispose();
			idTarget.dispose();
			normalTarget.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
			canvas.remove();
		}
	};
}
