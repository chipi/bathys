<!-- Plain underlined words, the chosen one ruled in the accent. -->
<script lang="ts" generics="Value extends string">
	let {
		name,
		tabs,
		chosen,
		onchoose
	}: {
		name: string;
		tabs: { value: Value; label: string }[];
		chosen: Value;
		onchoose: (value: Value) => void;
	} = $props();
</script>

<div class="tabs" role="group" aria-label={name}>
	{#each tabs as tab (tab.value)}
		<button type="button" aria-pressed={tab.value === chosen} onclick={() => onchoose(tab.value)}
			>{tab.label}</button
		>
	{/each}
</div>

<style>
	.tabs {
		display: flex;
		flex-wrap: wrap;
		column-gap: 24px;
	}
	button {
		min-block-size: 44px;
		min-inline-size: 44px;
		padding: 0;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: var(--muted);
		font: inherit;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		border-block-end-color: var(--accent);
		color: var(--ink);
	}
</style>
