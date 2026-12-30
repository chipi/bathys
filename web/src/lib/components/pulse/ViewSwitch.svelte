<!-- What Pulse shows: one link for each view that is built, each at an address of its own. -->
<script lang="ts">
	import { ice as words } from '#lib/strings/pulse-ice.ts';

	let { current }: { current: 'heat' | 'ice' | 'slow' } = $props();

	const VIEWS = [
		{ key: 'heat', href: '/pulse' },
		{ key: 'ice', href: '/pulse/ice' },
		{ key: 'slow', href: '/pulse/slow-changes' }
	] as const;
</script>

<nav aria-label={words.switcher.name}>
	{#each VIEWS as view (view.key)}
		<a href={view.href} aria-current={view.key === current ? 'page' : undefined}
			>{words.switcher[view.key]}</a
		>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 26px;
	}
	a {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		border-block-end: 2px solid transparent;
		color: #c4d5dc;
		font-size: 1rem;
		text-decoration: none;
		text-shadow: 0 0 8px #06131f;
	}
	a[aria-current] {
		color: #fff;
		border-block-end-color: var(--accent);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
