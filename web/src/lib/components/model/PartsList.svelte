<script lang="ts">
	import type { PartView } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		systems: { name: string; parts: PartView[] }[];
		selected?: string | null;
		// Set once the model is drawn: only then can a part be shown on it.
		onshow?: (id: string) => void;
	}

	let { systems, selected = null, onshow }: Props = $props();

	// Opens the chosen part's system and never closes one the reader opened.
	const openFor = (holds: boolean) => (node: HTMLDetailsElement) => {
		if (holds) node.open = true;
	};
</script>

<section class="mv-parts" aria-labelledby="parts-heading">
	<h2 id="parts-heading">{words.parts.heading}</h2>
	{#each systems as system (system.name)}
		<details class="mv-system" {@attach openFor(system.parts.some((part) => part.id === selected))}>
			<summary>{words.parts.system(system.name, system.parts.length)}</summary>
			<ul>
				{#each system.parts as part (part.id)}
					<li id="part-{part.id}" class={{ chosen: part.id === selected }}>
						<h3>
							{part.count > 1 ? words.parts.counted(part.name, part.count) : part.name}
						</h3>
						<p class="mv-meta">
							<span class="mv-conf c-{part.confidence}"
								>{part.how ?? words.confidence[part.confidence]}</span
							>
							<span>{part.size}</span>
							{#if !part.modelled}<span>{words.parts.notDrawn}</span>{/if}
						</p>
						<p>{part.does}</p>
						{#if part.listSources}
							<p class="stamp">{words.parts.sources}: {part.listSources}</p>
						{/if}
						{#if onshow && part.modelled}
							<button
								type="button"
								aria-current={part.id === selected}
								aria-label={words.parts.showName(part.name)}
								onclick={() => onshow(part.id)}
							>
								{words.parts.show}
							</button>
						{/if}
					</li>
				{/each}
			</ul>
		</details>
	{/each}
</section>

<style>
	h2 {
		margin-block: 0 12px;
	}
	.mv-system {
		border-block-start: 1px solid var(--rule);
	}
	summary {
		cursor: pointer;
		padding-block: 12px;
		min-block-size: 44px;
		font-weight: 600;
	}
	ul {
		list-style: none;
		margin: 0 0 16px;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(19rem, 100%), 1fr));
		gap: 12px;
	}
	li {
		border: 1px solid var(--rule);
		border-radius: 12px;
		padding: 12px 14px;
		background: var(--field);
	}
	li.chosen {
		border-color: var(--accent);
	}
	h3 {
		font-size: 1.05rem;
		margin-block-end: 4px;
	}
	p {
		margin: 0 0 6px;
		font-size: 0.9rem;
	}
	.mv-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
		color: var(--muted);
		font-size: 0.8rem;
	}
	.mv-conf::before {
		content: '';
		display: inline-block;
		inline-size: 8px;
		block-size: 8px;
		margin-inline-end: 6px;
		border-radius: 50%;
		background: var(--conf);
	}
	.c-measured {
		--conf: #2fbf9f;
	}
	.c-maker {
		--conf: #9b7bea;
	}
	.c-drawn {
		--conf: #5b86f5;
	}
	.c-seen {
		--conf: #f2b12e;
	}
	.c-unknown {
		--conf: #e2468f;
	}
	.stamp {
		color: var(--muted);
		font-size: 0.72rem;
		overflow-wrap: anywhere;
	}
	button {
		font: inherit;
		font-size: 0.8rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl);
		padding: 6px 10px;
		min-block-size: 36px;
		cursor: pointer;
	}
	button[aria-current='true'] {
		border-color: var(--accent);
		color: var(--accent);
	}
</style>
