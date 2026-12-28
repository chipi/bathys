import { join } from 'node:path';
import { schemaDir } from '#roots';
import { content, type Entry, type EntryKind, type Relation } from './content';
import { files, readJson } from './files';
import { resolveRef } from './refs';

export interface Link {
	relation: string;
	phrase: string;
	kind: string;
	id: string;
	name: string;
	// Null for a record that is known by its id alone and has no file yet.
	href: string | null;
	note?: string;
	on?: string;
}

export interface Card {
	kind: string;
	id: string;
	name: string;
	subkind: string;
	type?: string;
	status?: string;
	years?: string;
	curio?: string;
	figures: { label: string; value: string }[];
	operator?: string;
	pic: string | null;
}

interface Rule {
	name: string;
	phrase: string;
	inverse: string;
}

export function listEntries(kind: EntryKind): Entry[] {
	return [...(content().kinds.get(kind)?.values() ?? [])];
}

export function getEntry(kind: string, id: string): Entry | undefined {
	return content().kinds.get(kind)?.get(id);
}

function rule(name: string): Rule {
	const vocabulary = readJson<Rule[]>(join(schemaDir(), 'relations.json'));
	const found = vocabulary.find((r) => r.name === name);
	if (!found) throw new Error(`relation '${name}' is not in the vocabulary`);
	return found;
}

function link(phrase: string, relation: Relation, kind: string, id: string): Link {
	const known = content().kinds.has(kind) || files().written.has(kind);
	// A kind with no folder has no files yet: its target is text, not a link.
	const to = known ? resolveRef({ kind, id }) : { label: id, href: null };
	return {
		relation: relation.relation,
		phrase,
		kind,
		id,
		name: to.label,
		href: to.href,
		...(relation.note && { note: relation.note }),
		...(relation.on && { on: relation.on })
	};
}

export function linksOf(kind: string, id: string): { out: Link[]; in: Link[] } {
	const out = (getEntry(kind, id)?.relations ?? []).map((r) =>
		link(rule(r.relation).phrase, r, r.to_kind, r.to_id)
	);
	const inward: Link[] = [];
	const { catalogue, written } = files();
	for (const [from, documents] of [...catalogue, ...written]) {
		for (const document of documents.values()) {
			const other = document as { id: string; relations?: Relation[] };
			for (const r of other.relations ?? []) {
				if (r.to_kind === kind && r.to_id === id) {
					inward.push(link(rule(r.relation).inverse, r, from, other.id));
				}
			}
		}
	}
	return { out, in: inward };
}

export function personOperators(entry: Entry): string | undefined {
	return entry.person_operators?.map((operator) => operator.person).join(', ');
}

function operatorOf(entry: Entry): string | undefined {
	const people = personOperators(entry);
	if (people) return people;
	const relation = entry.relations.find((r) => ['operated_by', 'run_by'].includes(r.relation));
	if (!relation) return undefined;
	return getEntry(relation.to_kind, relation.to_id)?.name ?? relation.to_id;
}

export function cardsOf(kind: EntryKind): Card[] {
	return listEntries(kind).map((entry) => {
		const operator = operatorOf(entry);
		return {
			kind,
			id: entry.id,
			name: entry.name,
			subkind: entry.kind,
			type: entry.type,
			status: entry.status,
			years: entry.years,
			curio: entry.curio,
			figures: entry.card.flatMap((key) =>
				entry.facts.filter((f) => f.key === key).map(({ label, value }) => ({ label, value }))
			),
			...(operator && { operator }),
			pic: entry.pic ?? entry.gallery?.[0] ?? null
		};
	});
}
