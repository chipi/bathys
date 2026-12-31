<script lang="ts">
	import { onMount } from 'svelte';
	import { SITE } from '#lib/head.ts';
	import { head, shell } from '#lib/strings/index.ts';

	let { title, path }: { title: string; path: string } = $props();

	// With no site address set, the address is the one the reader is at.
	let origin = $state(SITE);
	onMount(() => {
		origin ||= location.origin;
	});
</script>

<section class="cite">
	<h2>{shell.cite.name}</h2>
	<p>
		{title}. {head.site}. {origin}{path}
	</p>
</section>

<style>
	.cite {
		margin-block: 24px;
		padding: 0;
	}
	h2 {
		margin: 0 0 6px;
		font-size: 1rem;
	}
	p {
		margin: 0;
		max-width: 68ch;
		color: var(--muted);
		font-family: var(--mono-font);
		font-size: 0.8125rem;
		overflow-wrap: anywhere;
		user-select: all;
	}
</style>
