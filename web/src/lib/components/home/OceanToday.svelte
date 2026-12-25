<script lang="ts">
	import { pageHref } from '#lib/components/shell/links.ts';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { home as words } from '#lib/strings/index.ts';
</script>

<section class="h-today" data-reg="1" aria-labelledby="today-h">
	<p class="today-lead">{words.todayLead}</p>
	<div class="sec-head">
		<h2 id="today-h">{words.today}</h2>
		{#if pageHref('/pulse', false)}
			<a href={pageHref('/pulse', false)}>{words.openPulse}</a>
		{/if}
	</div>
	<ul class="figures">
		{#each words.figures as figure (figure.label)}
			<li>
				<span class="label">{figure.label}</span>
				<span class="stamp"><StateMark state="unavailable" /> {figure.source}</span>
			</li>
		{/each}
	</ul>
	<p class="stamp">{words.todayMissing}</p>
</section>

<style>
	.figures li {
		align-content: start;
	}
</style>
