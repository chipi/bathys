<script lang="ts">
	import { worldFrame } from '#lib/maps/project.ts';
	import { WORLD } from '#lib/maps/worlds.ts';
	import { science } from '#lib/strings/index.ts';
	import WorldMap from './WorldMap.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.reefbelt;
	const frame = worldFrame(WORLD.width, WORLD.centre, WORLD.pad);
	// The article's limits, "about 35 degrees", and the Equator. Each label stands in open Pacific
	// water, inside the belt: `lon` is its middle, `dy` its baseline from the line.
	const LINES = [
		{ lat: 35, name: words.north, lon: -170, dy: 13 },
		{ lat: 0, name: words.equator, lon: -150, dy: -6 },
		{ lat: -35, name: words.south, lon: -134, dy: -6 }
	].map(({ lat, name, lon, dy }) => {
		const [x, y] = frame.point(lon, lat);
		const [west] = frame.relative(-180, lat);
		const [east] = frame.relative(180, lat);
		return {
			lat,
			name,
			path: `M${west.toFixed(1)} ${y.toFixed(1)}H${east.toFixed(1)}`,
			x: +x.toFixed(1),
			y: +(y + dy).toFixed(1)
		};
	});
</script>

<WorldMap name="reefbelt" height={178} label="{alt} {words.summary}" {caption}>
	{#each LINES as line (line.lat)}
		<path d={line.path} class="map-casing" />
		<path data-lat={line.lat} d={line.path} class={line.lat ? 'map-line' : 'map-ref'} />
	{/each}
	{#each LINES as line (line.lat)}
		<text x={line.x} y={line.y} text-anchor="middle" class="cd-l map-label">{line.name}</text>
	{/each}
</WorldMap>
