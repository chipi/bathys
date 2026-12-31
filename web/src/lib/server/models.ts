// The craft models of the content, and what their pages, panel tabs and data files take from them.
import { ownDay, type Day } from '#lib/model/day.ts';
import { figureView } from './interactive';
import {
	modelAddress,
	modelApartAddress,
	modelBlueprintAddress,
	modelDataAddress,
	modelDiveAddress,
	modelHowAddress,
	modelSizeAddress,
	modelTourAddress
} from '#lib/address.ts';
import { model as words } from '#lib/strings/model.ts';
import { citer } from '#lib/model/cite.ts';
import { sizeWords } from '#lib/model/sizes.ts';
import type {
	Apart,
	BlueprintScene,
	Confidence,
	ModelFile,
	PartView,
	SceneData,
	Source
} from '#lib/model/types.ts';
import { files } from './files';
import { picture } from './media';
import { release } from './release';
import { tourFor, visitOf } from './sites';

/** A release has no page, tab, data file or credit for a model with no recorded review. */
export function publishedModels(): ModelFile[] {
	const all = [...((files().written.get('model')?.values() ?? []) as Iterable<ModelFile>)];
	return all.filter((found) => !release || found.reviewed);
}

export const modelOf = (assetId: string): ModelFile | undefined =>
	publishedModels().find((found) => found.id === assetId);

/** The model's picture, or the one `id` names, where its file is there. */
export function stillOf(model: ModelFile, id: string = model.still) {
	const found = picture(id);
	if (!found?.src) return undefined;
	return {
		src: found.src,
		alt: found.alt ?? found.caption ?? found.title,
		credit: `${found.author_or_credit} · ${found.licence}`
	};
}

export function panelModel(assetId: string) {
	const found = modelOf(assetId);
	if (!found) return undefined;
	const still = stillOf(found);
	return {
		href: modelAddress(found.id),
		...(divingModels().some(({ model }) => model.id === found.id) && {
			dive: modelDiveAddress(found.id)
		}),
		...(still && { still }),
		line: found.line,
		note: found.disclosure.note
	};
}

const PARTS_OF_A_SCENE = [
	'id',
	'finish',
	'name',
	'confidence',
	'modelled',
	'shape',
	'params',
	'position',
	'axis',
	'at',
	'mirror',
	'colour',
	'mount',
	'hidden_inside',
	'features',
	'paint_targets',
	'finish_zones',
	'lamp',
	'count',
	'explode',
	'cut',
	'aside'
] as const;

function apartOf({ apart, parts }: ModelFile): Apart | undefined {
	if (!apart) return undefined;
	const { rows, inner, ...rest } = apart;
	// The seams between planks are a surface's finish, and no piece to lay out by itself.
	const drawn = parts.filter(
		(part) => part.modelled && part.shape !== 'paint' && !part.params?.ribbons
	);
	const of = (system: string) => drawn.filter((part) => part.system === system).map(({ id }) => id);
	return {
		...rest,
		rows: rows.map((name) => ({ name, ids: of(name) })),
		unguided: inner.flatMap(of)
	};
}

// The drawing takes where each step looks and what it shows; its words stay on the page.
function howOf({ how, explain }: ModelFile) {
	if (explain) {
		const steps = explain.steps.map(
			({ view, ghost, highlight, show, hide, shift, water, ring }) => ({
				view,
				show: show ?? [],
				ghost,
				highlight,
				hide,
				shift,
				ring,
				water
			})
		);
		return { steps };
	}
	if (!how) return undefined;
	const steps = how.steps.map(({ view, show, depth_ft, highlight }) => ({
		view,
		show,
		depth_ft,
		highlight
	}));
	return { steps, diagram: how.diagram, full_depth_ft: how.full_depth_ft };
}

export const howModels = () => publishedModels().filter((found) => found.how || found.explain);

/** The words of How it works, whichever way the craft is shown. */
export function toldSteps({ how, explain }: ModelFile) {
	if (how) {
		return {
			title: how.title,
			line: how.line,
			note: how.note,
			full: how.full_depth_ft,
			steps: how.steps.map((step) => ({
				...step,
				// A step that draws the liquids says that the drawing is a diagram.
				note: step.note ?? (step.show.includes('gas') ? how.liquid_note : undefined),
				figure: undefined
			}))
		};
	}
	const { title, line, note } = explain!;
	return {
		title,
		line,
		note,
		full: undefined,
		steps: explain!.steps.map((step) => ({
			...step,
			times: undefined,
			source_line: undefined,
			label: undefined
		}))
	};
}

/** The sources behind the drawing's figures, one number for each set of them, in the order met. */
export function footnotes(model: ModelFile) {
	const cite = citer(model.sources);
	const all = [...(model.blueprint?.dimensions ?? []), ...(model.blueprint?.notes ?? [])];
	const found: { key: string; sources: ReturnType<typeof cite.grouped> }[] = [];
	const refs = all.map(({ citations }) => {
		const key = cite.list(citations);
		const at = found.findIndex((one) => one.key === key);
		if (at >= 0) return at + 1;
		found.push({ key, sources: cite.grouped(citations) });
		return found.length;
	});
	return { refs, feet: found.map(({ sources }) => sources) };
}

