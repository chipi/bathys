<script lang="ts">
	import { onMount } from 'svelte';
	import { setVisitsCounted, visitsCounted } from '#lib/report/visits.ts';
	import { visitChoice as words } from '#lib/strings/privacy.ts';

	// Drawn in the browser only: the choice is this browser's.
	let counted = $state<boolean | null | undefined>();

	onMount(() => {
		counted = visitsCounted();
	});

	function choose(value: boolean) {
		counted = setVisitsCounted(value) ? value : null;
	}
</script>

{#if counted !== undefined}
	<p class="pv-sum" role="status">
		{counted === null ? words.cannot : counted ? words.counted : words.notCounted}
	</p>
	{#if counted !== null}
		<p>
			<button type="button" onclick={() => choose(!counted)}>
				{counted ? words.stop : words.resume}
			</button>
		</p>
	{/if}
{/if}

<style>
	button {
		min-height: 44px;
		padding: 0 18px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl);
		background: transparent;
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}
</style>
