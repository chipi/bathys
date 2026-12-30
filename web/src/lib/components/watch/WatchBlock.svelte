<!-- The block on Sources and credits: the questions by name, each with today's number where it is
held. The names stand without a request. -->
<script lang="ts">
	import { ask } from '#lib/components/ui/ask.ts';
	import { watch as words, watched } from '#lib/strings/watch.ts';
	import { askToday } from '#lib/watch/ask.ts';
	import { headline } from '#lib/watch/sentences.ts';
	import { WATCH_IDS, type WatchId } from '#lib/watch/types.ts';

	let values = $state<Partial<Record<WatchId, string>>>({});

	$effect(() => {
		const stops = WATCH_IDS.map((id) =>
			ask(
				(leave) => askToday(id, leave),
				(next) => {
					if (next.phase !== 'answered') return;
					const said = headline(next.answer);
					values[id] = id === 'reef-heat' ? `${said.value} ${said.unit}` : said.value;
				}
			)
		);
		return () => stops.forEach((stop) => stop());
	});
</script>

<section aria-labelledby="watch-block">
	<h2 id="watch-block">{words.name}</h2>
	<p>{words.block}</p>
	<ul>
		{#each WATCH_IDS as id (id)}
			<li><a href="/data/watch/{id}">{watched[id].name}</a><b>{values[id] ?? ''}</b></li>
		{/each}
	</ul>
	<a class="all" href="/data/watch">{words.blockAll}</a>
</section>

<style>
	section {
		margin-block: 8px 32px;
	}
	h2 {
		font-size: 1.3rem;
		margin-block-end: 6px;
	}
	p {
		margin: 0 0 8px;
		color: var(--muted);
	}
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr));
		column-gap: 48px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 16px;
		min-block-size: 48px;
		border-block-start: 1px solid var(--rule);
	}
	li a,
	.all {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
	b {
		font-size: 1.2rem;
		font-weight: 300;
		white-space: nowrap;
	}
</style>
