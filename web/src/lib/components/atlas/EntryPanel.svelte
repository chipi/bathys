<script lang="ts">
	import Latin from '#lib/components/model/Latin.svelte';
	import { markLatin } from '#lib/latin.ts';
	import { inkOn } from './ink.ts';
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { getContext, onMount, type Snippet } from 'svelte';
	import { entryAddress } from '#lib/address.ts';
	import Cite from '#lib/components/ui/Cite.svelte';
	import LensButton from '#lib/components/shell/LensButton.svelte';
	import ShareButton from '#lib/components/shell/ShareButton.svelte';
	import { LENS, type LensSwitch } from '#lib/components/shell/lens.ts';
	import { pageHref } from '#lib/components/shell/links.ts';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { atlas, here, model } from '#lib/strings/index.ts';
	import { site } from '#lib/strings/site.ts';
	import DrawnTag from './DrawnTag.svelte';
	import FigureCard from '../interactive/FigureCard.svelte';
	import EntryMaps from './EntryMaps.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import LinkedEntries from './LinkedEntries.svelte';
	import Shot from './Shot.svelte';
	import VideoTile from './VideoTile.svelte';
	import type { EntryView, LinkGroup, Shot as Picture } from './types.ts';

	interface Props {
		entry: EntryView;
		links: LinkGroup[];
		pictures: Picture[];
		closeHref: string;
		headingLevel?: 1 | 2;
		onclose?: () => void;
		// The lines of a place, which come from a route at run time.
		timeline?: Snippet;
		// "Here today" of a place with a position, from a route at run time.
		today?: Snippet;
	}

	let {
		entry,
		links,
		pictures,
		closeHref,
		headingLevel = 1,
		onclose,
		timeline,
		today
	}: Props = $props();

	const words = atlas.panel;
	// Absent where no layout holds the Lens.
	const lens = getContext<LensSwitch | undefined>(LENS);
	// The `sizes` of a picture as wide as the panel.
	const wide = '(max-width: 599px) 100vw, 480px';
	const count = $derived(entry.missions.length + entry.looseMissions.length);
	const tabs = $derived(
		(
			[
				['overview', 0, true],
				['model', 0, !!entry.model],
				['story', 0, !!entry.story],
				['missions', count, count > 0],
				['timeline', 0, !!timeline],
				['pictures', pictures.length + (entry.video ? 1 : 0), true],
				['data', 0, true],
				['sources', 0, true]
			] as const
		).filter(([, , shown]) => shown)
	);

	type Tab = keyof typeof words.tabs;
	let tab = $state<Tab>('overview');
	// With scripts off every section stands, one under the other.
	let mounted = $state(false);
	let chosen = $state<number>();
	let panel = $state<HTMLElement>();
	onMount(() => {
		mounted = true;
	});

	const hero = $derived(chosen === undefined ? undefined : pictures[chosen]);
	const heroCredit = $derived(
		hero
			? {
					text: hero.title === entry.name ? hero.credit : `${hero.title} · ${hero.credit}`,
					source: hero.source,
					note: hero.note
				}
			: entry.frame?.type === 'picture'
				? { text: entry.frame.credit, source: entry.frame.source, note: entry.frame.note }
				: entry.frame?.type === 'art'
					? { text: undefined, source: undefined, note: undefined }
					: undefined
	);
	// The picture shown is not one of this entry's own, because it has none.
	const unpictured = $derived(
		!hero &&
			(entry.frame?.type === 'art' || (entry.frame?.type === 'picture' && !!entry.frame.standIn))
	);

	function show(index: number) {
		chosen = index;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		panel?.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
	}

	function onTabKey(e: KeyboardEvent) {
		const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!step) return;
		const next = (tabs.findIndex(([key]) => key === tab) + step + tabs.length) % tabs.length;
		tab = tabs[next][0];
		panel?.querySelector<HTMLElement>(`#tab-${tab}`)?.focus();
	}

	// The open panel holds the focus.
	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape' && !e.defaultPrevented) onclose?.();
		if (e.key !== 'Tab' || !panel) return;
		const stops = [...panel.querySelectorAll<HTMLElement>('a[href], button:not([tabindex="-1"])')];
		const inside = stops.filter((stop) => stop.offsetParent !== null);
		const at = inside.indexOf(document.activeElement as HTMLElement);
		const next = e.shiftKey
			? at <= 0
				? inside.length - 1
				: -1
			: at === inside.length - 1
				? 0
				: -1;
		if (next < 0) return;
		e.preventDefault();
		inside[next]?.focus();
	}

	const hidden = (key: Tab) => mounted && tab !== key;
