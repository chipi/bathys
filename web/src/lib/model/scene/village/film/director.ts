// The film's one clock. Every second of it is set from the data: where the eye is, what is hidden, where each
// thing is and what its parts do. A reader can take hold at any moment, and go on.
import type * as THREE from 'three';
import type { Point } from '#lib/model/types.ts';
import type { FilmData, Sound } from '#lib/site/film.ts';
import type { SiteData } from '#lib/site/types.ts';
import { createFigure } from './figure.ts';
import { createBeam, createBreath, createDrops, createSkin } from './fx.ts';
import type { Kit } from './kit.ts';
import {
	cameraAt,
	inAir,
	length,
	mouthOf,
	shotAt,
	startOf,
	stateAt,
	surfacingsOf,
	track
} from './timeline.ts';

/** What the viewer lends the film of the scene it has built. */
export interface Stage {
	kit: Kit;
	data: SiteData;
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	target: THREE.Vector3;
	built: THREE.Mesh[];
	people: Map<string, THREE.Group>;
	lamps: { light: THREE.PointLight; glow: THREE.Sprite }[];
	water: { fog: THREE.FogExp2; time: { value: number } };
	// What lives here and the standing bubbles, once they are built.
	animals?: THREE.Group;
	bubbles?: THREE.Points;
	wetten: (material: THREE.MeshStandardMaterial) => void;
	hide(layers: string[]): void;
	// Height of the drawn picture, in pixels.
	height(): number;
}

export interface FilmState {
	t: number;
	shot: number;
	playing: boolean;
	// The reader has turned the view by hand.
	held: boolean;
	ended: boolean;
}

export interface FilmSound {
	set(on: Sound[], t: number, air: number, playing: boolean): void;
}

export interface Director {
	readonly running: boolean;
	readonly clock: number;
	readonly wide: boolean;
	// The reader has the view in hand.
	readonly held: boolean;
	frame(dt: number): void;
	after(): void;
	take(): void;
	away(): void;
	play(): void;
	pause(): void;
	seek(t: number): void;
	sound(made: FilmSound | null): void;
	dispose(): void;
}

// The water's own motion starts here, so that second 0 of a film is not second 0 of every wave.
const SINCE = 100;
// How long the way back to the film's own eye takes, once a reader goes on.
const BACK = 2;

