<script lang="ts">
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		name: string;
		still?: { src: string; alt: string; credit: string };
	}

	let { name, still }: Props = $props();
</script>

<div class="mv-stage" data-state="still">
	<figure aria-label={words.stageLabel(name)}>
		{#if still}
			<img class="mv-still" src={still.src} alt={still.alt} />
		{/if}
	</figure>
</div>
{#if still}<p class="stamp mv-credit">{still.credit}</p>{/if}

<style>
	.mv-stage {
		position: relative;
		block-size: min(72vh, 46rem);
		border-radius: var(--radius-img);
		overflow: hidden;
		background: radial-gradient(120% 90% at 50% 38%, #2b2f35 0%, #17191e 55%, #0c0d10 100%);
	}
	figure {
		margin: 0;
		block-size: 100%;
	}
	.mv-still {
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}
	.mv-credit {
		margin-block: 6px 0;
		color: var(--muted);
		font-size: 0.75rem;
	}
	@media (max-width: 899px) {
		.mv-stage {
			block-size: 60vh;
		}
		/* The still is wide: on a narrow screen it keeps a wide frame, so the craft is not cut. */
		.mv-stage[data-state='still'] {
			block-size: auto;
			aspect-ratio: 4 / 3;
		}
	}
</style>