</script>

<svelte:document onkeydown={onKey} />

<aside
	class="cat-panel"
	aria-label={atlas.kinds[entry.kind].one}
	bind:this={panel}
	data-sveltekit-replacestate
	data-sveltekit-reset="false"
>
	<div class="cp-head" style:--org={entry.colour} style:--org-ink={inkOn(entry.colour)}>
		<span class="cat-chips">
			{#if entry.operator}
				{#if !entry.operator.href || (entry.operator.id === entry.id && entry.kind === 'organization')}
					<span class="cat-org">{entry.operator.short}</span>
				{:else}
					<a class="cat-org cp-orglink" href={entry.operator.href} title={entry.operator.name}>
						{entry.operator.short}
					</a>
				{/if}
			{/if}
			{#if entry.status}
				<span class="cat-status s-{entry.status}">{atlas.status[entry.status]}</span>
			{/if}
			{#if entry.type}<span class="cat-kind">{entry.type}</span>{/if}
		</span>
		<span class="cp-tools">
			<ShareButton />
			{#if lens}<LensButton lensOn={lens.on} onLens={lens.toggle} />{/if}
		</span>
		<a class="cp-close" href={closeHref} aria-label={words.close}>×</a>
		<svelte:element this={headingLevel === 1 ? 'h1' : 'h2'} class="name"
			>{entry.name}</svelte:element
		>
		<p class="cp-curio">{entry.curio}</p>
	</div>

	{#if heroCredit}
		<figure class="cp-fig">
			{#if hero}
				<img
					class="cp-img"
					{...imageAttrs(hero.src, wide, true)}
					src={hero.src}
					alt={hero.alt}
					style:object-position={position(hero.focal)}
				/>
			{:else}
				<Shot
					frame={entry.frame}
					class="cp-img"
					colour={entry.colour}
					sizes={wide}
					priority
					described
				/>
			{/if}
			<figcaption class="stamp">
				{#if heroCredit.note}<span class="cp-note">{heroCredit.note}</span>{/if}
				{heroCredit.text}
				{#if unpictured}<Todo note="entryPicture" values={{ name: entry.name }} />{/if}
				{#if heroCredit.source}
					·
					<a href={heroCredit.source} target="_blank" rel="noopener noreferrer external">
						{words.original}
					</a>
				{/if}
			</figcaption>
		</figure>
	{/if}

	<div
		class="cp-tabs"
		role="tablist"
		aria-label={words.sectionsLabel}
		tabindex="-1"
		onkeydown={onTabKey}
	>
		{#each tabs as [key, n] (key)}
			<button
				type="button"
				role="tab"
				id="tab-{key}"
				aria-controls="section-{key}"
				aria-selected={tab === key}
				tabindex={tab === key ? 0 : -1}
				onclick={() => (tab = key)}
			>
				{words.tabs[key]}
				{#if n}<span class="cp-n">{n}</span>{/if}
			</button>
		{/each}
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
	<section
		id="section-overview"
		role="tabpanel"
		aria-labelledby="tab-overview"
		hidden={hidden('overview')}
	>
		{#if entry.dive}
			<p>
				<a class="btn primary" href={entry.dive} data-sveltekit-replacestate="false">
					{model.dive.open}
				</a>
			</p>
		{/if}
		{#if entry.visit}
			<p>
				<a class="btn primary" href={entry.visit} data-sveltekit-replacestate="false">
					{site.visit}
				</a>
			</p>
		{/if}
		{#if entry.tiles.length}
			<dl class="cp-specs">
				{#each entry.tiles as [label, value], index (index)}
					<div>
						<dt>{label}</dt>
						<dd>
							{#if label === words.scientificName}<Latin
									text={markLatin(value)}
								/>{:else}{value}{/if}
						</dd>
					</div>
				{/each}
			</dl>
		{/if}
		{#if entry.noOperator}
			<p class="stamp cp-ref">{words.noOperator} {entry.noOperator}</p>
		{/if}
		{#if entry.endYearUnknown}
			<p class="stamp cp-ref">{words.endYearUnknown} {entry.endYearUnknown}</p>
		{/if}
		{#if entry.noPosition}
			<p class="stamp cp-ref">{words.noPosition} {entry.noPosition}</p>
		{/if}
		{#each entry.about as paragraph, index (index)}<p class="cp-lede">{paragraph}</p>{/each}
		{#if entry.noEntry}<p><Todo note="placeEntry" /></p>{/if}
		<EntryMaps maps={entry.maps} />
		{#if entry.figure}<FigureCard card={entry.figure} level={headingLevel + 1} />{/if}
		{@render today?.()}
		{#if entry.kind === 'place' && entry.noPosition}
			<h2>{here.title}</h2>
			<p class="cp-down"><StateMark state="unavailable" /> {here.noPosition}</p>
		{/if}
		<LinkedEntries {links} />
	</section>

	{#if entry.model}
		<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
		<section
			id="section-model"
			role="tabpanel"
			aria-labelledby="tab-model"
			hidden={hidden('model')}
		>
			{#if entry.model.still}
				<figure class="cp-fig">
					<a href={entry.model.href} data-sveltekit-replacestate="false" tabindex="-1">
						<img
							class="cp-img cp-model"
							{...imageAttrs(entry.model.still.src, wide)}
							src={entry.model.still.src}
							alt={entry.model.still.alt}
						/>
					</a>
					<figcaption class="stamp">{entry.model.still.credit}</figcaption>
				</figure>
			{/if}
			<p class="cp-lede">{entry.model.line}</p>
			<p class="stamp cp-ref">{entry.model.note}</p>
			<p>
				<a class="btn primary" href={entry.model.href} data-sveltekit-replacestate="false">
					{model.open}
				</a>
				{#if entry.model.dive}
					<a class="btn" href={entry.model.dive} data-sveltekit-replacestate="false">
						{model.dive.open}
					</a>
				{/if}
			</p>
		</section>
	{/if}

	{#if entry.story}
		<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
		<section
			id="section-story"
			role="tabpanel"
			aria-labelledby="tab-story"
			hidden={hidden('story')}
		>
			{#if entry.story.art}
				<figure class="cp-story-art">
					<img
						{...imageAttrs(entry.story.art.src, wide)}
						src={entry.story.art.src}
						alt={entry.story.art.alt}
					/>
					<figcaption class="stamp">{entry.story.art.credit}</figcaption>
				</figure>
			{/if}
			<ol class="cp-beats">
				{#each entry.story.beats as beat, index (index)}
					<li>
						<span class="mono">{beat.when}</span><b>{beat.title}</b>
						<p>{beat.text}</p>
					</li>
				{/each}
			</ol>
			{#if entry.story.note}<p class="stamp">{entry.story.note}</p>{/if}
		</section>
	{/if}

	{#if count}
		<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
		<section
			id="section-missions"
			role="tabpanel"
			aria-labelledby="tab-missions"
			hidden={hidden('missions')}
		>
			<div class="cp-mlist">
				{#each entry.missions as mission (mission.key)}
					<a class="cp-mrow" href={mission.href}>
						{#if mission.frame}
							<Shot frame={mission.frame} class="cp-asset-art" sizes="96px" silent />
						{:else}
							<span class="cp-asset-art"></span>
						{/if}
						<span
							><b>{mission.name}</b><em>{mission.type} · {mission.years}</em><i>{mission.curio}</i
							><DrawnTag frame={mission.frame} /></span
						>
					</a>
				{/each}
				{#each entry.looseMissions as name, k (k)}
					<div class="cp-mrow cp-mrow-plain">
						<span><b>{name}</b><Todo note="missionEntry" /></span>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	{#if timeline}
		<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
		<section
			id="section-timeline"
			role="tabpanel"
			aria-labelledby="tab-timeline"
			hidden={hidden('timeline')}
		>
			{@render timeline()}
		</section>
	{/if}

	<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
	<section
		id="section-pictures"
		role="tabpanel"
		aria-labelledby="tab-pictures"
		hidden={hidden('pictures')}
	>
		{#if pictures.length}
			<div class="cp-gal">
				{#each pictures as picture, index (index)}
					<button
						type="button"
						aria-current={(chosen ?? 0) === index}
						aria-label={words.showPicture(picture.alt)}
						onclick={() => show(index)}
					>
						<img
							{...imageAttrs(picture.src, '(max-width: 599px) 45vw, 160px')}
							src={picture.src}
							alt=""
							style:object-position={position(picture.focal)}
						/>
					</button>
				{/each}
			</div>
		{:else if !entry.recorded && !entry.video}
			<p class="cp-ref"><Todo note="entryPicture" values={{ name: entry.name }} /></p>
		{/if}
		{#if entry.video}<VideoTile video={entry.video} />{/if}
	</section>

	<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
	<section id="section-data" role="tabpanel" aria-labelledby="tab-data" hidden={hidden('data')}>
		<table class="cp-table">
			<tbody>
				{#each entry.table as [label, value], index (index)}
					<tr
						><th>{label}</th><td
							>{#if label === words.scientificName}<Latin
									text={markLatin(value)}
								/>{:else}{value}{/if}</td
						></tr
					>
				{/each}
				{#if entry.runBy.length}
					<tr>
						<th>{atlas.columns.runBy}</th>
						<td>
							{#each entry.runBy as operator, index (operator.id)}
								{#if index},
								{/if}<a href={operator.href}>{operator.name}</a>
							{/each}
						</td>
					</tr>
				{/if}
			</tbody>
		</table>
	</section>

	<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
	<section
		id="section-sources"
		role="tabpanel"
		aria-labelledby="tab-sources"
		hidden={hidden('sources')}
	>
		{#if entry.sources.length}
			<h2>{words.original_sources}</h2>
			<ul class="cp-out">
				{#each entry.sources as source (source.id)}
					<li>
						<a href={source.url} target="_blank" rel="noopener noreferrer external">
							{source.label} ↗
						</a>
						<span class="stamp">{source.host}{source.kind ? ` · ${source.kind}` : ''}</span>
					</li>
				{/each}
			</ul>
		{/if}
		{#if entry.checked}<p class="stamp cp-ref">{words.checked(entry.checked)}</p>{/if}
		<p class="stamp cp-ref">
			<a href={pageHref('/library', false)}>{words.links}</a> ·
			<a href={pageHref('/credits', false)}>{words.credits}</a>
		</p>
	</section>
	<div class="cp-cite">
		<Cite title={entry.name} path={entryAddress(entry.kind, entry.id)} date={entry.checked} />
	</div>
</aside>

<style>
	.name {
		margin: 0;
		font-family: var(--display-font);
		font-weight: 400;
		font-size: 2rem;
		padding-right: 40px;
	}
	a.cp-close {
		display: grid;
		place-items: center;
		text-decoration: none;
		color: var(--ink);
	}
	.cp-note {
		display: block;
	}
	/* Six tabs stand on one line of the 520px panel; on a narrower one the row wraps, none cut off. */
	.cp-tabs {
		flex-wrap: wrap;
		gap: 2px;
	}
	.cp-tabs button {
		padding-inline: 6px;
	}
	.cp-tabs button[aria-selected='false'] {
		color: var(--muted);
	}
	section[hidden] {
		display: none;
	}
	/* The model's still has no ground of its own: it stands whole on the stage's. */
	.cp-model {
		object-fit: contain;
		background: radial-gradient(120% 90% at 50% 38%, #2b2f35 0%, #17191e 55%, #0c0d10 100%);
	}
	.s-running {
		color: #8fd17a;
	}
	.s-complete {
		color: #9db3bf;
	}
	/* A page not built yet has no address; it keeps the look of a link. */
	.cp-ref a:not([href]) {
		text-decoration: underline;
	}
</style>