export function createDirector(
	stage: Stage,
	film: FilmData,
	tell: (state: FilmState) => void
): Director {
	const { kit, data, scene, camera, target } = stage;
	const all = length(film);
	const air = data.water.air;
	let t = 0;
	let playing = true;
	let held = false;
	let shot = -1;
	let back: { k: number; eye: THREE.Vector3; look: THREE.Vector3 } | null = null;
	let sound: FilmSound | null = null;
	let told = '';

	const added: THREE.Object3D[] = [];
	const add = <O extends THREE.Object3D>(one: O) => {
		scene.add(one);
		added.push(one);
		return one;
	};
	const cast = film.things.map((thing) => {
		const figure = createFigure(kit, thing, stage.wetten);
		add(figure.group);
		const beam = thing.torch ? createBeam(kit) : null;
		if (beam) figure.hand.add(beam);
		return { thing, figure, beam };
	});
	const breath = createBreath(
		kit,
		film.things.filter((thing) => thing.bubbles),
		air
	);
	add(breath.points);
	// The people who stand in the still village step out: the film has its own.
	const stood = [...stage.people]
		.filter(([name]) => name !== 'cabin-inside')
		.map(([, group]) => group);
	for (const group of stood) group.visible = false;
	// So do the bubbles of the divers who are no longer there.
	const standing = stage.bubbles?.geometry.attributes.position as THREE.BufferAttribute | undefined;
	const before = standing?.array.slice();
	if (standing) {
		const swimmers = data.figures.filter((one) => one.pose === 'swim');
		for (let i = 0; i < standing.count; i++) {
			const [x, y, z] = [standing.getX(i), standing.getY(i), standing.getZ(i)];
			// Nor the streams that would pass up through a room: no film shows a bubble in a house's air.
			const under = air.some(([ax, az, r]) => Math.hypot(x - ax, z - az) < r);
			if (
				under ||
				swimmers.some((one) => Math.hypot(one.at[0] - x, one.at[1] - y, one.at[2] - z) < 1)
			) {
				standing.setX(i, 1e5);
			}
		}
		standing.needsUpdate = true;
	}
	// The water in each opening.
	const openings = stage.built.filter((mesh) => mesh.userData.finish === 'water');
	const surfaces: Point[] = [];
	for (const mesh of openings) {
		mesh.geometry.computeBoundingBox();
		const box = mesh.geometry.boundingBox!;
		const at: Point = [(box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2];
		surfaces.push(at);
		add(createSkin(kit, at, (box.max.x - box.min.x) / 2, stage.water.time));
		mesh.visible = false;
	}
	const drops = createDrops(kit);
	add(drops.mesh);
	const lamps = (film.lamps?.which ?? []).flatMap((i) => {
		const lamp = stage.lamps[i];
		return lamp
			? [{ ...lamp, bright: lamp.light.intensity, shine: lamp.glow.material.opacity }]
			: [];
	});
	const trigger = stage.animals?.children.find((one, i) => {
		const life = data.life[i];
		return (
			life?.kind === 'trigger' &&
			surfaces.some(([x, , z]) => Math.hypot(life.at[0] - x, life.at[2] - z) < 0.8)
		);
	});

	// The seconds at which the eye comes up through the water's floor of a house or a hangar, into its air.
	const surfacings = surfacingsOf(film, air);

	const narrow = () => camera.aspect < 1;
	const report = () => {
		const state: FilmState = {
			t,
			shot: shotAt(film, t).index,
			playing,
			held,
			ended: t >= all
		};
		// The page is told a few times a second, not at every frame.
		const key = `${Math.floor(t * 4)}|${state.shot}|${playing}|${held}|${state.ended}`;
		if (key !== told) tell(state);
		told = key;
	};

	function things() {
		for (const { thing, figure, beam } of cast) {
			const shown = t >= thing.from && t <= thing.to;
			figure.group.visible = shown;
			if (!shown) continue;
			const state = stateAt(thing, t);
			const wet = !inAir(air, mouthOf(state));
			figure.set(state, t, wet);
			// In air a torch's beam does not show.
			if (beam) beam.visible = wet;
		}
		breath.set(t);
		const level = track(film.lamps?.level, t, 1);
		for (const lamp of lamps) {
			lamp.light.intensity = lamp.bright * level;
			lamp.glow.material.opacity = lamp.shine * level;
		}
		if (trigger) trigger.position.y = track(film.tracks?.trigger, t, 0);
		const since = surfacings
			.filter((s) => s <= t && s >= startOf(film, shotAt(film, t).index))
			.pop();
		drops.age.value = since === undefined || held ? 9 : t - since;
		drops.mesh.visible = drops.age.value < 2.6;
	}

	function place() {
		const { eye, look } = cameraAt(film, t, narrow());
		camera.position.set(...eye);
		target.set(...look);
		if (back) {
			const k = back.k * back.k * (3 - 2 * back.k);
			camera.position.lerpVectors(back.eye, camera.position.clone(), k);
			target.lerpVectors(back.look, target.clone(), k);
		}
	}

	function enter() {
		const now = shotAt(film, t);
		if (now.index === shot) return;
		shot = now.index;
		stage.hide(now.shot.hide ?? []);
		for (const mesh of openings) mesh.visible = false;
	}

	return {
		get running() {
			return playing || !!back;
		},
		get clock() {
			return SINCE + t;
		},
		get held() {
			return held;
		},
		get wide() {
			return !!shotAt(film, t).shot.wide;
		},
		frame(dt) {
			if (back) {
				back.k = Math.min(1, back.k + dt / BACK);
				if (back.k === 1) {
					back = null;
					playing = true;
				}
			} else if (playing) {
				t = Math.min(all, t + dt);
				if (t >= all) playing = false;
			}
			enter();
			if (!held) place();
			things();
			report();
		},
		// Called once the water has taken its colour from where the eye is, before the picture is drawn.
		after() {
			const eye = camera.position.toArray() as Point;
			const dry = inAir(air, eye);
			const { fog } = stage.water;
			fog.density = dry ? 0.004 : data.water.fog;
			if (dry) fog.color.set('#1d180f');
			breath.scale.value = stage.height() * 0.9;
			sound?.set(shotAt(film, t).shot.sound ?? [], t, dry ? 1 : 0, playing);
		},
		take() {
			if (held) return;
			held = true;
			playing = false;
			back = null;
			report();
		},
		away() {
			sound?.set([], t, 0, false);
		},
		play() {
			if (t >= all) t = 0;
			if (held) {
				held = false;
				back = { k: 0, eye: camera.position.clone(), look: target.clone() };
			} else playing = true;
			report();
		},
		pause() {
			playing = false;
			back = null;
			sound?.set([], t, 0, false);
			report();
		},
		seek(to) {
			t = Math.max(0, Math.min(all, to));
			held = false;
			back = null;
			report();
		},
		sound(made) {
			sound?.set([], t, 0, false);
			sound = made;
		},
		dispose() {
			sound?.set([], t, 0, false);
			for (const one of added) {
				scene.remove(one);
				one.traverse((o) => {
					const drawn = o as THREE.Mesh;
					drawn.geometry?.dispose();
					(drawn.material as THREE.Material | undefined)?.dispose();
				});
			}
			for (const { figure } of cast) figure.dispose();
			breath.dispose();
			for (const group of stood) group.visible = true;
			if (standing && before) {
				standing.array.set(before);
				standing.needsUpdate = true;
			}
			for (const mesh of openings) mesh.visible = true;
			for (const lamp of lamps) {
				lamp.light.intensity = lamp.bright;
				lamp.glow.material.opacity = lamp.shine;
			}
			if (trigger) trigger.position.y = 0;
			stage.water.fog.density = data.water.fog;
		}
	};
}
