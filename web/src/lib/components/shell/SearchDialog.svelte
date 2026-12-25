<script lang="ts">
	import { tick } from 'svelte';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
	import { loader, type Names } from '#lib/search/load.ts';
	import { grouped, match, type Hit, type Vocabulary } from '#lib/search/match.ts';
	import { snippet } from '#lib/search/snippet.ts';
	import type { Group } from '#lib/search/types.ts';
	import { search as words } from '#lib/strings/search.ts';

	// How many results a group shows before it offers the rest.
	const FEW = 4;
	const DOTS: Partial<Record<Group, string>> = {
		place: 'k-place',
		journey: 'k-exp',
		species: 'k-species',
		asset: 'k-vessel',
		mission: 'k-exp',
		organization: 'k-vessel',
		science: 'k-place'
	};

	let { open = $bindable(false) }: { open?: boolean } = $props();

	const index = loader();
	let dialog = $state<HTMLDialogElement>();
	let input = $state<HTMLInputElement>();
	let query = $state('');
	let names = $state.raw<Names>();
	let text = $state.raw<Vocabulary>();
	let namesFailed = $state(false);
	let textFailed = $state(false);
	let selected = $state('');
	const expanded = new SvelteSet<Group>();
	const passages = new SvelteMap<string, string[]>();
	let fetching = false;

	async function load() {
		if (fetching || (names && text)) return;
		fetching = true;
		namesFailed = textFailed = false;
		try {
			names ??= await index.names();
		} catch {
			namesFailed = true;
		}
		if (names) {
			try {
				text = await index.words(names.words);
			} catch {
				textFailed = true;
			}
		}
		fetching = false;
	}

	const asked = $derived(query.trim());
	const groups = $derived(
		names && asked
			? grouped(match(names.made, text, asked)).map(({ group, hits }) => {
					const shown = expanded.has(group) ? hits : hits.slice(0, FEW);
					return { group, shown, rest: hits.length - shown.length, all: hits.length };
				})
			: []
	);
	const total = $derived(groups.reduce((sum, group) => sum + group.all, 0));
	const keys = $derived(
		groups.flatMap(({ group, shown, rest }) => [
			...shown.map((hit) => hit.record.h),
			...(rest ? [`more:${group}`] : [])
		])
	);
	// A choice stays with its result while the text results arrive around it.
	const current = $derived(keys.includes(selected) ? selected : (keys[0] ?? ''));
	const optionId = (key: string) => `gs-o${keys.indexOf(key)}`;
	const waiting = $derived(!!names && !text && !textFailed);

	// Passages are fetched for results that are shown, once the typing pauses.
	$effect(() => {
		const wanted = groups
			.flatMap(({ shown }) => shown)
			.filter((hit) => hit.passage !== undefined && !passages.has(hit.record.p))
			.map((hit) => hit.record.p);
		if (!wanted.length) return;
		const timer = setTimeout(() => {
			for (const file of wanted) {
				index.passages(file).then(
					(found) => passages.set(file, found),
					// A result without its passage stands without a snippet.
					() => {}
				);
			}
		}, 250);
		return () => clearTimeout(timer);
	});

	// Apart from the groups: a passage that arrives must not ask for passages again.
	const listed = $derived(
		groups.map((found) => ({
			...found,
			shown: found.shown.map((hit) => ({ hit, pieces: piecesOf(hit) }))
		}))
	);

	function piecesOf(hit: Hit) {
		const passage =
			hit.passage === undefined ? undefined : passages.get(hit.record.p)?.[hit.passage];
		return passage ? snippet(passage, asked) : [];
	}

	$effect(() => {
		if (!open || !dialog || dialog.open) return;
		dialog.showModal();
		input?.select();
		load();
	});

	// The close event comes a frame late, and an opening asked for in between would be lost.
	function shut() {
		dialog?.close();
		open = false;
	}

	function onKey(e: KeyboardEvent) {
		const command = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
		const slash = e.key === '/' && !(e.target as Element).closest('input, textarea, select');
		if (!command && !slash) return;
		e.preventDefault();
		open = true;
	}

	async function onDialogKey(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			// A search field would otherwise spend the key on clearing itself.
			e.preventDefault();
			shut();
			return;
		}
		if (e.target !== input || e.isComposing) return;
		if (e.key === 'Enter') {
			e.preventDefault();
			if (current) document.getElementById(optionId(current))?.click();
			return;
		}
		if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || !keys.length) return;
		e.preventDefault();
		const step = e.key === 'ArrowDown' ? 1 : -1;
		selected = keys[(keys.indexOf(current) + step + keys.length) % keys.length];
		await tick();
		document.getElementById(optionId(current))?.scrollIntoView({ block: 'nearest' });
	}

	function onInput() {
		selected = '';
		expanded.clear();
	}

	async function showAll(group: Group, first: number) {
		expanded.add(group);
		await tick();
		selected = keys[first];
		input?.focus();
	}

	function onFollow(e: MouseEvent) {
		if (!e.metaKey && !e.ctrlKey && !e.shiftKey) shut();
	}

	function onBackdrop(e: MouseEvent) {
		if (e.target === dialog) shut();
	}