function blueprintOf(model: ModelFile): BlueprintScene | undefined {
	const plan = model.blueprint;
	if (!plan) return undefined;
	const { refs } = footnotes(model);
	const { phone_view, views, cut, sections, unhidden } = plan;
	const dimensions = plan.dimensions.map(({ view, a, b, from, to, text, drop_when_small }, i) => ({
		view,
		a,
		b,
		from,
		to,
		text,
		drop_when_small,
		ref: refs[i]
	}));
	const notes = plan.notes.map(({ view, from, to, text, cut_only }, i) => ({
		view,
		from,
		to,
		text,
		cut_only,
		ref: refs[dimensions.length + i]
	}));
	const inner = model.parts.filter((part) => plan.inner.includes(part.system)).map(({ id }) => id);
	return { phone_view, views, cut, sections, unhidden, inner, dimensions, notes };
}

export const blueprintModels = () => publishedModels().filter((found) => found.blueprint);

/** The models that say how they come apart. */
export const apartModels = () => publishedModels().filter((found) => found.apart);

/** The models with a drawing of how big they are. */
export const sizeModels = () => publishedModels().filter((found) => found.size);

export type ViewName = 'craft' | 'apart' | 'blueprint' | 'how' | 'dive' | 'tour' | 'size' | 'sea';

// The first view is named for what it shows: a craft, a ship or a building.
const labelOf = (found: ModelFile, name: ViewName, whole: string) =>
	name !== 'craft' ? words.views[name] : found.of === 'building' ? words.views.building : whole;

/** The line of views under a model's title: none where the craft is all there is. */
export function viewLinks(found: ModelFile, open: ViewName) {
	const views: [ViewName, string | false][] = [
		['craft', modelAddress(found.id)],
		['apart', !!found.apart && modelApartAddress(found.id)],
		['blueprint', !!found.blueprint && modelBlueprintAddress(found.id)],
		['how', !!(found.how || found.explain) && modelHowAddress(found.id)],
		[
			'dive',
			divingModels().some(({ model }) => model.id === found.id) && modelDiveAddress(found.id)
		],
		['tour', !!tourFor(found.id) && modelTourAddress(found.id)],
		['size', !!found.size && modelSizeAddress(found.id)],
		['sea', (found.of === 'building' && visitOf('asset', found.id)) || false]
	];
	const whole = found.lineup?.kind === 'ship' ? words.views.ship : words.views.craft;
	const links = views.flatMap(([name, href]) =>
		href ? [{ label: labelOf(found, name, whole), href, open: name === open }] : []
	);
	return links.length > 1 ? links : [];
}

// A held model that is not published is left out, as its data is not served.
function holdsOf({ holds }: ModelFile): SceneData['holds'] {
	if (!holds || !modelOf(holds.model)) return undefined;
	const { model, ...rest } = holds;
	return { ...rest, href: modelDataAddress(model) };
}

export function sceneData(model: ModelFile): SceneData {
	const { overall_box, floor_y, contact_shadow, colours, presets, shells, halves } = model;
	const { paint_schemes, decals } = model;
	// Neither review record ships: each names a research file.
	const scene =
		model.scene &&
		(Object.fromEntries(
			Object.entries(model.scene).filter(([key]) => key !== 'reviewed' && key !== 'stops')
		) as SceneData['scene']);
	const finishes = Object.fromEntries(
		Object.entries(model.finishes).map(([name, finish]) => {
			const drawn = { ...finish };
			delete drawn.citations;
			return [name, drawn];
		})
	);
	const drawnPart = (part: ModelFile['parts'][number]) =>
		Object.fromEntries(
			PARTS_OF_A_SCENE.filter((key) => part[key] !== undefined).map((key) => [key, part[key]])
		) as unknown as SceneData['parts'][number];
	const parts = model.parts.map(drawnPart);
	// The pieces a step alone shows stand apart from the craft's own parts.
	const step_parts = model.step_parts?.map((part) => drawnPart({ ...part, aside: true }));
	return {
		overall_box,
		floor_y,
		contact_shadow,
		colours,
		presets,
		shells,
		halves,
		finishes,
		paint_schemes,
		decals,
		parts,
		step_parts,
		water: model.water,
		apart: apartOf(model),
		how: howOf(model),
		blueprint: blueprintOf(model),
		scene,
		holds: holdsOf(model)
	};
}

export type DiveDay = Day & {
	craft: { src: string | null };
	own: boolean;
	// What each stop shows on a drawn bottom, by the stop's id.
	seen: Record<string, string>;
};

