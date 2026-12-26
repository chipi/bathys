<!-- Where a block has no evidence drawer: the dataset's short name, and one press away its citation,
     licence and source file (UXS-003). -->
<script lang="ts">
	import type { Evidence } from '#lib/api.ts';
	import { live as words } from '#lib/strings/index.ts';

	type Record = Evidence & { dataset_id: string; file_name?: string };

	// `named`: the block already prints the short name, so the summary does not repeat it.
	let { records, named = false }: { records: Record[]; named?: boolean } = $props();

	// One entry per dataset and file.
	const each = $derived([...new Map(records.map((r) => [r.source_url, r])).values()]);
	const names = $derived([...new Set(records.map((r) => r.dataset_id))].join(' · '));
	const texts = $derived([...new Map(records.map((r) => [r.dataset_id, r])).values()]);
</script>

<details class="cite">
	<summary>
		{#if named}
			{words.citationShown}
		{:else}
			{names}<span class="vh">: {words.citation}</span>
		{/if}
	</summary>
	{#each texts as record (record.dataset_id)}
		<p>{record.credit_text}</p>
		<p>{words.licence(record.licence)}</p>
	{/each}
	{#each each as record (record.source_url)}
		<p>
			<a href={record.source_url} target="_blank" rel="noopener noreferrer external"
				>{words.provider}{record.file_name ? `: ${record.file_name}` : ''}</a
			>
		</p>
	{/each}
</details>

<style>
	.cite {
		font: 400 0.75rem/1.45 var(--mono-font);
		color: var(--muted);
		overflow-wrap: anywhere;
	}
	summary {
		display: list-item;
		min-block-size: 44px;
		padding-block: 12px;
		cursor: pointer;
	}
	p {
		margin: 0 0 6px;
	}
	a {
		color: inherit;
	}
</style>
