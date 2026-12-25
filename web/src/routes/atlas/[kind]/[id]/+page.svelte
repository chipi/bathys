<script lang="ts">
	import Timeline from '#lib/Timeline.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.name} · Bathys</title>
	<meta name="description" content={data.summary} />
</svelte:head>

<main>
	<article>
		<h1>{data.name}</h1>
		<p>{data.summary}</p>

		{#if data.facts.length}
			<h2>Facts</h2>
			<dl>
				{#each data.facts as fact (fact.key)}
					<dt>{fact.label}</dt>
					<dd>{fact.value}</dd>
				{/each}
			</dl>
		{/if}

		{#if data.relations.length}
			<h2>Relations</h2>
			<ul>
				{#each data.relations as relation, index (index)}
					<li>
						{relation.phrase}
						{#if relation.href}
							<a href={relation.href}>{relation.name}</a>
						{:else}
							{relation.name}
						{/if}
						{#if relation.note}({relation.note}){/if}
					</li>
				{/each}
			</ul>
		{/if}

		{#if data.placeId}
			<Timeline placeId={data.placeId} authored={data.authored} />
		{/if}

		{#if data.sources.length}
			<h2>Sources</h2>
			<ul>
				{#each data.sources as source (source.id)}
					<li><a href={source.url} rel="external">{source.label}</a></li>
				{/each}
			</ul>
		{/if}
	</article>
</main>
