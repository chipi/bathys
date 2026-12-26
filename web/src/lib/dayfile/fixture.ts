// For the tests: the made-up day of ocean/tests/test_dayfile_fixture.py, as route 25 holds it.
import { readFileSync } from 'node:fs';

const PATH = new URL('../../../tests/fixtures/dayfile-synthetic.bin.gz', import.meta.url);

export function fixture(): ArrayBuffer {
	return new Uint8Array(readFileSync(PATH)).buffer;
}
