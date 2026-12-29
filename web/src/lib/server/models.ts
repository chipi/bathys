// The craft models of the content, and what their pages, panel tabs and data files take from them.
import { modelAddress } from '#lib/address.ts';
import { citer } from '#lib/model/cite.ts';
import { sizeWords } from '#lib/model/sizes.ts';
import type { Confidence, ModelFile, PartView, SceneData, Source } from '#lib/model/types.ts';
import { model as words } from '#lib/strings/model.ts';
import { files } from './files';
import { picture } from './media';
import { release } from './release';

/** A release has no page, tab, data file or credit for a model with no recorded review. */
export function publishedModels(): ModelFile[] {
	const all = [...((files().written.get('model')?.values() ?? []) as Iterable<ModelFile>)];
	return all.filter((found) => !release || found.reviewed);
}

export const modelOf = (assetId: string): ModelFile | undefined =>
	publishedModels().find((found) => found.id === assetId);

/** The model's picture, where its file is there. */
export function stillOf(model: ModelFile) {
	const found = picture(model.still);
	if (!found?.src) return undefined;
	return {
		src: found.src,
		alt: found.caption ?? found.title,
		credit: `${found.author_or_credit} · ${found.licence}`
	};
}

export function panelModel(assetId: string) {
	const found = modelOf(assetId);
	if (!found) return undefined;
	const still = stillOf(found);
	return {
		href: modelAddress(found.id),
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
	'count'
] as const;

export function sceneData(model: ModelFile): SceneData {
	const { overall_box, floor_y, contact_shadow, colours, presets, shells, halves } = model;
	const { paint_schemes, decals } = model;
	const finishes = Object.fromEntries(
		Object.entries(model.finishes).map(([name, finish]) => {
			const drawn = { ...finish };
			delete drawn.citations;
			return [name, drawn];
		})
	);
	const parts = model.parts.map(
		(part) =>
			Object.fromEntries(
				PARTS_OF_A_SCENE.filter((key) => part[key] !== undefined).map((key) => [key, part[key]])
			) as unknown as SceneData['parts'][number]
	);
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
		parts
	};
}

export interface ModelView {
	id: string;
	name: string;
	fullName: string;
	configuration: string;
	title: string;
	line: string;
	invented: string;
	note: string;
	aboutTitle: string;
	about: string[];
	still?: { src: string; alt: string; credit: string };
	stillId: string;
	reviewed: string | null;
	presets: { id: string; label: string }[];
	// Each confidence word in use, with the number of drawn parts it holds for.
	legend: { confidence: Confidence; parts: number }[];
	systems: { name: string; parts: PartView[] }[];
	finishes: { evidence: string; names: string[] }[];
	sources: Source[];
	// For a reader with no model drawn.
	principal: { id: string; name: string; does: string }[];
}

const CONFIDENCE: Confidence[] = ['measured', 'maker', 'drawn', 'seen', 'unknown'];
const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

function partViews(model: ModelFile): { system: string; view: PartView }[] {
	const cite = citer(model.sources);
	const names = new Map<string, string>([
		...model.groups.map((group) => [group.id, group.name] as const),
		...model.parts.map((part) => [part.id, part.name] as const)
	]);
	return model.parts.map((part) => {
		const finish = model.finishes[part.finish];
		const view: PartView = {
			id: part.id,
			name: part.name,
			count: part.count,
			modelled: part.modelled,
			confidence: part.confidence,
			size: sizeWords(part),
			does: part.does,
			reading: part.does_basis === 'reading',
			mount: !!part.mount,
			material: part.material,
			...(part.modelled &&
				part.shape !== 'paint' && {
					finish: words.card.finishValue(finish.label, finish.evidence_words)
				}),
			partOf: names.get(part.parent),
			madeWith: model.parts.filter((other) => other.parent === part.id).length,
			reason: part.modelled ? undefined : part.reason,
			doesSources: part.does_citations?.length ? cite.grouped(part.does_citations) : undefined,
			sizeSources: part.citations.length ? cite.grouped(part.citations) : undefined,
			listSources: part.citations.length
				? cite.list([...part.citations, ...(part.does_citations ?? [])])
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
		invented: view.invented,
		note: model.disclosure.note,
		aboutTitle: model.disclosure.about_title,
		about: model.disclosure.about.map((text) =>
			text.replace(/\{(\w+)\}/g, (_, key: string) => String(counts[key]))
		),
		still: stillOf(model),
		stillId: model.still,
		reviewed: model.reviewed ? day.format(new Date(model.reviewed.on)) : null,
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
