import { describe, expect, it } from 'vitest';
import { newest } from './loader.ts';

const later = () => {
	let resolve!: (v: string) => void;
	let reject!: () => void;
	const promise = new Promise<string>((a, b) => ([resolve, reject] = [a, b]));
	return { promise, resolve, reject };
};

describe('two quick changes', () => {
	it('put up the newest, whatever order the answers come in', async () => {
		const run = newest();
		const put: string[] = [];
		const [first, second] = [later(), later()];
		const a = run(
			first.promise,
			(v) => put.push(v),
			() => put.push('failed')
		);
		const b = run(
			second.promise,
			(v) => put.push(v),
			() => put.push('failed')
		);

		second.resolve('second');
		first.resolve('first');
		await Promise.all([a, b]);

		expect(put).toEqual(['second']);
	});

	it('report the failure of the newest alone', async () => {
		const run = newest();
		const put: string[] = [];
		const [first, second] = [later(), later()];
		const a = run(
			first.promise,
			(v) => put.push(v),
			() => put.push('first failed')
		);
		const b = run(
			second.promise,
			(v) => put.push(v),
			() => put.push('second failed')
		);

		first.reject();
		second.reject();
		await Promise.all([a, b]);

		expect(put).toEqual(['second failed']);
	});
});
