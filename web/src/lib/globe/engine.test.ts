import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGlobe } from './engine.ts';

const made = vi.hoisted(() => ({
	layers: [] as { provider: Record<string, unknown> }[],
	hit: undefined as unknown,
	renders: 0,
	flights: [] as number[],
	widget: null as unknown as {
		useDefaultRenderLoop: boolean;
		canvas: EventTarget;
		scene: { globe: { tileCacheSize?: number }; renderError: { raise: () => void } };
		destroy(): void;
	}
}));

vi.mock('cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css', () => ({}));
vi.mock('cesium/package.json', () => ({ version: '9.8.7' }));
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
		useDefaultRenderLoop = true;
		canvas = new EventTarget();
		constructor() {
			made.widget = this as unknown as typeof made.widget;
		}
		scene = {
			globe: {},
			renderError: {
				listeners: [] as (() => void)[],
				addEventListener(cb: () => void) {
					this.listeners.push(cb);
				},
				raise() {
					this.listeners.forEach((cb) => cb());
				}
			},
			fog: {},
			screenSpaceCameraController: {},
			requestRender: () => made.renders++
		};
		camera = {
			frustum: {},
			changed: event,
			moveEnd: event,
			setView() {},
			flyTo: ({ duration }: { duration: number }) => made.flights.push(duration),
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
	made.flights.length = 0;
	vi.stubGlobal('window', { devicePixelRatio: 1, matchMedia: () => ({ matches: true }) });
	vi.stubGlobal(
		'document',
		Object.assign(new EventTarget(), { createElement: () => ({}), hidden: false })
	);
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

describe('the engine on a real device', () => {
	const on = () => ({ lost: vi.fn(), restored: vi.fn(), failed: vi.fn() });

	it('asks for its files under its own version', () => {
		globe();

		expect((window as unknown as { CESIUM_BASE_URL: string }).CESIUM_BASE_URL).toBe(
			'/cesium/9.8.7/'
		);
	});

	it('cuts between views where the reader asked for less motion', () => {
		globe().flyTo('africa');

		expect(made.flights).toEqual([0]);
	});

	it('keeps the lost context for restoring, stops drawing, and says both', () => {
		const told = on();
		createGlobe({} as HTMLElement, null, told);
		const lost = new Event('webglcontextlost', { cancelable: true });

		made.widget.canvas.dispatchEvent(lost);

		expect(lost.defaultPrevented).toBe(true);
		expect(made.widget.useDefaultRenderLoop).toBe(false);
		expect(told.lost).toHaveBeenCalledOnce();
		made.widget.canvas.dispatchEvent(new Event('webglcontextrestored'));
		expect(told.restored).toHaveBeenCalledOnce();
	});

	it('says that drawing failed', () => {
		const told = on();
		createGlobe({} as HTMLElement, null, told);

		made.widget.scene.renderError.raise();

		expect(told.failed).toHaveBeenCalledOnce();
	});

	it('does not draw a hidden page, and holds a bounded store of tiles', () => {
		const handle = globe();
		const hide = (hidden: boolean) => {
			Object.assign(document, { hidden });
			document.dispatchEvent(new Event('visibilitychange'));
		};

		hide(true);
		expect(made.widget.useDefaultRenderLoop).toBe(false);
		hide(false);
		expect(made.widget.useDefaultRenderLoop).toBe(true);
		expect(made.widget.scene.globe.tileCacheSize).toBe(100);
		handle.destroy();
		hide(true);
		expect(made.widget.useDefaultRenderLoop).toBe(true);
	});
});
