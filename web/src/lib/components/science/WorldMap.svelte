<script lang="ts">
	import type { Snippet } from 'svelte';
	import world from '#lib/maps/world-equal-earth-155e.json';
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	// The frame of a world map drawn by code: water, land and the line that says how it was made
	// (docs/recipes/maps.md). What a figure shows goes on top, as its children.
	let {
		name,
		height,
		label,
		caption,
		children
	}: { name: string; height: number; label: string; caption: string; children: Snippet } = $props();
</script>

<Drawing {name} {height} {label} caption="{caption} {science.map.base}">
	<path d={world.outline} class="map-water" />
	<path d={world.land} class="map-land" />
	{@render children()}
</Drawing>

<style>
	/* The water carries the information, so it is the dark ground and the land stands off it. */
	:global(.sa-fig) .map-water,
	:global(.sa-fig) .map-land {
		--map-water: #0a2233;
		--map-land: #5f7480;
	}
	.map-water {
		fill: var(--map-water);
		stroke: rgba(230, 244, 247, 0.24);
	}
	/* The stroke in the fill's own colour closes the seam where the data is split at 180 degrees. */
	.map-land {
		fill: var(--map-land);
		stroke: var(--map-land);
		stroke-width: 0.4;
		fill-rule: evenodd;
	}
	/* A line over water and land: a casing of water keeps it 3:1 or more where it crosses land. */
	:global(.sa-fig .map-casing) {
		stroke: #0a2233;
		stroke-width: 4.5;
		fill: none;
	}
	:global(.sa-fig .map-line) {
		stroke: var(--accent);
		stroke-width: 2;
		fill: none;
	}
	:global(.sa-fig .map-ref) {
		stroke: var(--ink);
		stroke-width: 1.2;
		stroke-dasharray: 5 3;
		fill: none;
	}
	/* A label stands in water; its casing keeps a line or a coast from running into the letters. */
	:global(.sa-fig .map-label) {
		paint-order: stroke;
		stroke: #0a2233;
		stroke-width: 3;
		stroke-linejoin: round;
	}

	/* On paper a map is light: white water, grey land, black words. */
	@media print {
		:global(main .sa-fig) .map-water {
			fill: #fff;
			stroke: #666;
		}
		:global(main .sa-fig) .map-land {
			fill: #8a8a8a;
			stroke: #8a8a8a;
		}
		:global(main .sa-fig .map-casing) {
			stroke: #fff;
		}
		:global(main .sa-fig .map-line) {
			stroke: #5a3f00;
		}
		:global(main .sa-fig .map-ref) {
			stroke: #000;
		}
		/* One class more than the frame's own rule for its labels, to win over it. */
		:global(main .sa-fig.cd .map-label) {
			stroke: #fff;
			fill: #000;
		}
		:global(main .sa-fig svg:has(.map-water)) {
			background: #fff;
		}
	}
</style>
