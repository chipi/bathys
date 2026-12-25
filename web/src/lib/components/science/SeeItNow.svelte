<script lang="ts">
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import type { Live } from './types.ts';

	let { live }: { live: Live } = $props();
</script>

<section class="sa-live">
	<h2>{live.h}</h2>
	<dl class="cp-today">
		{#each live.rows as row (row)}
			<div>
				<dt>{row}</dt>
				<dd><span><StateMark state="unavailable" /></span></dd>
			</div>
		{/each}
	</dl>
	<p class="stamp">{words.liveMissing}</p>
	<ul class="sa-links">
		{#each live.links as link (link.label)}
			<li>
				{#if link.href}<a href={link.href}>{link.label} →</a>{:else}{link.label}{/if}
			</li>
		{/each}
	</ul>
	{#if live.note}<p class="stamp">{live.note}</p>{/if}
</section>
