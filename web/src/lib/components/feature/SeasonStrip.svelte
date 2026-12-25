<script lang="ts">
	import { onMount } from 'svelte';
	import { feature } from '#lib/strings/index.ts';
	import { isTravel, runs } from './season.ts';

	interface Props {
		phases: [string, string, number[]][];
		months: Record<string, string>;
		month?: number;
	}

	let { phases, months, month = $bindable() }: Props = $props();

	const chosen = $derived(month ?? Number(Object.keys(months)[0] ?? 1));
	// The page is built ahead of the day it is read, so today's month is taken in the browser.
	onMount(() => {
		const now = new Date().getMonth() + 1;
		if (months[now]) month = now;
	});
</script>

<div class="ft-sbar">
	<p class="ft-label">{feature.year}</p>
	<div class="ft-months" role="group" aria-label={feature.month}>
		{#each feature.months as name, k (name)}
			<button type="button" aria-pressed={chosen === k + 1} onclick={() => (month = k + 1)}>
				{name}
			</button>
		{/each}
	</div>
	<div class="sb-rows">
		{#each phases as [name, colour, held], p (p)}
			<div class="sb-row">
				{#each runs(held) as [first, last], k (first)}
					<span
						class={['sb-band', isTravel(name) && 'go', chosen >= first && chosen <= last && 'lit']}
						style="--c:{colour};grid-column:{first} / {last + 1}">{k === 0 ? name : ''}</span
					>
				{/each}
			</div>
		{/each}
		<i class="sb-now" aria-hidden="true" style:left="calc({((chosen - 0.5) / 12) * 100}% - 1px)"
		></i>
	</div>
</div>
<p class="ft-mtext" aria-live="polite">
	<b>{feature.months[chosen - 1]}</b>
	{months[chosen] ?? feature.noRecord}
</p>
