// The browser tests of the stack in parts, so that the host can run them side by side.
//
//   node scripts/stack_parts.mjs run all|pages|models|sub-frames|sub-rest
//   node scripts/stack_parts.mjs check     every test is in exactly one part; nothing is run
//
// `pages` takes every spec file but the Model view's, and `models` every Model view test that is
// not the sample's largest craft, so a new test falls into a part without being named here.

import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const CONFIG = ['playwright', 'test', '-c', 'stack/playwright.config.mjs'];
const LARGE = 'test-sub';
const MODEL = 'model\\.spec';
const PAGES = readdirSync(new URL('../stack/tests', import.meta.url))
	.filter((name) => name.endsWith('.spec.mjs') && name !== 'model.spec.mjs')
	.map((name) => name.replaceAll('.', '\\.'));

export const PARTS = {
	pages: PAGES,
	models: [MODEL, '--grep-invert', LARGE],
	'sub-frames': [MODEL, '--grep', `${LARGE}(: a resized window|: every frame)`],
	'sub-rest': [MODEL, '--grep', LARGE, '--grep-invert', '(a resized window|every frame)']
};

/** @param {string[]} args @returns {string[]} one line for each test those arguments choose */
function listed(args) {
	const done = spawnSync('npx', [...CONFIG, ...args, '--list'], { encoding: 'utf8' });
	if (done.status !== 0) throw new Error(`playwright --list failed:\n${done.stdout}${done.stderr}`);
	return done.stdout.split('\n').filter((line) => line.includes('›'));
}

function check() {
	const all = listed([]);
	const parted = Object.values(PARTS).flatMap(listed);
	const missing = all.filter((test) => !parted.includes(test));
	const twice = parted.filter((test, at) => parted.indexOf(test) !== at);
	if (!all.length || missing.length || twice.length || parted.length !== all.length) {
		console.log(`missing:\n${missing.join('\n')}\ntwice:\n${twice.join('\n')}`);
		process.exit(1);
	}
	console.log(`${all.length} browser tests, each in one of ${Object.keys(PARTS).length} parts`);
}

const [command, name = 'all'] = process.argv.slice(2);
if (command === 'check') {
	check();
} else if (command === 'run' && (name === 'all' || Object.hasOwn(PARTS, name))) {
	const args = name === 'all' ? [] : PARTS[/** @type {keyof typeof PARTS} */ (name)];
	process.exit(spawnSync('npx', [...CONFIG, ...args], { stdio: 'inherit' }).status ?? 1);
} else {
	console.error(`usage: stack_parts.mjs check | run all|${Object.keys(PARTS).join('|')}`);
	process.exit(2);
}
