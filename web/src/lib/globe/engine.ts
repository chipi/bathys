// The engine (ADR-001: CesiumJS, no ion). The only module that imports it, and only ever imported
// dynamically in the browser, so that no page carries it until the Globe draws.
import {
	Cartesian2,
	Cartesian3,
	Cartographic,
	CesiumWidget,
	Color,
	Ellipsoid,
	GeographicTilingScheme,
	ImageryLayer,
	Ion,
	Math as CesiumMath,
	PerspectiveFrustum,
	Rectangle,
	SceneTransforms,
	SingleTileImageryProvider,
	UrlTemplateImageryProvider
} from 'cesium';
import { version } from 'cesium/package.json';
import 'cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css';
import type { BaseLayer, BaseMap } from './base.ts';
import {
	HOME_ALTITUDE_KM,
	HOME_VIEW,
	MAX_ALTITUDE_KM,
	MIN_ALTITUDE_KM,
	VIEWS,
	zoomedHeight,
	type ViewId
} from './views.ts';

export interface GlobeHandle {
	flyTo(view: ViewId): void;
	zoom(factor: number): void;
	reset(): void;
	northUp(): void;
	/** The whole world, north up, from 180 W. */
	setDayImage(canvas: HTMLCanvasElement | null): void;
	/** Canvas coordinates, or null behind the horizon. */
	project(lon: number, lat: number): { x: number; y: number } | null;
	pick(x: number, y: number): { lon: number; lat: number } | null;
	altitudeKm(): number;
	onChange(cb: () => void): () => void;
	destroy(): void;
}

export interface Point {
	id: string;
	name: string;
	kind: string;
	lon: number;
	lat: number;
	line: string;
	picture?: { src: string; alt: string; drawn?: true };
}

// What the page is told of the device taking the graphics away, or of drawing failing.
export interface Troubles {
	lost(): void;
	restored(): void;
	failed(error?: unknown): void;
}

// The engine keeps this many tiles of the globe in graphics memory (its own default).
const TILES_KEPT = 100;

// The disc's share of the square canvas at the home height, as the mock-up's render has it.
const DISC_RADIUS = 0.888;

function imagery({ url, maximumLevel, box }: BaseLayer): ImageryLayer {
	const provider = new UrlTemplateImageryProvider({
		url,
		maximumLevel,
		tilingScheme: new GeographicTilingScheme(),
		tileWidth: 256,
		tileHeight: 256,
		rectangle: box && Rectangle.fromDegrees(...box)
	});
	// A tile that is not there leaves the coarser one; it is no fault to report.
	provider.errorEvent.addEventListener(() => {});
	return new ImageryLayer(provider);
}

