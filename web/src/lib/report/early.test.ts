import { describe, expect, it, vi } from 'vitest';
import { reporter } from './early.ts';

const page = () => new EventTarget() as unknown as Window;

const fired = (target: Window, type: string, more: object) =>
	target.dispatchEvent(Object.assign(new Event(type), more));

const settled = () => new Promise((done) => setTimeout(done));

describe('the reporter before the library is there', () => {
	it('loads nothing while nothing breaks', async () => {
		const load = vi.fn();
		reporter(page(), load);
		await settled();

		expect(load).not.toHaveBeenCalled();
	});

	it('loads once on the first error and replays what came before', async () => {
		const sent: unknown[] = [];
		const load = vi.fn(async () => (error: unknown) => void sent.push(error));
		const target = page();
		const caught = reporter(target, load);
		const [first, second, third] = [new Error('1'), new Error('2'), new Error('3')];

		fired(target, 'error', { error: first, message: '1' });
		fired(target, 'unhandledrejection', { reason: second });
		await settled();
		caught(third);

		expect(load).toHaveBeenCalledTimes(1);
		expect(sent).toEqual([first, second, third]);
	});

	it('takes the message of an error that carries no object, and keeps a short queue', async () => {
		const sent: unknown[] = [];
		const target = page();
		reporter(target, async () => (error: unknown) => void sent.push(error));

		for (let k = 0; k < 50; k++) fired(target, 'error', { error: null, message: `m${k}` });
		await settled();

		expect(sent).toHaveLength(10);
		expect(sent[0]).toBe('m0');
	});

	it('stays quiet when the library cannot be fetched', async () => {
		const target = page();
		reporter(target, () => Promise.reject(new Error('offline')));

		fired(target, 'error', { error: new Error('x') });
		await settled();
	});
});
