import { describe, expect, it, vi } from 'vitest';
import { loadBase, readManifest } from './base.ts';

const manifest = {
	img_global_max: 8,
	regions: [
		{ name: 'azores', box: [-32, -24.8, 36, 40], imgMax: 13, terrainMax: 11, s2: true },
		{ name: 'coarse', box: [0, 1, 0, 1], imgMax: 8, terrainMax: 8, s2: false }
	]
};

const text = (map: { credits: { text: string }[] }) => map.credits.map((c) => c.text).join(' ');

describe('the base map of the kept tiles', () => {
	it('lists the global layer and a layer for each region that goes finer', () => {
		const url = '/tiles/img/{z}/{x}/{y}.webp';

		expect(readManifest(manifest)?.layers).toEqual([
			{ url, maximumLevel: 8 },
			{ url, maximumLevel: 13, box: [-32, 36, -24.8, 40] }
		]);
	});

	it('names each maker in a word or two, linked to its full wording', () => {
		expect(readManifest(manifest)?.credits).toEqual([
			{ text: 'GEBCO', href: '/data#map-gebco' },
			{ text: 'NASA Earth Observatory', href: '/data#map-nasa' },
			{
				text: 'EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)',
				href: '/data#map-eox'
			},
			{ text: 'EMODnet', href: '/data#map-emodnet' },
			{ text: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' }
		]);
	});

	it('names EOX only where a region holds its imagery', () => {
		const without = { ...manifest, regions: manifest.regions.map((r) => ({ ...r, s2: false })) };

		expect(text(readManifest(without)!)).not.toContain('EOxCloudless');
	});

	it('is nothing for what is no manifest', () => {
		for (const value of [null, 'nothing', [], {}, { regions: 'all' }]) {
			expect(readManifest(value)).toBeNull();
		}
	});

	it('asks our own origin, and gives none when there is no manifest', async () => {
		const missing = vi.fn(async () => new Response('', { status: 404 }));
		const broken = async () => new Response('<html>', { status: 200 });
		const down = async (): Promise<Response> => {
			throw new TypeError('offline');
		};

		expect(await loadBase(missing)).toBeNull();
		expect(missing).toHaveBeenCalledWith('/tiles/manifest.json');
		expect(await loadBase(broken)).toBeNull();
		expect(await loadBase(down)).toBeNull();
		expect((await loadBase(async () => Response.json(manifest)))?.layers).toHaveLength(2);
	});
});
