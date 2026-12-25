<script lang="ts">
	import { shell } from '#lib/strings/index.ts';
	import { pageHref, under } from './links.ts';

	interface Props {
		path: string;
		lensOn: boolean;
		onLens: () => void;
		onSearch: () => void;
	}

	let { path, lensOn, onLens, onSearch }: Props = $props();

	const event = $derived(under(path, ['/atlas/event']));
	const items = $derived([
		{ href: '/globe', name: shell.nav.globe, here: under(path, ['/globe']) },
		{ href: '/pulse', name: shell.nav.pulse, here: under(path, ['/pulse']) || event },
		{ href: '/stories', name: shell.nav.stories, here: under(path, ['/stories']) },
		{ href: '/atlas', name: shell.nav.atlas, here: under(path, ['/atlas']) && !event },
		{ href: '/science', name: shell.nav.science, here: under(path, ['/science']) },
		{ href: '/data', name: shell.nav.data, here: under(path, ['/data']) }
	]);
</script>

<header class="site-header">
	<a href={pageHref('/', lensOn)} class="wordmark">{shell.wordmark}</a>
	<nav class="site-nav" aria-label={shell.nav.label}>
		<ul>
			{#each items as item (item.href)}
				<li>
					<a href={pageHref(item.href, lensOn)} aria-current={item.here ? 'page' : undefined}>
						{item.name}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
	<button
		class="lens-btn"
		type="button"
		aria-pressed={lensOn}
		aria-label={shell.lens.buttonLabel}
		onclick={onLens}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" />
			<path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" />
		</svg>
		<span class="lens-hint">{shell.lens.button}</span>
	</button>
	<button class="search" type="button" aria-label={shell.search.name} onclick={onSearch}>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" />
		</svg>
		<span class="search-hint">{shell.search.button}</span>
	</button>
</header>
