import { describe, expect, it } from 'vitest';
import { atlas } from '#lib/strings/atlas.ts';
import { schemaDir } from '#roots';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { KINDS } from './kinds.ts';

describe('kind labels', () => {
	it.each(KINDS)('$url labels exactly the kinds its schema allows', ({ url, folder }) => {
		const schema = JSON.parse(readFileSync(join(schemaDir(), `${folder}.schema.json`), 'utf8'));
		expect(Object.keys(atlas.kinds[url].subkinds).sort()).toEqual(
			[...schema.properties.kind.enum].sort()
		);
	});
});
