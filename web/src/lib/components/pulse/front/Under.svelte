<!-- The tab "Under the surface": its months are asked for when it is first opened. -->
<script lang="ts">
	import { onMount, type Component } from 'svelte';
	import { figureFrames, underBundle, type EvidenceRecord } from '#lib/api.ts';
	import { under as words } from '#lib/strings/pulse-under.ts';
	import type { UnderData } from './under.ts';

	let data = $state.raw<UnderData | null>(null);
	let frames = $state.raw<Uint8Array | null>(null);
	let evidence = $state.raw<EvidenceRecord | null>(null);
	let failed = $state(false);
	let View = $state.raw<Component<{
		data: UnderData;
		frames: Uint8Array;
		evidence: EvidenceRecord;
	}> | null>(null);

	onMount(() => {
		const leave = new AbortController();
		const load = async () => {
			const drawing = import('./UnderView.svelte');
			const answer = await underBundle(leave.signal);
			const newest = answer.data.months.at(-1)!.month.slice(0, 4);
			frames = await figureFrames('sea-under', newest, answer.rev, leave.signal);
			const { grid, months } = answer.data;
			if (frames.length !== months.length * grid.depth.length * grid.lon.length) {
				throw new Error('sea-under: frames of another size');
			}
			View = (await drawing).default;
			evidence = answer.evidence[0];
			data = answer.data;
		};
		load().catch(() => {
			if (!leave.signal.aborted) failed = true;
		});
		return () => leave.abort();
	});
</script>

{#if View && data && frames && evidence}
	<View {data} {frames} {evidence} />
{:else}
	<p class="wait" role="status">{failed ? words.failed : words.loading}</p>
{/if}

<style>
	/* The height the months take at each width, so that the page below does not jump. */
	.wait {
		min-block-size: 53rem;
		margin: 0;
		padding-block-start: 14px;
		box-sizing: border-box;
		color: var(--muted);
	}
	@media (max-width: 1199px) {
		.wait {
			min-block-size: 58rem;
		}
	}
	@media (max-width: 899px) {
		.wait {
			min-block-size: 65rem;
		}
	}
	@media (max-width: 599px) {
		.wait {
			min-block-size: 84rem;
		}
	}
</style>
