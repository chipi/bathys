import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';

const SUFFIX = '.schema.json';

export type Check = (kind: string, where: string, entry: unknown) => void;

// The same files and the same rule as scripts/content_check.py: a kind is a schema beside "entry".
export function schemaCheck(contentRoot: string): Check {
	const folder = join(contentRoot, '_schema');
	const ajv = new Ajv2020({ allErrors: true, strict: false });
	const ids = new Map<string, string>();
	for (const file of readdirSync(folder).sort()) {
		if (!file.endsWith(SUFFIX)) continue;
		const schema = JSON.parse(readFileSync(join(folder, file), 'utf8'));
		ajv.addSchema(schema);
		ids.set(file.slice(0, -SUFFIX.length), schema.$id);
	}
	ids.delete('entry');

	return (kind, where, entry) => {
		const id = ids.get(kind);
		const validate: ValidateFunction | undefined = id ? ajv.getSchema(id) : undefined;
		if (!validate) throw new Error(`${where}: folder '${kind}' has no schema`);
		if (validate(entry)) return;
		const errors = validate.errors ?? [];
		// A failing shared schema drops what it had evaluated, so every field then reads as unexpected.
		const own = errors.filter((e) => e.keyword !== 'unevaluatedProperties');
		const lines = (own.length ? own : errors).map(
			(e) => `${e.instancePath || '(root)'} ${e.message}`
		);
		throw new Error(`${where}: schema: ${lines.join('; ')}`);
	};
}
