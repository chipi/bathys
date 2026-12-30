<script lang="ts">
	import type { Snippet } from 'svelte';
	import { atlas } from '#lib/strings/index.ts';
	import { FIELDS, nameOf, options, type Field, type Picked } from './filter.ts';
	import type { CardData } from './types.ts';

	interface Props {
		cards: CardData[];
		picked: Picked;
		noun: string;
		onpick: (picked: Picked) => void;
		// The kind tiles, which fold away with the other filters on a phone.
		children: Snippet;
	}

	let { cards, picked, noun, onpick, children }: Props = $props();

	const words = atlas.filter;
	// Kind is chosen by the tiles.
	const selects = $derived(
		FIELDS.filter((field) => field !== 'kind')
			.map((field) => ({ field, found: options(cards, picked, field) }))
			.filter(({ found }) => found.length)
	);
	const chips = $derived(
		(['q', ...FIELDS] as const).flatMap((field) => {
			const value = picked[field];
			if (!value) return [];
			const name = field === 'q' ? words.quoted(value) : nameOf(cards, field, value);
			return { field, name };
		})
	);
	const chosen = $derived(chips.filter((chip) => chip.field !== 'q').length);

	let unfolded = $state(false);
	let input = $state<HTMLInputElement>();

	const set = (field: Field | 'q', value: string) =>
		onpick({ ...picked, [field]: value || undefined });

	// A chip leaves the page as it is pressed: the focus goes to the field, not to nowhere.
	function remove(field: Field | 'q') {
		set(field, '');
		input?.focus({ preventScroll: true });
	}

	function clear() {
		onpick({});
		input?.focus({ preventScroll: true });
	}
</script>

<search class={['cat-filter', unfolded && 'unfolded']} aria-label={words.label}>
	<div class="row">
		<input
			bind:this={input}
			type="search"
			aria-label={words.search(noun)}
			placeholder={words.hint}
			autocomplete="off"
			spellcheck="false"
			value={picked.q ?? ''}
			oninput={(e) => set('q', e.currentTarget.value)}
		/>
		<button
			type="button"
			class="more"
			aria-expanded={unfolded}
			onclick={() => (unfolded = !unfolded)}
		>
			{chosen ? words.moreWith(chosen) : words.more}
		</button>
		<div class="selects fold">
			{#each selects as { field, found } (field)}
				<select
					aria-label={words.fields[field]}
					value={picked[field] ?? ''}
					onchange={(e) => set(field, e.currentTarget.value)}
				>
					<option value="">{words.any[field]}</option>
					{#each found as { key, name } (key)}
						<option value={key}>{name}</option>
					{/each}
				</select>
			{/each}
		</div>
	</div>
	<div class="fold">{@render children()}</div>
	{#if chips.length}
		<ul class="chips" aria-label={words.chosen}>
			{#each chips as { field, name } (field)}
				<li>
					<button type="button" aria-label={words.remove(name)} onclick={() => remove(field)}>
						{name} <span aria-hidden="true">×</span>
					</button>
				</li>
			{/each}
			<li><button type="button" class="clear" onclick={clear}>{words.clear}</button></li>
		</ul>
	{/if}
</search>

<style>
	.cat-filter {
		display: block;
		margin: 20px 0 14px;
	}
	.row,
	.selects,
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	input,
	select,
	button {
		min-height: 44px;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: #0a1a2a;
		color: var(--ink);
		font: 0.9rem var(--text-font);
		padding: 0 12px;
	}
	input {
		flex: 1 1 260px;
		min-width: 0;
	}
	select {
		max-width: 100%;
	}
	button {
		cursor: pointer;
	}
	:is(input, select, button):focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.more {
		display: none;
	}
	.chips {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chips button {
		border-radius: 999px;
		border-color: var(--accent);
	}
	.chips .clear {
		border-color: transparent;
		text-decoration: underline;
	}
	.fold :global(.cat-tiles) {
		margin: 12px 0;
	}
	/* One row of tiles on a wide screen, however many kinds there are, so the cards stay in sight. */
	@media (min-width: 1000px) {
		.fold :global(.cat-tiles) {
			grid-template-columns: repeat(auto-fill, minmax(9.375rem, 1fr));
		}
	}
	@media (max-width: 599px) {
		.cat-filter {
			margin-top: 14px;
		}
		input {
			flex-basis: 0;
		}
		.more {
			display: block;
		}
		.fold {
			display: none;
		}
		.unfolded .fold {
			display: block;
		}
		.unfolded .selects {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			flex-basis: 100%;
		}
		.selects select {
			width: 100%;
		}
		.chips {
			margin-top: 8px;
		}
	}
	/* With scripts off nothing would answer: the whole list stands without the section. */
	@media (scripting: none) {
		.cat-filter {
			display: none;
		}
	}
</style>
