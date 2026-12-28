<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';
	import { ASIDE, BESIDE, CAMERA, type Point, SUBJECT, WIDTH } from './lamps.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.lamps;
	const panels = [
		{ ...BESIDE, title: words.beside },
		{ ...ASIDE, title: words.aside }
	];
	const points = (polygon: Point[]) => polygon.map((p) => p.join(',')).join(' ');
	const far = CAMERA - SUBJECT;
</script>

<Drawing name="lamps" height={304} label="{alt} {words.summary}" {caption}>
	{#each panels as panel, n (panel.title)}
		<g transform="translate({n * WIDTH} 0)">
			<text x={WIDTH / 2} y="18" text-anchor="middle" class="cd-l">{panel.title}</text>
			<polygon points={points(panel.both)} class="cd-shade" data-overlap />
			<polygon points={points(panel.seen)} class="ld-view" />
			<polygon points={points(panel.lit)} class="ld-beam" />
			{#each panel.specks as { at, bright }, k (k)}
				<circle cx={at[0]} cy={at[1]} r={bright ? 3 : 1.8} class={bright ? 'ld-lit' : 'ld-dim'} />
			{/each}
			<path
				d="M{panel.camera - 18} {far - 8}a18 9 0 1 0 36 0a18 9 0 1 0 -36 0M{panel.camera +
					18} {far - 8}l10 -8v16z"
				class="ld-thing"
			/>
			<rect x={panel.camera - 8} y={CAMERA} width="16" height="12" rx="2" class="ld-thing" />
			<circle cx={panel.lamp} cy={CAMERA + 2} r="4" class="cd-accent" />
			<text x={panel.camera} y={CAMERA + 29} text-anchor="middle" class="cd-ax">
				{words.camera}
			</text>
			<text
				x={n ? panel.lamp : panel.lamp + 10}
				y={n ? CAMERA + 29 : CAMERA + 7}
				text-anchor={n ? 'middle' : 'start'}
				class="cd-ax">{words.lamp}</text
			>
			<text x={panel.camera} y={far - 24} text-anchor="middle" class="cd-ax ld-on"
				>{words.subject}</text
			>
		</g>
	{/each}
	<line x1={WIDTH} x2={WIDTH} y1="30" y2={CAMERA + 32} class="cd-rule" />
	<rect x="8" y="280" width="16" height="12" class="cd-shade" />
	<text x="30" y="291" class="cd-ax">{words.both}</text>
</Drawing>

<style>
	.ld-view {
		fill: none;
		stroke: #9db3bf;
		stroke-dasharray: 5 4;
	}
	.ld-beam {
		fill: rgba(242, 184, 75, 0.06);
		stroke: var(--accent);
	}
	.ld-lit {
		fill: #e8f1f5;
	}
	.ld-dim {
		fill: rgba(255, 255, 255, 0.36);
	}
	.ld-thing {
		fill: #9db3bf;
	}
	/* It stands on the shaded fill, where the muted tone is too faint to read. */
	.cd-ax.ld-on {
		fill: var(--ink);
	}
</style>
