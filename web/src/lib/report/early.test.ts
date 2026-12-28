import { describe, expect, it, vi } from 'vitest';
import { onFirstSend, reporter } from './early.ts';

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

describe('the reader who has opted out', () => {
	const broken = (target: Window) => fired(target, 'error', { error: new Error('x') });

	it('has nothing fetched and nothing sent', async () => {
		const load = vi.fn();
		const target = page();
		const caught = reporter(target, load, () => false);

		broken(target);
		caught(new Error('y'));
		await settled();

		expect(load).not.toHaveBeenCalled();
	});

	it('stops the reports from that moment, and lets them go again when the choice is undone', async () => {
		let allowed = true;
		const sent: unknown[] = [];
		const caught = reporter(
			page(),
			async () => (error: unknown) => void sent.push(error),
			() => allowed
		);
		caught('before');
		await settled();

		allowed = false;
		caught('while out');
		allowed = true;
		caught('after');

		expect(sent).toEqual(['before', 'after']);
	});

	it('drops what was waiting when the choice is made while the library is fetched', async () => {
		let allowed = true;
		const sent: unknown[] = [];
		const make = vi.fn(() => (error: unknown) => void sent.push(error));
		const caught = reporter(
			page(),
			async () => onFirstSend(make),
			() => allowed
		);
		caught('queued');
		allowed = false;
		await settled();

		expect(sent).toEqual([]);
		expect(make).not.toHaveBeenCalled();
	});
});

describe('the client that is made at the first report', () => {
	it('is made once, and a failure to make it is not a fault of its own', () => {
		const sent: unknown[] = [];
		const make = vi.fn(() => (error: unknown) => void sent.push(error));
		const send = onFirstSend(make);
		expect(make).not.toHaveBeenCalled();
		send(1);
		send(2);
		expect(make).toHaveBeenCalledTimes(1);
		expect(sent).toEqual([1, 2]);

		const failing = onFirstSend(() => {
			throw new Error('no client');
		});
		expect(() => failing(1)).not.toThrow();
	});
});
