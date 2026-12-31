import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';
import { schemaDir } from '#roots';

const SUFFIX = '.schema.json';

export const SINGLE_FILES = [
	'glossary',
	'pictures',
	'graphics',
	'order',
	'lens',
	'data-views',
	'science',
	'lists'
] as const;

export interface Kinds {
	catalogue: string[];
	written: string[];
}

export type Check = (name: string, where: string, document: unknown) => void;

// The same files and the same rule as scripts/content_check.py: kinds.json says what a folder may be.
export function schemaCheck(folder = schemaDir()): { kinds: Kinds; check: Check } {
	const ajv = new Ajv2020({ allErrors: true, strict: false });
	const ids = new Map<string, string>();
	for (const file of readdirSync(folder).sort()) {
		if (!file.endsWith(SUFFIX)) continue;
		const schema = JSON.parse(readFileSync(join(folder, file), 'utf8'));
		ajv.addSchema(schema);
		ids.set(file.slice(0, -SUFFIX.length), schema.$id);
	}
	const kinds: Kinds = JSON.parse(readFileSync(join(folder, 'kinds.json'), 'utf8'));

	const check: Check = (name, where, document) => {
		const id = ids.get(name);
		const validate: ValidateFunction | undefined = id ? ajv.getSchema(id) : undefined;
		if (!validate) throw new Error(`${where}: folder '${name}' has no schema`);
		if (validate(document)) return;
		const errors = validate.errors ?? [];
		// A failing shared schema drops what it had evaluated, so every field then reads as unexpected.
		const own = errors.filter((e) => e.keyword !== 'unevaluatedProperties');
		const lines = (own.length ? own : errors).map(
			(e) => `${e.instancePath || '(root)'} ${e.message}`
		);
		throw new Error(`${where}: schema: ${lines.join('; ')}`);
	};
	return { kinds, check };
}
