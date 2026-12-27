import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { shell } from '#lib/strings/shell.ts';
import ShareButton from './ShareButton.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('http://localhost/') } }));

describe('the share control', () => {
	const { body } = render(ShareButton);

	it('is a button with a spoken name', () => {
		expect(body).toMatch(/<button[^>]*type="button"/);
		expect(body).toContain(`aria-label="${shell.share.name}"`);
	});

	it('holds a place where what happened is announced, empty until it does', () => {
		expect(body).toMatch(/role="status"[^>]*>(<!--[^>]*-->|\s)*<\/span>/);
	});
});
