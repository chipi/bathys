import { describe, expect, it, vi } from 'vitest';
import { offer } from './offer';

const URL_ = 'https://example.org/atlas/place/a-reef';
const clipboard = (writeText: (text: string) => Promise<void>) =>
	({ writeText }) as unknown as Clipboard;
const refused = (name: string) => () => Promise.reject(Object.assign(new Error(name), { name }));

describe('offering the address of a page', () => {
	it('hands it to the system share sheet where the browser has one', async () => {
		const share = vi.fn(async () => {});
		const writeText = vi.fn(async () => {});
		expect(await offer(URL_, 'A reef', { share, clipboard: clipboard(writeText) })).toBe('shared');
		expect(share).toHaveBeenCalledWith({ url: URL_, title: 'A reef' });
		expect(writeText).not.toHaveBeenCalled();
	});

	it('does nothing more where the reader closes the sheet', async () => {
		const writeText = vi.fn(async () => {});
		const nav = { share: refused('AbortError'), clipboard: clipboard(writeText) };
		expect(await offer(URL_, 'A reef', nav)).toBe('dismissed');
		expect(writeText).not.toHaveBeenCalled();
	});

	it('copies the link where there is no sheet, or the sheet fails', async () => {
		const writeText = vi.fn(async () => {});
		expect(await offer(URL_, 'A reef', { clipboard: clipboard(writeText) })).toBe('copied');
		const nav = { share: refused('NotAllowedError'), clipboard: clipboard(writeText) };
		expect(await offer(URL_, 'A reef', nav)).toBe('copied');
		expect(writeText).toHaveBeenNthCalledWith(2, URL_);
	});

	it('says that it failed where neither can be had', async () => {
		expect(await offer(URL_, 'A reef', {})).toBe('failed');
		const nav = { clipboard: clipboard(refused('NotAllowedError')) };
		expect(await offer(URL_, 'A reef', nav)).toBe('failed');
	});
});
