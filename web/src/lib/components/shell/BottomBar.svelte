<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { shell } from '#lib/strings/index.ts';
	import { pageHref, under } from './links.ts';

	let { path, lensOn }: { path: string; lensOn: boolean } = $props();

	let open = $state(false);
	let more = $state<HTMLButtonElement>();
	let sheet = $state<HTMLDivElement>();

	const event = $derived(under(path, ['/atlas/event']));
	const items = $derived([
		{
			href: '/globe',
			name: shell.nav.globe,
			here: under(path, ['/globe']),
			icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18'
		},
		{
			href: '/pulse',
			name: shell.nav.pulse,
			here: under(path, ['/pulse']) || event,
			icon: 'M3 12h4l2-5 4 10 2-5h6'
		},
		{
			href: '/stories',
			name: shell.nav.stories,
			here: under(path, ['/stories']),
			icon: 'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4Zm4 5h6M9 13h6'
		},
		{
			href: '/atlas',
			name: shell.nav.atlas,
			here: under(path, ['/atlas']) && !event,
			icon: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6Zm5-2v14m6-12v14'
		}
	]);
	const rows = [
		{ href: '/science', name: shell.bottom.scienceRow, what: shell.bottom.scienceWhat },
		{ href: '/data', name: shell.bottom.sourcesRow, what: shell.bottom.sourcesWhat },
		{ href: '/about', name: shell.bottom.aboutRow, what: shell.bottom.aboutWhat },
		{ href: '/privacy', name: shell.bottom.privacyRow, what: shell.bottom.privacyWhat }
	];
	const moreHere = $derived(
		under(path, ['/science', '/data', '/credits', '/colophon', '/library', '/about', '/privacy'])
	);

	afterNavigate(() => {
		open = false;
	});

	$effect(() => {
		if (open) sheet?.querySelector<HTMLAnchorElement>('a[href]')?.focus();
	});

	function onKey(e: KeyboardEvent) {
		if (e.key !== 'Escape' || !open) return;
		open = false;
		more?.focus();
	}

	function onClick(e: MouseEvent) {
		const target = e.target as Node;
		if (open && !sheet?.contains(target) && !more?.contains(target)) open = false;
	}
</script>

<svelte:document onkeydown={onKey} onclick={onClick} />

<nav class="bottom-bar" aria-label={shell.bottom.label}>
	{#each items as item (item.href)}
		<a href={pageHref(item.href, lensOn)} aria-current={item.here ? 'page' : undefined}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon} /></svg>
			<span>{item.name}</span>
		</a>
	{/each}
	<button
		type="button"
		aria-haspopup="true"
		aria-expanded={open}
		aria-current={moreHere ? 'page' : undefined}
		bind:this={more}
		onclick={() => (open = !open)}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
		<span>{shell.bottom.more}</span>
	</button>
</nav>

<div class="more-sheet" hidden={!open} bind:this={sheet}>
	<ul role="list">
		{#each rows as row (row.href)}
			<li>
				<a href={pageHref(row.href, lensOn)} aria-current={path === row.href ? 'page' : undefined}>
					<b>{row.name}</b>
					<span>{row.what}</span>
				</a>
			</li>
		{/each}
	</ul>
</div>
