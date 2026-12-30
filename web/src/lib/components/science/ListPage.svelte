<!-- The reading list and the watch list: a shelf for each section, the works standing on a thin line.
Choosing one opens its text beside the shelf, or under it where there is no room. One stands open at a
time, under an address of its own. Without script every text is there to read. -->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { replaceState } from '$app/navigation';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { listAddress } from '#lib/address.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import type { ListView } from '#lib/server/lists.ts';
	import { lists as words, science } from '#lib/strings/index.ts';

	let { list, data }: { list: 'reading' | 'watching'; data: ListView } = $props();

	const text = $derived(words[list]);
	const other = $derived(list === 'reading' ? 'watching' : 'reading');
	const ids = $derived(data.sections.flatMap((section) => section.entries.map((one) => one.id)));

	// Two short shelves that follow one another share a line where there is room.
	const rows = $derived.by(() => {
		const made: ListView['sections'][] = [];
		for (const section of data.sections) {
			const last = made.at(-1);
			const short = section.entries.length <= 2;
			if (short && last?.length === 1 && last[0].entries.length <= 2) last.push(section);
			else made.push([section]);
		}
		return made;
	});

	let open = $state('');

	function fromAddress() {
		const id = location.hash.slice(1);
		open = ids.includes(id) ? id : '';
	}

	onMount(async () => {
		fromAddress();
		await tick();
		if (open) document.getElementById(open)?.scrollIntoView({ block: 'start' });
	});

	async function choose(event: MouseEvent, id: string) {
		if (event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		open = open === id ? '' : id;
		replaceState(open ? `#${open}` : location.pathname + location.search, {});
		await tick();
		if (open) document.getElementById(`${open}-text`)?.scrollIntoView({ block: 'nearest' });
	}

	function keys(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		document.getElementById(open)?.querySelector('a')?.focus();
		open = '';
		replaceState(location.pathname + location.search, {});
	}

	// The arrows walk along a shelf.
	function walk(event: KeyboardEvent) {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		if (!step) return;
		const shelf = event.currentTarget as HTMLElement;
		const links = [...shelf.querySelectorAll('a')];
		const next = links[links.indexOf(event.target as HTMLAnchorElement) + step];
		if (!next) return;
		event.preventDefault();
		next.focus();
		next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	// The text stands beside its shelf where 400px are left for it, so that nothing below moves.
	function room(row: HTMLElement) {
		const shelf = row.querySelector('ul')!;
		const measure = () => {
			const left = row.clientWidth - shelf.offsetWidth - 40;
			const beside = left >= 400 && shelf.offsetHeight < 400;
			row.classList.toggle('beside', beside);
			row.style.setProperty('--shelf', `${shelf.offsetWidth + 40}px`);
		};
		const watched = new ResizeObserver(measure);
		watched.observe(row);
		return () => watched.disconnect();
	}
</script>

<svelte:window onhashchange={fromAddress} onkeydown={keys} />

<PageHead title={text.title} description={text.line} />

<main class="atlas sci lists" data-reg="2">
	<p class="crumb"><a href="/science">{science.name}</a> / {text.name}</p>
	<header class="top">
		<h1>{text.name}</h1>
		<p>{text.line}</p>
	</header>

	{#if !data.sections.length}
		<p>{words.empty}</p>
	{/if}

	{#each rows as row, r (r)}
		<div class={['band', row.length > 1 && 'pair']}>
			{#each row as section (section.id)}
				<section id={section.id} aria-labelledby="{section.id}-h">
					<div class="head">
						<h2 id="{section.id}-h">{section.title}</h2>
						<p>{section.line}</p>
					</div>
					<div class="row" {@attach room}>
						<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
						<ul role="list" onkeydown={walk}>
							{#each section.entries as entry (entry.id)}
								<li id={entry.id} class={[entry.form ?? 'book', open === entry.id && 'open']}>
									<a
										href="#{entry.id}"
										aria-expanded={open === entry.id}
										aria-controls="{entry.id}-text"
										onclick={(event) => choose(event, entry.id)}
									>
										<span class="stand">
											{#if entry.cover}
												<img
													class="thing"
													src={entry.cover}
													alt=""
													{...imageAttrs(entry.cover, '220px')}
												/>
											{:else}
												<span class="thing binding" data-binding={entry.cloth}>
													<span class="on-it">{entry.short}</span>
													<span class="by-it">{entry.maker}</span>
												</span>
											{/if}
										</span>
										<span class="name">{entry.short}</span>
										<span class="maker">{entry.maker}</span>
										{#if entry.form === 'still'}<span class="maker">{words.still}</span>{/if}
									</a>
								</li>
							{/each}
						</ul>
						<div class="texts">
							{#each section.entries as entry (entry.id)}
								<article id="{entry.id}-text" class={['text', open === entry.id && 'open']}>
									<h3>{entry.title}</h3>
									<p class="facts mono">{[entry.by, ...entry.facts].join(' · ')}</p>
									<p class="about">{entry.about}</p>
									<p class="go">
										<a href={entry.url} rel="external noopener">
											{entry.link}<span class="vh">: {entry.title}</span> ↗
										</a>
										{#if entry.also}
											<a href={entry.also.url} rel="external noopener">{entry.also.link} ↗</a>
										{/if}
										{#if entry.access}<span class="access">{entry.access}</span>{/if}
									</p>
									{#if entry.goes.length}
										<p class="goes">
											{words.goes}
											{#each entry.goes as link, k (link.href)}
												<a href={link.href}>{link.label}</a>{k < entry.goes.length - 1 ? ', ' : ''}
											{/each}
										</p>
									{/if}
								</article>
							{/each}
						</div>
					</div>
				</section>
			{/each}
		</div>
	{/each}

	<footer class="end">
		<p>{words.from} <a href="/library">{words.library}</a>.</p>
		<p>{words.pictures} <a href="/credits#covers">{words.rights}</a></p>
		<p>{words.also} <a href={listAddress(other)}>{words[other].name.toLowerCase()}</a>.</p>
		{#if data.sections.length}
			<p>{data.reviewed ? science.reviewed(data.reviewed) : science.unreviewed}</p>
		{/if}
	</footer>
</main>

<style>
	:global(main.atlas.sci.lists) {
		max-width: 1200px;
	}
	.top h1 {
		margin: 16px 0 0;
		font-size: clamp(2.25rem, 4.4vw, 3.25rem);
	}
	.top p {
		max-width: 74ch;
		margin: 6px 0 0;
		color: #c9d9e0;
	}
	.pair {
		display: flex;
		flex-wrap: wrap;
		column-gap: 64px;
	}
	/* Each of a pair keeps its half, whatever stands open in it. */
	.pair > section {
		flex: 1 1 360px;
		min-width: 0;
	}
	section {
		margin-top: 34px;
		scroll-margin-top: 16px;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 16px;
		margin-bottom: 6px;
	}
	h2 {
		margin: 0;
		font-size: 1.4rem;
	}
	.head p {
		margin: 0;
		color: var(--muted);
		font-size: 0.9rem;
	}
	.row {
		--high: 200px;
		--line: calc(var(--high) + 12px);
		--deep: calc(var(--line) + 84px);
		position: relative;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		column-gap: 36px;
		width: max-content;
		max-width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		/* One thin line under each row of covers. */
		background: repeating-linear-gradient(
			transparent 0 var(--line),
			rgba(230, 244, 247, 0.3) var(--line) calc(var(--line) + 1px),
			transparent calc(var(--line) + 1px) var(--deep)
		);
	}
	li {
		width: 134px;
		height: var(--deep);
		scroll-margin-top: 16px;
		scroll-snap-align: start;
	}
	li.still {
		width: 220px;
	}
	li.square {
		width: 140px;
	}
	li > a {
		display: block;
		color: var(--ink);
		text-decoration: none;
	}
	.stand {
		display: flex;
		align-items: flex-end;
		height: var(--line);
		margin-bottom: 8px;
	}
	.thing {
		display: block;
		width: 100%;
		height: auto;
		max-height: var(--high);
		object-fit: contain;
		object-position: left bottom;
		border-radius: 1px 3px 3px 1px;
		transition: transform 0.18s ease;
	}
	img.thing {
		filter: drop-shadow(0 8px 10px rgba(0, 0, 0, 0.4));
	}
	.poster img.thing {
		height: var(--high);
		object-fit: cover;
		object-position: center;
	}
	.still img.thing {
		aspect-ratio: 16 / 9;
		object-fit: cover;
		object-position: center;
	}
	.square img.thing {
		aspect-ratio: 1;
		object-fit: cover;
		object-position: center;
	}
	.open .thing,
	li > a:focus-visible .thing {
		transform: translateY(-10px);
	}
	.open .name {
		color: var(--link);
	}
	.binding {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: var(--high);
		padding: 12px 12px 12px 16px;
		overflow: hidden;
		box-shadow:
			inset 6px 0 0 rgba(0, 0, 0, 0.22),
			0 8px 16px rgba(0, 0, 0, 0.4);
	}
	.still .binding {
		height: 124px;
	}
	.square .binding {
		height: 140px;
	}
	.binding[data-binding='0'] {
		background: #21424d;
	}
	.binding[data-binding='1'] {
		background: #4a3b33;
	}
	.binding[data-binding='2'] {
		background: #2f4238;
	}
	.binding[data-binding='3'] {
		background: #3a3550;
	}
	.binding[data-binding='4'] {
		background: #5a4326;
	}
	.binding[data-binding='5'] {
		background: #47303a;
	}
	.on-it {
		color: #f1ead9;
		font-family: var(--display-font);
		font-weight: 300;
		line-height: 1.15;
		hyphens: auto;
	}
	.by-it {
		color: #cfc6b2;
		font-size: 0.7rem;
		line-height: 1.25;
	}
	.name,
	.maker {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		font-size: 0.82rem;
		line-height: 1.3;
	}
	.maker {
		-webkit-line-clamp: 1;
		line-clamp: 1;
		color: var(--muted);
		font-size: 0.75rem;
	}
	.text {
		max-width: 68ch;
		margin: 8px 0 12px;
		border-left: 2px solid var(--accent);
		padding: 2px 0 2px 20px;
	}
	.text p {
		margin: 6px 0 0;
	}
	h3 {
		margin: 0;
		font-size: 1.45rem;
		line-height: 1.2;
	}
	.facts {
		color: var(--muted);
		font-size: 0.72rem;
	}
	.about {
		color: #d7e3ea;
		font-size: 0.95rem;
		line-height: 1.5;
	}
	.go a {
		display: inline-block;
		min-height: 28px;
		margin-right: 16px;
	}
	.access,
	.goes {
		color: var(--muted);
		font-size: 0.85rem;
	}
	/* Beside its shelf the text takes the shelf's own height and no more. */
	.row:global(.beside) .texts {
		position: absolute;
		inset: 12px 0 auto var(--shelf);
		height: var(--deep);
		overflow-y: auto;
	}
	.row:global(.beside) .text {
		margin-top: 0;
	}
	/* Where script runs, a text shows when its work is chosen. */
	@media (scripting: enabled) {
		.text:not(.open) {
			display: none;
		}
	}
	@media (scripting: none) {
		.row:global(.beside) .texts {
			position: static;
		}
	}
	.end {
		margin-top: 48px;
		border-top: 1px solid var(--rule);
		padding-top: 12px;
		color: var(--muted);
		font-size: 0.85rem;
	}
	.end p {
		max-width: 90ch;
		margin: 4px 0;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	@media (max-width: 1023px) {
		.row {
			--high: 160px;
		}
		/* A shelf scrolls within itself; the next work shows cut, as the sign that there is more. */
		ul {
			flex-wrap: nowrap;
			width: auto;
			column-gap: 24px;
			padding: 0 4px;
			margin-inline: -4px;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: 4px;
			scrollbar-width: none;
			background-origin: content-box;
			background-clip: content-box;
		}
		li {
			flex: none;
			width: 116px;
		}
		li.still {
			width: 196px;
		}
		li.square {
			width: 128px;
		}
		.still .binding {
			height: 110px;
		}
		.square .binding {
			height: 128px;
		}
	}
	@media (max-width: 959px) {
		.go a,
		.end a {
			padding-block: 12px;
			display: inline-block;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.thing {
			transition: none;
		}
		.open .thing,
		li > a:focus-visible .thing {
			transform: none;
		}
	}
	@media print {
		ul {
			display: none;
		}
		.text {
			display: block !important;
		}
	}
</style>
