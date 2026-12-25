<script lang="ts">
	import { stories } from '#lib/strings/index.ts';
	import type { Note } from './types';

	let { notes, open, onClose }: { notes: Note[]; open: string | null; onClose: () => void } =
		$props();

	// A note reached by its address alone is closed by the link itself.
	function close(event: MouseEvent, key: string) {
		if (open !== key) return;
		event.preventDefault();
		onClose();
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && open && onClose()} />

{#each notes as note (note.key)}
	<aside
		class={['drawer', open === note.key && 'open']}
		id="ev-{note.key}"
		aria-label={stories.evidence.title}
	>
		<div class="drawer-in">
			<a
				class="drawer-close"
				href="#mark-{note.key}"
				aria-label={stories.evidence.close}
				onclick={(event) => close(event, note.key)}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
			</a>
			<h2 class="drawer-title">{stories.evidence.title}</h2>
			<ol class="chain">
				<li>
					<span class="chain-k">{stories.evidence.claim}</span>
					<span class="chain-v">{note.claim}</span>
				</li>
				<li>
					<span class="chain-k">{stories.evidence.observed}</span>
					<span class="chain-v mono">{note.observed}</span>
				</li>
				<li>
					<span class="chain-k">{stories.evidence.source}</span>
					<span class="chain-v">{note.sourceText}</span>
					<ul>
						{#each note.sources as source (source.id)}
							<li><a href={source.url} target="_blank" rel="noopener">{source.label}</a></li>
						{/each}
					</ul>
				</li>
			</ol>
		</div>
	</aside>
{/each}

<style>
	.drawer {
		visibility: hidden;
		transition: visibility 0s 0.3s;
	}
	.drawer.open,
	.drawer:target {
		visibility: visible;
		transition: visibility 0s;
	}
	.drawer:target .drawer-in {
		transform: none;
	}
	.drawer-close {
		display: grid;
		place-items: center;
	}
	ul {
		list-style: none;
		margin: 6px 0 0;
		padding: 0;
		display: grid;
		gap: 6px;
		font-size: 0.86rem;
		overflow-wrap: anywhere;
	}
</style>
