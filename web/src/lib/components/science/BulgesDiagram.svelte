<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.bulges;
	const X = 140;
	const R = 66;
	// Arrow lengths show only the order of the pulls: nearest strongest.
	// Each name stands clear of the Earth's outline.
	const PULLS = [
		{ x: X - R, length: 24, name: words.far, at: { x: X - R - 24, y: 4 } },
		{ x: X, length: 38, name: words.centre, at: { x: X, y: 24 } },
		{ x: X + R, length: 52, name: words.near, at: { x: X + R + 30, y: -14 } }
	];
	// What is left of the outer two once the centre's is taken from each.
	const NEAR = PULLS[2].length - PULLS[1].length;
	const FAR = PULLS[1].length - PULLS[0].length;
	const ABOVE = 112;
	const BELOW = 320;
</script>

<Drawing name="bulges" height={430} label="{alt} {words.summary}" {caption}>
	<text x="8" y="18" class="cd-l">{words.pull}</text>
	<circle cx={X} cy={ABOVE} r={R} class="bg-earth" />
	<circle cx="326" cy={ABOVE} r="16" class="bg-moon" />
	<text x="326" y={ABOVE + 36} text-anchor="middle" class="cd-ax">{words.moon}</text>
	{#each PULLS as { x, length, name, at } (name)}
		<circle cx={x} cy={ABOVE} r="3" class="bg-point" />
		<path data-pull={length} d={arrow(x, ABOVE, x + length, ABOVE)} class="cd-line cd-s2" />
		<text x={at.x} y={ABOVE + at.y} text-anchor="middle" class="cd-ax">{name}</text>
	{/each}

	<text x="8" y={BELOW - 108} class="cd-l">{words.left[0]}</text>
	<text x="8" y={BELOW - 90} class="cd-l">{words.left[1]}</text>
	<ellipse cx={X} cy={BELOW} rx={R + 26} ry={R + 4} class="bg-water" />
	<circle cx={X} cy={BELOW} r={R} class="bg-earth" />
	<circle cx={X} cy={BELOW} r="3" class="bg-point" />
	<path
		data-tide="near"
		d={arrow(X + R + 32, BELOW, X + R + 32 + NEAR, BELOW)}
		class="cd-line cd-s2"
	/>
	<path
		data-tide="far"
		d={arrow(X - R - 32, BELOW, X - R - 32 - FAR, BELOW)}
		class="cd-line cd-s2"
	/>
	<text x={X} y={BELOW + 24} text-anchor="middle" class="cd-ax">{words.none}</text>
	<text x="352" y={BELOW - 14} text-anchor="end" class="cd-ax">{words.toMoon}</text>
	<text x={X} y={BELOW + R + 30} text-anchor="middle" class="cd-ax">{words.heaps}</text>
</Drawing>

<style>
	.bg-earth {
		fill: #3d464d;
		stroke: var(--muted);
	}
	.bg-water {
		fill: #2b6a8a;
		stroke: #9db3bf;
	}
	.bg-moon {
		fill: var(--muted);
	}
	.bg-point {
		fill: var(--ink);
	}
</style>
