import type { Page } from '#lib/server/manifests.ts';

export type { Page };

export interface Section<Item> {
	id: string;
	name: string;
	items: Item[];
}
