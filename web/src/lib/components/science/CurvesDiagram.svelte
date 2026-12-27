<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';
	import { depthWhere, left, WATERS, WAVELENGTH } from './fade.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.curves;
	// The depth at which the shares of the three waters are compared.
	const AT = 10;
	const waters = WATERS.map((water) => ({
		...water,
		name: words.water(water.coastal, water.type),
		end: depthWhere(water.k, 0.01)
	}));
	const stated = words.summary({
		wavelength: WAVELENGTH,
		at: AT,
		waters: waters.map((w) => ({
			name: w.name,
			end: Math.round(w.end),
			share: Math.round(left(w.k, AT) * 100)
		}))
	});

	const FAR = 250;
	const L = 44;
	const R = 18;
	const TOP = 112;
	const BASE = 302;
	const x = (depth: number) => L + ((360 - L - R) * depth) / FAR;
	// A logarithmic axis, from all of the light down to 1 in 100 of it.
	const y = (share: number) => TOP + ((BASE - TOP) * -Math.log10(share)) / 2;
	// Every 2 m, and the exact depth where the line ends.
	const curve = ({ k, end }: { k: number; end: number }) => {
		const stop = Math.min(end, FAR);
		const depths = [...Array.from({ length: Math.ceil(stop / 2) }, (_, n) => n * 2), stop];
		return depths.map((d, n) => `${n ? 'L' : 'M'}${x(d)} ${y(left(k, d))}`).join('');
	};
</script>

<Drawing name="curves" height={344} label="{alt} {stated}" {caption}>
	<text x="8" y="18" class="cd-l">{words.only(WAVELENGTH)}</text>
	{#each waters as water, n (water.name)}
		<line x1="8" x2="30" y1={36 + n * 19} y2={36 + n * 19} class="cd-line cd-s{n}" />
		<text x="36" y={40 + n * 19} class="cd-ax">{words.key(water.name, Math.round(water.end))}</text>
	{/each}
	<text x="8" y={TOP - 17} class="cd-ax">{words.share}</text>
	{#each [1, 0.1, 0.01] as share (share)}
		<line x1={L} x2={360 - R} y1={y(share)} y2={y(share)} class="cd-rule" />
		<text x={L - 5} y={y(share) + 4} text-anchor="end" class="cd-ax">{share * 100}%</text>
	{/each}
	{#each waters as water, n (water.name)}
		<path data-curve={water.type} d={curve(water)} class="cd-line cd-s{n}" />
		<circle cx={x(water.end)} cy={y(0.01)} r="3.5" class="cd-line cd-s{n}" />
	{/each}
	{#each [0, 100, 200, FAR] as depth (depth)}
		<text x={x(depth)} y={BASE + 19} text-anchor="middle" class="cd-ax">{depth}</text>
	{/each}
	<text x={x(FAR / 2)} y={BASE + 37} text-anchor="middle" class="cd-ax">{words.depth}</text>
</Drawing>
