<!-- The depth of a dive: the figures and the craft's own shape at the head, clear of what its lamps light,
and a slender scale down the edge with the light's zones and one mark for Everest. -->
<script lang="ts">
	import { FOOT } from '#lib/components/interactive/section.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		feet: number;
		full: number;
		craft: string | null;
		metres: string;
		small: string;
	}

	let { feet, full, craft, metres, small }: Props = $props();

	const EVEREST = 8848 / FOOT;
	const share = (depth: number) => `${(Math.min(1, depth / full) * 100).toFixed(2)}%`;
	const ticks = $derived(
		Array.from({ length: Math.floor((full * FOOT) / 1000) + 1 }, (_, km) => (km * 1000) / FOOT)
	);
</script>

<div class="mv-depth">
	<div class="mv-read">
		{#if craft}<img src={craft} alt="" />{/if}
		<p class="mv-metres">{metres}</p>
		<p class="mv-under">{small}</p>
	</div>
	<div class="mv-rail" aria-hidden="true">
		<i class="mv-zones"></i>
		{#each ticks as tick (tick)}<i class="mv-tick" style:top={share(tick)}></i>{/each}
		{#if full > EVEREST}
			<i class="mv-everest" style:top={share(EVEREST)}><span>{words.dive.everest}</span></i>
		{/if}
		<i class="mv-at" style:top={share(feet)}></i>
	</div>
</div>

<style>
	.mv-depth {
		display: flex;
		gap: 18px;
		block-size: 100%;
		font-variant-numeric: tabular-nums;
	}
	.mv-read {
		text-align: end;
		text-shadow: 0 1px 8px #000;
	}
	img {
		inline-size: 128px;
		/* An upright craft is taller than it is wide: its marker keeps to the head of the scale. */
		block-size: auto;
		max-block-size: 112px;
		object-fit: contain;
		object-position: right;
		margin-inline-start: auto;
		display: block;
		filter: brightness(0) invert(1) opacity(0.7);
	}
	p {
		margin: 0;
		white-space: nowrap;
	}
	.mv-metres {
		margin-block-start: 6px;
		font: 300 3rem/1 var(--display-font);
	}
	.mv-under {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.mv-rail {
		position: relative;
		inline-size: 16px;
	}
	i {
		position: absolute;
		inset-inline-end: 0;
		font-style: normal;
	}
	.mv-zones {
		inset-block: 0;
		inline-size: 4px;
		border-radius: 2px;
		background: linear-gradient(#9ad3e6, #3b8fb8 2%, #17466c 9%, #0e2440 37%, #04080f);
		box-shadow: 0 0 0 1px rgb(230 244 247 / 0.2);
	}
	.mv-tick {
		inset-inline-end: 6px;
		inline-size: 7px;
		block-size: 1px;
		background: rgb(230 244 247 / 0.3);
	}
	.mv-everest {
		inline-size: 16px;
		border-block-start: 1px dashed var(--muted);
	}
	.mv-everest span {
		position: absolute;
		inset-inline-end: 20px;
		inset-block-start: -0.6em;
		font-size: 0.62rem;
		color: var(--muted);
	}
	.mv-at {
		inline-size: 16px;
		block-size: 2px;
		margin-block-start: -1px;
		background: #f2b84b;
	}
	@media (max-width: 699px) {
		.mv-depth {
			gap: 10px;
		}
		img {
			inline-size: 72px;
		}
		.mv-metres {
			font-size: 1.7rem;
		}
		.mv-under {
			font-size: 0.68rem;
		}
		.mv-everest span {
			display: none;
		}
	}
</style>
