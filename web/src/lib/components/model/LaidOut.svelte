<!-- One of each part, laid out by system. A group of like sizes shares a scale, which its bar gives. -->
<script lang="ts">
	import { boards, type Piece } from '#lib/model/laid.ts';
	import type { PartView } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		rows: { name: string; pieces: Piece[] }[];
		parts: PartView[];
		picture: (id: string, width: number, height: number) => string;
		selected: string | null;
		rim?: boolean;
		onselect: (id: string) => void;
	}

	let { rows, parts, picture, selected, rim = false, onselect }: Props = $props();

	let width = $state(0);
	// Drawn again only when the width has changed enough to matter.
	let drawnAt = $state(0);
	$effect(() => {
		if (width && Math.abs(width - drawnAt) > 40) drawnAt = width;
	});
	const named = $derived(new Map(parts.map((part) => [part.id, part.name])));
	const laid = $derived(
		drawnAt
			? boards(rows, drawnAt).map((board) => ({
					...board,
					groups: board.groups.map((group) => ({
						...group,
						cells: group.cells.map((cell) => {
							const dense = Math.min(2, window.devicePixelRatio);
							const src = picture(
								cell.id,
								Math.max(2, Math.round(cell.width * dense)),
								Math.max(2, Math.round(cell.height * dense))
							);
							return { ...cell, src };
						})
					}))
				}))
			: []
	);
</script>

<div class={['lo', rim && 'lo-rim']} bind:clientWidth={width}>
	{#each laid as board (board.name)}
		<section>
			<h2>{board.name}</h2>
			{#each board.groups as group, index (index)}
				<div class="lo-group">
					<p class="lo-bar">
						<span style:inline-size="{group.bar.pixels}px"></span>
						{words.apart.scale(group.bar.metres)}
					</p>
					<ul>
						{#each group.cells as cell (cell.id)}
							<li>
								<button
									type="button"
									aria-label={named.get(cell.id)}
									aria-pressed={selected === cell.id}
									onclick={() => onselect(cell.id)}
								>
									<img src={cell.src} width={cell.width} height={cell.height} alt="" />
									<span class="lo-name" aria-hidden="true">{named.get(cell.id)}</span>
								</button>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</section>
	{/each}
</div>

<style>
	.lo {
		min-inline-size: 0;
		padding: 4px 14px 24px;
		border-radius: var(--radius-img);
		background: #17191e;
	}
	h2 {
		margin: 18px 0 0;
		font-size: 1rem;
		color: #e8e6df;
	}
	.lo-group {
		margin-block-start: 6px;
		border-block-start: 1px solid rgb(232 230 223 / 0.12);
	}
	.lo-bar {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 6px 0;
		font-size: 0.75rem;
		color: #9ca3a8;
	}
	.lo-bar span {
		block-size: 7px;
		border: 1px solid #9ca3a8;
		border-block-start: 0;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 12px 18px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	button {
		position: relative;
		display: grid;
		place-items: center;
		min-inline-size: 44px;
		min-block-size: 44px;
		padding: 0;
		border: 0;
		border-radius: 4px;
		background: none;
		cursor: pointer;
	}
	button:hover,
	button[aria-pressed='true'] {
		background: rgb(232 230 223 / 0.1);
	}
	button[aria-pressed='true'] {
		outline: 1px solid var(--accent);
	}
	img {
		display: block;
		max-inline-size: 100%;
		block-size: auto;
	}
	.lo-rim img {
		filter: drop-shadow(0 0 1px rgb(232 230 223 / 0.75));
	}
	.lo-name {
		display: none;
		position: absolute;
		inset-block-end: calc(100% + 4px);
		inset-inline-start: 0;
		z-index: 2;
		inline-size: max-content;
		max-inline-size: 14rem;
		padding: 4px 8px;
		border-radius: 6px;
		background: var(--drawer-bg);
		color: var(--ink);
		font-size: 0.8rem;
		text-align: start;
		pointer-events: none;
	}
	button:hover .lo-name,
	button:focus-visible .lo-name {
		display: block;
	}
</style>