</script>

<svelte:document onkeydown={onKey} />

<dialog
	class="gsearch"
	aria-label={words.name}
	bind:this={dialog}
	onclose={() => (open = !!dialog?.open)}
	onclick={onBackdrop}
	onkeydown={onDialogKey}
>
	<div class="gs-box" role="search">
		<label class="vh" for="gs-q">{words.name}</label>
		<input
			id="gs-q"
			type="search"
			role="combobox"
			aria-controls="gs-list"
			aria-expanded={keys.length > 0}
			aria-autocomplete="list"
			aria-activedescendant={current ? optionId(current) : undefined}
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			enterkeyhint="search"
			placeholder={words.placeholder}
			bind:this={input}
			bind:value={query}
			oninput={onInput}
		/>
		<button type="button" class="shut" aria-label={words.close} onclick={shut}>
			<kbd class="gs-esc">{words.escape}</kbd>
		</button>
	</div>
	<div class="gs-results">
		{#if namesFailed}
			<p class="gs-empty" role="alert">{words.unavailable}</p>
			<button type="button" class="retry" onclick={load}>{words.retry}</button>
		{:else if !names}
			<p class="gs-empty" role="status">{words.loading}</p>
		{:else if !asked}
			<p class="gs-empty">{words.hint}</p>
		{:else if !total && !waiting}
			<p class="gs-empty">{words.nothing(asked)}</p>
		{/if}
		<div id="gs-list" role="listbox" aria-label={words.results}>
			{#each listed as { group, shown, rest, all } (group)}
				<div role="group" aria-labelledby="gs-g-{group}">
					<h3 class="gs-kind" id="gs-g-{group}" role="presentation">{words.groups[group]}</h3>
					{#each shown as { hit, pieces } (hit.record.h)}
						<a
							class="gs-hit"
							role="option"
							tabindex="-1"
							id={optionId(hit.record.h)}
							href={hit.record.h}
							aria-selected={current === hit.record.h}
							onclick={onFollow}
						>
							<span class={['gs-n', DOTS[group] && ['chip', DOTS[group]]]}>{hit.record.t}</span>
							<span class="gs-d">{hit.record.l}</span>
							{#if pieces.length}
								<span class="gs-s">
									{#each pieces as piece, i (i)}{#if piece.mark}<mark>{piece.text}</mark
											>{:else}{piece.text}{/if}{/each}
								</span>
							{/if}
						</a>
					{/each}
					{#if rest}
						<button
							type="button"
							class="gs-hit more"
							role="option"
							tabindex="-1"
							id={optionId(`more:${group}`)}
							aria-selected={current === `more:${group}`}
							onclick={() => showAll(group, keys.indexOf(`more:${group}`))}
						>
							{words.more(all - shown.length, words.groups[group])}
						</button>
					{/if}
				</div>
			{/each}
		</div>
		{#if asked && waiting}
			<p class="gs-empty" role="status">{words.searching}</p>
		{:else if asked && textFailed}
			<p class="gs-empty" role="alert">{words.namesOnly}</p>
			<button type="button" class="retry" onclick={load}>{words.retry}</button>
		{/if}
	</div>
	<p class="vh" role="status">{asked && names && !waiting ? words.found(total) : ''}</p>
	<p class="gs-foot stamp">{words.keys}</p>
</dialog>

<style>
	.shut {
		min-width: 44px;
		min-height: 44px;
		margin: -9px -8px -9px 0;
		padding: 0;
		background: none;
		border: 0;
		cursor: pointer;
	}
	.gs-results {
		max-height: calc(min(78vh, 720px) - 118px);
	}
	.gs-hit {
		min-height: 44px;
	}
	.gs-n {
		justify-self: start;
	}
	.gs-s {
		font-size: 0.82rem;
		color: var(--muted);
		overflow-wrap: anywhere;
	}
	.gs-s mark {
		background: none;
		color: var(--ink);
		font-weight: 600;
	}
	.more {
		width: 100%;
		background: none;
		border: 0;
		font: inherit;
		font-size: 0.82rem;
		color: var(--link);
		text-align: left;
		align-content: center;
		cursor: pointer;
	}
	.more[aria-selected='true'] {
		background: rgba(242, 184, 75, 0.1);
	}
	.retry {
		min-height: 44px;
		margin: 0 10px 10px;
		padding: 0 16px;
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 999px);
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}
	/* RFC-012 §4: on a phone the dialog takes the whole screen, the field above the keyboard. */
	@media (max-width: 599px) {
		.gsearch[open] {
			display: flex;
			flex-direction: column;
		}
		.gsearch {
			width: 100%;
			max-width: 100%;
			height: 100dvh;
			max-height: 100dvh;
			margin: 0;
			border: 0;
			border-radius: 0;
		}
		.gs-results {
			flex: 1;
			max-height: none;
		}
	}
</style>
