<!-- What Pulse shows: one link for each view that is built, each at an address of its own. -->
<script module lang="ts">
	// The view a press of the switch is on its way to. The switch there is another element than the
	// one pressed, so it takes the focus itself, or a keyboard is left at the top of the page.
	let pressed: string | null = null;
</script>

<script lang="ts">
	import { ice as words } from '#lib/strings/pulse-ice.ts';

	let { current }: { current: 'heat' | 'ice' | 'reefs' | 'slow' } = $props();

	const VIEWS = [
		{ key: 'heat', href: '/pulse' },
		{ key: 'ice', href: '/pulse/ice' },
		{ key: 'reefs', href: '/pulse/reefs' },
		{ key: 'slow', href: '/pulse/slow-changes' }
	] as const;

	function arrive(link: HTMLAnchorElement, key: string) {
		if (pressed !== key || key !== current) return;
		pressed = null;
		link.focus({ preventScroll: true });
	}
</script>

<nav aria-label={words.switcher.name}>
	{#each VIEWS as view (view.key)}
		<a
			href={view.href}
			data-sveltekit-reset="false"
			aria-current={view.key === current ? 'page' : undefined}
			onclick={() => (pressed = view.key)}
			{@attach (link) => arrive(link, view.key)}><span>{words.switcher[view.key]}</span></a
		>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 26px;
	}
	/* Each target is 44px wide or more; the words stand where they would without that. */
	a {
		display: flex;
		justify-content: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		margin-inline: -11px;
		padding-inline: 11px;
		color: #c4d5dc;
		font-size: 1rem;
		text-decoration: none;
		text-shadow: 0 0 8px #06131f;
	}
	span {
		display: flex;
		align-items: center;
		border-block-end: 2px solid transparent;
	}
	a[aria-current] {
		color: #fff;
	}
	a[aria-current] span {
		border-block-end-color: var(--accent);
	}
	a:hover {
		color: var(--accent);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}
</style>
