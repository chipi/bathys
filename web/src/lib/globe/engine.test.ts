import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGlobe } from './engine.ts';

const made = vi.hoisted(() => ({
	layers: [] as { provider: Record<string, unknown> }[],
	hit: undefined as unknown,
	renders: 0
}));

vi.mock('cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css', () => ({}));
vi.mock('cesium', () => {
	class Provider {
		options: Record<string, unknown>;
		errorEvent = { addEventListener() {} };
		constructor(options: Record<string, unknown>) {
			this.options = options;
		}
	}
	const event = { addEventListener() {} };
	class CesiumWidget {
		scene = {
			globe: {},
			fog: {},
			screenSpaceCameraController: {},
			requestRender: () => made.renders++
		};
		camera = {
			frustum: {},
			changed: event,
			moveEnd: event,
			setView() {},
			pickEllipsoid: () => made.hit
		};
		imageryLayers = {
			add: (layer: (typeof made.layers)[number]) => made.layers.push(layer),
			remove: (layer: (typeof made.layers)[number]) =>
				made.layers.splice(made.layers.indexOf(layer), 1)
		};
		destroy() {}
	}
	return {
		CesiumWidget,
		ImageryLayer: class {
			provider: Provider;
			constructor(provider: Provider) {
				this.provider = provider;
			}
		},
		SingleTileImageryProvider: Provider,
		UrlTemplateImageryProvider: Provider,
		GeographicTilingScheme: class {},
		Rectangle: {},
		Cartesian2: class {},
		Cartesian3: { fromDegrees: () => ({}) },
		Cartographic: { fromCartesian: () => ({ longitude: Math.PI / 2, latitude: -Math.PI / 4 }) },
		Color: { fromCssColorString: () => ({}) },
		Ellipsoid: { WGS84: { maximumRadius: 6378137 } },
		Ion: {},
		Math: { PI_OVER_TWO: Math.PI / 2, toDegrees: (r: number) => (r * 180) / Math.PI },
		SceneTransforms: {}
	};
});

const canvas = (url: string) =>
	({ width: 1440, height: 720, toDataURL: () => url }) as unknown as HTMLCanvasElement;

beforeEach(() => {
	made.layers.length = 0;
	made.hit = undefined;
	vi.stubGlobal('window', { devicePixelRatio: 1, matchMedia: () => ({ matches: true }) });
	vi.stubGlobal('document', { createElement: () => ({}) });
});
afterEach(() => vi.unstubAllGlobals());

const globe = () => createGlobe({} as HTMLElement, null);

describe('the day image', () => {
	it('lies over the whole world as one tile, and asks for a frame', () => {
		const handle = globe();
		const before = made.renders;

		handle.setDayImage(canvas('data:first'));

		expect(made.layers).toHaveLength(1);
		const { options } = made.layers[0].provider as { options: object };
		// No rectangle: the provider's own is the whole world, from 180 W.
		expect(options).toEqual({ url: 'data:first', tileWidth: 1440, tileHeight: 720 });
		expect(made.renders).toBeGreaterThan(before);
	});

	it('is replaced by the next one and removed by none', () => {
		const handle = globe();

		handle.setDayImage(canvas('data:first'));
		handle.setDayImage(canvas('data:second'));
		expect(
			made.layers.map((l) => (l.provider as { options: { url: string } }).options.url)
		).toEqual(['data:second']);
		handle.setDayImage(null);
		expect(made.layers).toEqual([]);
	});
});

describe('pick', () => {
	it('gives null off the globe', () => {
		expect(globe().pick(1, 1)).toBeNull();
	});

	it('gives the longitude and latitude in degrees', () => {
		made.hit = {};

		expect(globe().pick(10, 20)).toEqual({ lon: 90, lat: -45 });
	});
});
