// The film's one clock. Every second of it is set from the data: where the eye is, what is hidden, where each
// thing is and what its parts do. A reader can take hold at any moment, and go on.
import type * as THREE from 'three';
import type { Point } from '#lib/model/types.ts';
import type { FilmData, Prop, Sound } from '#lib/site/film.ts';
import type { SiteData } from '#lib/site/types.ts';
import type { People } from '../people.ts';
import {
	createBeam,
	createBloom,
	createBreath,
	createDrops,
	createGleam,
	createShaft,
	createSkin
} from './fx.ts';
import type { Parted } from '../parted.ts';
import type { Kit } from './kit.ts';
import { createSaucer } from './saucer.ts';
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
	maker: People;
	// A craft drawn with its moving parts apart; and the one that stands in the site, which makes way for it.
	craft?(sets: Record<string, string[]>, leave: string[]): Parted;
	standing?: THREE.Group;
	// The lamp of a craft on its way, which the water's colour knows of.
	lamp?: { at: { value: THREE.Vector4 }; to: { value: THREE.Vector3 } };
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
	// Metres down of the craft the film follows.
	depth?: number;
}

export interface FilmSound {
	set(on: Sound[], t: number, air: number, playing: boolean): void;
}

export interface Director {
	readonly running: boolean;
	readonly clock: number;
	readonly wide: boolean;
	// Degrees from side to side, where the shot asks for its own.
	readonly across: number | undefined;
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
	const people = film.things.filter((thing) => thing.kind === 'person');
	const crafts = film.things.flatMap((thing) => {
		if (thing.kind !== 'craft' || !stage.craft) return [];
		const made = stage.craft(thing.sets ?? {}, thing.leave ?? []);
		return [{ thing, ...createSaucer(kit, thing, made, add) }];
	});
	const followed = crafts.find(({ thing }) => thing.id === film.gauge);
	// What the site draws at rest that this film draws in motion, such as the winch's slack cable.
	const taken = stage.built.filter((mesh) =>
		film.without?.includes(`${mesh.userData.group}|${mesh.userData.finish}`)
	);
	for (const mesh of taken) mesh.visible = false;
	// The cable from the winch to her lifting eyes, where a film has one.
	const cable = film.tracks?.cable
		? add(
				new kit.Mesh(
					new kit.CylinderGeometry(0.018, 0.018, 1, 6).translate(0, -0.5, 0),
					new kit.MeshStandardMaterial({ color: '#1b2024', roughness: 0.8 })
				)
			)
		: null;
	const cast = people.map((thing, i) => {
		const figure = stage.maker.make(
			{
				suit: thing.suit ?? 'plain',
				gear: thing.gear,
				beanie: thing.beanie,
				wear: thing.wear,
				who: thing.who ?? i
			},
			{ wetten: stage.wetten },
			thing.torch
		);
		add(figure.group);
		const beam = thing.torch ? createBeam(kit) : null;
		if (beam) figure.hand.add(beam);
		return { thing, figure, beam };
	});
	const breath = createBreath(
		kit,
		people.filter((thing) => thing.bubbles),
		air,
		film.props?.filter((one) => one.kind === 'stream')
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
	type Placed = { prop: Prop; object: THREE.Object3D; lit: { value: number } | null };
	const props = (film.props ?? []).flatMap((prop): Placed[] => {
		if (prop.kind === 'stream') return [];
		if (prop.kind === 'bloom') {
			const { mesh, lit } = createBloom(kit, prop.at, prop.radius);
			return [{ prop, object: add(mesh), lit }];
		}
		const made =
			prop.kind === 'gleam'
				? createGleam(kit, prop.at, prop.radius, stage.water.time)
				: createShaft(kit, prop.at, prop.radius);
		return [{ prop, object: add(made), lit: null }];
	});
	// The warm light of the room on one who goes down through the hatch. It is there all through, dark
	// but for its seconds, so that no surface has to be made again in the middle of the film.
	const rim = add(new kit.PointLight('#ffc27a', 0, 3.2, 1.4));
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
			depth: followed && Math.round(followed.depth(t)),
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
			const wet = !thing.dry && !inAir(air, mouthOf(state));
			figure.group.position.set(...state.at);
			figure.group.rotation.y = -state.heading;
			figure.set(state, t, wet);
			// In air a torch's beam does not show.
			if (beam) beam.visible = wet;
		}
		breath.set(t);
		for (const craft of crafts) {
			craft.set(t);
			if (stage.lamp) craft.light(t, stage.lamp);
		}
		if (cable && followed) {
			const length = track(film.tracks?.cable, t, 0);
			cable.visible = length > 0;
			// From the winch's drum down to her lifting eyes.
			const top: Point = [0.95, -6.5, -10];
			const eyes = stateAt(followed.thing, t).at;
			cable.position.set(...top);
			cable.scale.y = Math.max(0.01, top[1] - (eyes[1] + 1.68));
		}
		const level = track(film.lamps?.level, t, 1);
		for (const lamp of lamps) {
			lamp.light.intensity = lamp.bright * level;
			lamp.glow.material.opacity = lamp.shine * level;
		}
		for (const { prop, object, lit } of props) {
			object.visible = t >= prop.from && t <= prop.to;
			// The colour comes as the torch of the first who carries one draws near.
			const carrier =
				lit && cast.find(({ thing }) => thing.torch && t >= thing.from && t <= thing.to);
			if (lit && carrier) {
				const state = stateAt(carrier.thing, t);
				const dx = prop.at[0] - state.at[0];
				const dz = prop.at[2] - state.at[2];
				const ahead = dx * Math.cos(state.heading) + dz * Math.sin(state.heading);
				const near = Math.max(0, Math.min(1, (3.4 - Math.hypot(dx, dz)) / 1.2));
				lit.value = ahead > 0 ? near : 0;
			}
		}
		const shaft = props.find(({ prop }) => prop.kind === 'shaft' && t >= prop.from && t <= prop.to);
		rim.intensity = shaft ? 5 : 0;
		if (shaft) rim.position.set(shaft.prop.at[0], shaft.prop.at[1] - 0.25, shaft.prop.at[2] + 0.2);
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
		get across() {
			return shotAt(film, t).shot.across;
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
			// The wide glow that finds a lit place from afar is thinned close by, where it would veil it.
			for (const { glow } of stage.lamps) {
				if (glow.scale.x < 3) continue;
				const far = camera.position.distanceTo(glow.position);
				const share = Math.max(0, Math.min(1, (far - 8) / 17));
				glow.material.opacity = 0.1 + 0.65 * share * share * (3 - 2 * share);
			}
			breath.scale.value = stage.height() * 0.9;
			for (const craft of crafts) {
				craft.scale.value = stage.height() * 0.9;
				craft.near(eye);
			}
			// Called last before the picture is drawn, so that the site's own craft stays away.
			if (crafts.length && stage.standing) stage.standing.visible = false;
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
			for (const craft of crafts) craft.dispose();
			if (stage.lamp) stage.lamp.at.value.w = 0;
			for (const mesh of taken) mesh.visible = true;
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
			for (const { glow } of stage.lamps) if (glow.scale.x >= 3) glow.material.opacity = 0.75;
		}
	};
}