// The scene's own stops, or those of the figure it names; beside the depth, the craft as drawn.
function dayOf(model: ModelFile): DiveDay | undefined {
	const { stops, figure, opens, bottom, rift } = model.scene!;
	const floor = bottom ?? rift;
	const seen = Object.fromEntries(
		Object.entries(floor?.stops ?? {}).map(([id, stop]) => [id, stop.seen.text])
	);
	if (stops) {
		// A stop's sources are those of its words and of what it shows.
		const told = stops.map((stop) => {
			const own = floor?.stops[stop.id]?.seen.citations ?? [];
			const more = own.filter(({ key }) => !stop.citations.some((one) => one.key === key));
			return { ...stop, citations: [...stop.citations, ...more] };
		});
		const drawn = model.side ? stillOf(model, model.side) : undefined;
		return {
			...ownDay(told, model.sources, opens),
			craft: { src: drawn?.src ?? null },
			own: true,
			seen
		};
	}
	const section = figureView(figure!)?.section;
	return section && { ...section, own: false, seen };
}

/** The models whose water is described and whose day can be told. */
export function divingModels(): { model: ModelFile; dive: DiveDay }[] {
	return publishedModels().flatMap((model) => {
		const shown = model.scene && (!release || model.scene.reviewed);
		const dive = shown ? dayOf(model) : undefined;
		return dive ? [{ model, dive }] : [];
	});
}

/** The page of the dive a mission's day is shown by, where there is one. */
export function diveOfMission(mission: string): string | undefined {
	const found = divingModels().find(({ model }) => model.scene!.missions.includes(mission));
	return found && modelDiveAddress(found.model.id);
}

export interface ModelView {
	id: string;
	name: string;
	fullName: string;
	configuration: string;
	title: string;
	line: string;
	note: string;
	aboutTitle: string;
	about: string[];
	// The working matter the model page leaves to the sources page.
	counts: string;
	still?: { src: string; alt: string; credit: string };
	stillId: string;
	presets: { id: string; label: string }[];
	// Each confidence word in use, with the number of drawn parts it holds for.
	legend: { confidence: Confidence; parts: number }[];
	systems: { name: string; parts: PartView[] }[];
	finishes: { evidence: string; names: string[] }[];
	sources: Source[];
	// For a reader with no model drawn.
	principal: { id: string; name: string; does: string }[];
}

const CONFIDENCE: Confidence[] = ['measured', 'maker', 'drawn', 'seen', 'eye', 'unknown'];

function partViews(model: ModelFile): { system: string; view: PartView }[] {
	const cite = citer(model.sources);
	const names = new Map<string, string>([
		...model.groups.map((group) => [group.id, group.name] as const),
		...model.parts.map((part) => [part.id, part.name] as const)
	]);
	return model.parts.map((part) => {
		const view: PartView = {
			id: part.id,
			name: part.name,
			count: part.count,
			modelled: part.modelled,
			confidence: part.confidence,
			...(part.confidence === 'drawn' && model.drawn_words && { how: model.drawn_words }),
			size: sizeWords(part),
			does: part.does,
			reading: part.does_basis === 'reading',
			building: model.of === 'building' || undefined,
			mount: !!part.mount,
			material: part.material,
			partOf: names.get(part.parent),
			reason: part.modelled ? undefined : part.reason,
			doesSources: part.does_citations?.length ? cite.grouped(part.does_citations) : undefined,
			materialSources: part.material_citations?.length
				? cite.grouped(part.material_citations)
				: undefined,
			sizeSources: part.citations.length ? cite.grouped(part.citations) : undefined,
			listSources: part.citations.length
				? cite.list([
						...part.citations,
						...(part.does_citations ?? []),
						...(part.material_citations ?? [])
					])
				: undefined,
			accuracy: part.uncertainty.text,
			note: part.note,
			invented: part.invented?.join(', ')
		};
		return { system: part.system, view };
	});
}

export function modelView(model: ModelFile): ModelView {
	const view = model.views[0];
	const drawn = model.parts.filter((part) => part.modelled);
	const counts: Record<string, number> = { modelled: drawn.length };
	for (const confidence of CONFIDENCE) {
		counts[confidence] = drawn.filter((part) => part.confidence === confidence).length;
	}
	const parts = partViews(model);
	const evidence = new Map<string, string[]>();
	for (const finish of Object.values(model.finishes)) {
		const held = evidence.get(finish.evidence_words) ?? [];
		held.push(finish.label);
		evidence.set(finish.evidence_words, held);
	}
	return {
		id: model.id,
		name: model.name,
		fullName: model.full_name,
		configuration: model.configuration,
		title: view.title,
		line: view.line,
		note: model.disclosure.note,
		aboutTitle: model.disclosure.about_title,
		about: model.disclosure.about,
		counts: model.disclosure.counts.replace(/\{(\w+)\}/g, (_, key: string) => String(counts[key])),
		still: stillOf(model),
		stillId: model.still,
		presets: model.presets.map(({ id, label }) => ({ id, label })),
		legend: CONFIDENCE.filter((confidence) => counts[confidence]).map((confidence) => ({
			confidence,
			parts: counts[confidence]
		})),
		systems: [...new Set(parts.map((part) => part.system))].map((name) => ({
			name,
			parts: parts.filter((part) => part.system === name).map((part) => part.view)
		})),
		finishes: [...evidence].map(([said, names]) => ({ evidence: said, names })),
		sources: model.sources,
		principal: model.principal.map((id) => {
			const { name, does } = model.parts.find((part) => part.id === id)!;
			return { id, name, does };
		})
	};
}
