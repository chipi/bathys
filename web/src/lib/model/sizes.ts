// A part's size in words. A measured part prints the figures its sources carry; anything judged by
// eye says "about" and by what.
import { model } from '#lib/strings/model.ts';
import type { Part, Point, Station } from './types.ts';

const words = model.size;
type Metres = (value: number) => string;

const exact: Metres = (value) => words.metres(String(+value.toFixed(2)));
// A size judged by eye: one decimal at most, and centimetres under ten.
const rough: Metres = (value) =>
	value < 0.095
		? words.centimetres(Math.max(1, Math.round(value * 100)))
		: words.metres(String(+value.toFixed(1)));

const run = (path: Point[]) =>
	path.slice(1).reduce((sum, q, i) => sum + Math.hypot(...q.map((v, k) => v - path[i][k])), 0);
const spanOf = (values: number[]) => Math.max(...values) - Math.min(...values);

/** The figures of one part's shape, or '' where its shape gives none. */
function figures({ shape, params }: Part, m: Metres): string {
	const p = params!;
	switch (shape) {
		case 'cylinder':
			return words.acrossLong(m(p.diameter!), m(p.length!));
		case 'cone':
			return words.tapered(m(p.diameter!), m(p.diameter_end ?? p.diameter!), m(p.length!));
		case 'box':
			return words.box(p.size!.map(m));
		case 'torus':
			return words.ring(m(p.diameter!), m(p.tube!));
		case 'loft': {
			const stations = p.stations as Station[];
			return words.longWide(
				m(spanOf(stations.map((s) => s.x))),
				m(2 * Math.max(...stations.map((s) => s.half)))
			);
		}
		case 'sphere_slice':
			return words.shell(m(p.outer_diameter!), m(p.inner_diameter!));
		case 'sphere_band':
		case 'sphere_strap':
			return words.band(m(p.width!), m(p.thickness!));
		case 'plate': {
			const [xs, ys] = [0, 1].map((k) => p.outline_x_y!.map((q) => q[k]));
			return words.plate(m(spanOf(xs)), m(spanOf(ys)), m(p.thickness!));
		}
		case 'tower':
			return words.tower(m(p.length!), m(p.width!), m(p.height!));
		case 'propeller':
			return words.screw(m(p.diameter!), p.blades!);
		case 'tube': {
			const paths = (p.segments as Point[][] | undefined) ?? [p.path!];
			return words.tube(m(p.diameter!), m(paths.reduce((sum, path) => sum + run(path), 0)));
		}
		case 'line':
			return words.line(m(run(p.path!)));
		case 'lathe': {
			const [r, h] = [0, 1].map((k) => p.profile!.map((q) => q[k]));
			return words.acrossTall(m(2 * Math.max(...r)), m(spanOf(h)));
		}
		case 'grating':
			return words.grating(m(p.length!), m(p.width!));
		case 'compound':
			return p.overall ? words.box(p.overall.map(m)) : '';
		case 'dome':
			return words.dome(m(p.diameter!), m(p.depth!));
		case 'sphere_joint':
			return words.across(m(p.diameter!));
		default:
			return '';
	}
}

export function sizeWords(part: Part): string {
	if (!part.modelled) return part.size_text ?? words.notModelled;
	if (part.shape === 'paint') return words.paint;
	if (part.size_text) return part.size_text;
	if (part.confidence === 'unknown') return words.unknown;
	const judged =
		part.confidence === 'drawn' || part.confidence === 'seen' || part.confidence === 'eye'
			? words.judged[part.confidence]
			: undefined;
	const m = judged ? rough : exact;
	const { shape, params, count } = part;
	let said: string;
	if (shape === 'bulkhead') said = words.walls((params!.stations as number[]).length);
	else if (shape === 'limb') {
		const { rings, diameter, path } = params!;
		const given = [rings!, m(diameter!), m(run(path!))] as const;
		said = count > 1 ? words.limbEach(count, ...given) : words.limb(...given);
	} else {
		const found = figures(part, m);
		if (!found) return words.unknown;
		if (count > 1) said = judged ? words.eachAbout(count, found) : words.each(count, found);
		else said = found;
	}
	// "each about" already says it, so the sentence does not say it twice.
	if (!judged) return said;
	return count > 1 && shape !== 'bulkhead' && shape !== 'limb'
		? `${said} (${judged})`
		: words.about(said, judged);
}
