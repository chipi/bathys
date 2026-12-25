<script lang="ts">
	import { data as words } from '#lib/strings/index.ts';

	const text = words.sources;
</script>

<svelte:head>
	<title>{text.title}</title>
	<meta name="description" content={text.line} />
</svelte:head>

<main class="sources" data-reg="3">
	<header class="src-head">
		<h1>{words.pages.sources}</h1>
		<p>{text.line}</p>
	</header>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex (the keyboard has to reach a box that scrolls) -->
	<div class="table-scroll" role="region" aria-label={text.table} tabindex="0">
		<table class="data src-table">
			<thead>
				<tr>
					{#each text.columns as column (column)}
						<th>{column}</th>
					{/each}
				</tr>
			</thead>
		</table>
	</div>
	<p class="stamp">{text.empty}</p>
</main>