export function createGlobe(
	container: HTMLElement,
	base: BaseMap | null,
	troubles?: Troubles
): GlobeHandle {
	// Where scripts/cesium-assets.mjs puts them.
	(window as Window & { CESIUM_BASE_URL?: string }).CESIUM_BASE_URL = `/cesium/${version}/`;
	Ion.defaultAccessToken = '';

	const widget = new CesiumWidget(container, {
		baseLayer: false,
		skyBox: false,
		skyAtmosphere: false,
		scene3DOnly: true,
		msaaSamples: 1,
		requestRenderMode: true,
		maximumRenderTimeChange: Infinity,
		useBrowserRecommendedResolution: false,
		showRenderLoopErrors: false,
		// The page writes the credit line itself.
		creditContainer: document.createElement('div'),
		contextOptions: { webgl: { alpha: true } }
	});
	const { scene, camera } = widget;
	widget.resolutionScale = Math.min(window.devicePixelRatio, 2) / window.devicePixelRatio;
	scene.backgroundColor = Color.TRANSPARENT;
	scene.globe.baseColor = Color.fromCssColorString(base ? '#0a2a4a' : '#12405c');
	scene.globe.showGroundAtmosphere = false;
	scene.fog.enabled = false;
	scene.globe.tileCacheSize = TILES_KEPT;
	scene.screenSpaceCameraController.minimumZoomDistance = MIN_ALTITUDE_KM * 1000;
	scene.screenSpaceCameraController.maximumZoomDistance = MAX_ALTITUDE_KM * 1000;
	for (const layer of base?.layers ?? []) widget.imageryLayers.add(imagery(layer));

	const radius = Ellipsoid.WGS84.maximumRadius;
	const disc = Math.asin(radius / (radius + HOME_ALTITUDE_KM * 1000));
	(camera.frustum as PerspectiveFrustum).fov = 2 * Math.atan(Math.tan(disc) / DISC_RADIUS);

	const above = (view: ViewId) => {
		const { lon, lat } = VIEWS.find((v) => v.id === view)!;
		return {
			destination: Cartesian3.fromDegrees(lon, lat, HOME_ALTITUDE_KM * 1000),
			orientation: { heading: 0, pitch: -CesiumMath.PI_OVER_TWO, roll: 0 }
		};
	};
	const still = window.matchMedia('(prefers-reduced-motion: reduce)');
	const flyTo = (view: ViewId) => {
		camera.flyTo({ ...above(view), duration: still.matches ? 0 : 1.2 });
		scene.requestRender();
	};

	const listeners = new Set<() => void>();
	const changed = () => listeners.forEach((cb) => cb());
	camera.percentageChanged = 0.01;
	camera.changed.addEventListener(changed);
	camera.moveEnd.addEventListener(changed);
	camera.setView(above(HOME_VIEW));

	const altitudeKm = () => camera.positionCartographic.height / 1000;
	let day: ImageryLayer | null = null;

	// Nothing is drawn for a page nobody sees, nor onto a context that is gone.
	let lost = false;
	const run = () => {
		widget.useDefaultRenderLoop = !lost && !document.hidden;
	};
	document.addEventListener('visibilitychange', run);
	widget.canvas.addEventListener('webglcontextlost', (e) => {
		// Without this the browser never offers the context again.
		e.preventDefault();
		lost = true;
		run();
		troubles?.lost();
	});
	widget.canvas.addEventListener('webglcontextrestored', () => troubles?.restored());
	scene.renderError.addEventListener((_: unknown, error: unknown) => troubles?.failed(error));

	return {
		flyTo,
		reset: () => flyTo(HOME_VIEW),
		zoom(factor) {
			camera.cancelFlight();
			camera.zoomIn((altitudeKm() - zoomedHeight(altitudeKm(), factor)) * 1000);
			scene.requestRender();
		},
		northUp() {
			camera.cancelFlight();
			camera.setView({ orientation: { heading: 0, pitch: camera.pitch, roll: 0 } });
			scene.requestRender();
		},
		setDayImage(canvas) {
			if (day) widget.imageryLayers.remove(day);
			day = canvas
				? new ImageryLayer(
						new SingleTileImageryProvider({
							url: canvas.toDataURL(),
							tileWidth: canvas.width,
							tileHeight: canvas.height
						})
					)
				: null;
			if (day) widget.imageryLayers.add(day);
			scene.requestRender();
		},
		project(lon, lat) {
			const point = Cartesian3.fromDegrees(lon, lat);
			const towardsCamera = Cartesian3.subtract(camera.positionWC, point, new Cartesian3());
			const up = Ellipsoid.WGS84.geodeticSurfaceNormal(point, new Cartesian3());
			if (Cartesian3.dot(towardsCamera, up) <= 0) return null;
			const at = SceneTransforms.worldToWindowCoordinates(scene, point);
			return at ? { x: at.x, y: at.y } : null;
		},
		pick(x, y) {
			const hit = camera.pickEllipsoid(new Cartesian2(x, y));
			if (!hit) return null;
			const { longitude, latitude } = Cartographic.fromCartesian(hit);
			return { lon: CesiumMath.toDegrees(longitude), lat: CesiumMath.toDegrees(latitude) };
		},
		altitudeKm,
		onChange(cb) {
			listeners.add(cb);
			return () => listeners.delete(cb);
		},
		destroy() {
			listeners.clear();
			document.removeEventListener('visibilitychange', run);
			widget.destroy();
		}
	};
}
