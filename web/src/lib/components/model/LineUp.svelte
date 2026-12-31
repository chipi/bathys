<!-- The craft side by side, all at one scale, standing on one line. Every width is a multiple of one
length, the metre as drawn, so the scale holds at any size of window and with no script. -->
<script lang="ts">
	import { DIVER } from '#lib/model/diver.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import type { LineCraft } from '#lib/server/line-up.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		craft: LineCraft[];
		label?: string;
		// A row that must stand at the same scale as this one.
		beside?: LineCraft[];
		// Who stands beside the row for scale.
		figure?: { drawing: typeof DIVER; name: string; note: string; alt: string; larger?: string };
		// A short row stands together at the left, not spread across the page.
		close?: boolean;
	}

	const text = words.lineUp;
	const diver = { drawing: DIVER, name: text.diver, note: text.diverNote, alt: text.diver };
	let {
		craft,
		label,
		beside,
		figure = diver as NonNullable<Props['figure']>,
		close
	}: Props = $props();

	// The bar is a round length near a quarter of the longest craft.
	// The room a row asks for: those drawn wider than a column share it; each of the rest, the diver
	// too, takes a column.
	function room(row: LineCraft[]) {
		const widest = Math.max(...row.map((c) => c.width));
		const wide = row.filter((c) => c.width >= widest / 4);
		return {
			widest,
			share: wide.reduce((sum, c) => sum + c.width, 0),
			others: row.length + 1 - wide.length
		};
	}

	// Rows that stand beside each other take the scale of the one that asks for the smallest.
	const own = $derived(room(craft));
	const other = $derived(beside?.length ? room(beside) : own);
	const widest = $derived(Math.max(own.widest, other.widest));
	// The longest round length within a quarter of the widest drawing.
	const bar = $derived([1, 2, 5, 10, 20, 50, 100].findLast((m) => m <= widest / 4) ?? 1);

	// Once a picture has arrived, the outline under it is put away: without script the picture
	// covers it.
	function arrived(img: HTMLImageElement) {
		const mark = () => img.classList.add('lu-arrived');
		if (img.complete && img.naturalWidth) mark();
		else img.addEventListener('load', mark, { once: true });
		return () => img.removeEventListener('load', mark);
	}
</script>

<div
	class="lu"
	style="--widest:{widest}; --share:{own.share}; --others:{own.others}; --share2:{other.share}; --others2:{other.others}"
>
	<ul role="list" aria-label={label ?? text.list} class={[close && 'lu-close']}>
		{#each craft as one (one.id)}
			<li
				class={[one.width < own.widest / 4 && 'lu-narrow']}
				style="--w:{one.width}; --h:{one.height}"
			>
				<a class="lu-craft" href={one.href} aria-label="{text.model}: {one.name}">
					<span class="lu-shape">
						<svg viewBox={one.viewBox} role="img" aria-label={text.outline(one.name)}>
							<path d={one.outline} fill-rule="evenodd" />
						</svg>
						{#if one.picture}
							<img
								{...imageAttrs(one.picture.src, '(min-width: 900px) 700px, 600px')}
								src={one.picture.src}
								alt={one.picture.alt}
								loading="lazy"
								{@attach arrived}
							/>
						{/if}
					</span>
				</a>
				<div class="lu-words">
					<h2>{one.name}</h2>
					<dl>
						{#if one.length}
							<div>
								<dt class="vh">{one.length.measure}</dt>
								<dd>
									{one.length.about ? text.rough : ''}
									{(one.building ? text.roughMetres : text.metres)(one.length.metres)}
									{one.length.measure}
								</dd>
							</div>
						{/if}
						{#if one.year}
							<div>
								<dt>{text.year}</dt>
								<dd>{one.year}</dd>
							</div>
						{/if}
						{#if one.depth}
							<div>
								<dt>{one.building ? text.stood : text.reached}</dt>
								<dd>
									{(one.building ? text.roughMetres : text.metres)(
										one.depth.metres
									)}{#if one.depth.note}<span class="lu-note">{one.depth.note}</span>{/if}
								</dd>
							</div>
						{/if}
					</dl>
					<a class="lu-to" href={one.href} tabindex="-1"
						>{text.model}<span class="vh">: {one.name}</span></a
					>
				</div>
			</li>
		{/each}
		<li class="lu-narrow" style="--w:{figure.drawing.width}; --h:{figure.drawing.height}">
			<div class="lu-craft">
				<span class="lu-shape">
					<svg viewBox={figure.drawing.viewBox} role="img" aria-label={figure.alt}>
						<path d={figure.drawing.path} />
					</svg>
				</span>
			</div>
			<div class="lu-words">
				<h2>{figure.name}</h2>
				<p>{figure.note}</p>
			</div>
			{#if figure.larger}
				<div class="lu-large">
					<svg viewBox={figure.drawing.viewBox} aria-hidden="true">
						<path d={figure.drawing.path} />
					</svg>
					<p>{figure.larger}</p>
				</div>
			{/if}
		</li>
	</ul>
	<p class="lu-scale" style="--bar:{bar}">
		<span class="lu-bar" aria-hidden="true"></span>
		<span>{text.scale}: {text.bar(bar)}</span>
	</p>
</div>

<style>
	.lu {
		container-type: inline-size;
		margin-block-start: 24px;
		--column: 8.75rem;
	}
	ul {
		/* The metre as drawn: the wide craft take what the narrow columns leave. */
		--metre: min(
			calc((100cqw - var(--others) * var(--column)) / var(--share)),
			calc((100cqw - var(--others2) * var(--column)) / var(--share2)),
			56px
		);
		display: grid;
		grid-auto-flow: column;
		grid-template-rows: auto auto;
		justify-content: space-between;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: grid;
		grid-row: span 2;
		grid-template-rows: subgrid;
		inline-size: max(calc(var(--w) * var(--metre)), var(--column));
	}
	.lu-craft {
		align-self: end;
		display: flex;
		justify-content: center;
		/* The line they all stand on. */
		border-block-end: 1px solid rgb(255 255 255 / 0.28);
		outline: none;
		-webkit-tap-highlight-color: transparent;
	}
	.lu-craft:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}
	.lu-shape {
		display: block;
		position: relative;
		inline-size: calc(var(--w) * var(--metre));
		block-size: calc(var(--h) * var(--metre));
		/* A pale rim, so that a whip aerial and a guide rope do not sink into the dark. */
		filter: drop-shadow(0 0 0.8px rgb(205 225 235 / 0.9))
			drop-shadow(0 0 0.8px rgb(205 225 235 / 0.6));
		transition:
			filter 0.25s,
			opacity 0.25s;
	}
	svg {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		overflow: visible;
	}
	path {
		fill: #7f8d96;
	}
	.lu-shape:has(img:global(.lu-arrived)) path {
		opacity: 0;
	}
	img {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		object-fit: contain;
		object-position: bottom;
	}
	a.lu-craft:is(:hover, :focus) .lu-shape {
		filter: brightness(1.2) drop-shadow(0 0 1px rgb(225 240 248))
			drop-shadow(0 0 6px rgb(170 210 230 / 0.45));
	}
	/* The others step back while one is pointed at, focused or touched. */
	ul:has(a.lu-craft:is(:hover, :focus)) li:not(:has(a.lu-craft:is(:hover, :focus))) .lu-shape {
		opacity: 0.4;
	}
	li:has(a.lu-craft:is(:hover, :focus)) h2 {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	@media (prefers-reduced-motion: reduce) {
		.lu-shape {
			transition: none;
		}
	}
	.lu-words {
		/* What is hidden from the eye stays inside its own column. */
		position: relative;
		justify-self: center;
		inline-size: var(--column);
		padding: 10px 4px 0;
		text-align: center;
	}
	h2 {
		margin: 0 0 4px;
		font-size: 1rem;
		line-height: 1.25;
	}
	dl,
	dd,
	.lu-words p {
		margin: 0;
		font-size: 0.82rem;
		color: var(--muted);
	}
	dt {
		display: inline;
		margin-inline-end: 0.4em;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		font-size: 0.68rem;
	}
	dd {
		display: inline;
		color: var(--ink);
	}
	.lu-note {
		display: block;
		color: var(--muted);
		font-size: 0.74rem;
	}
	.lu-words a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		font-size: 0.85rem;
	}
	.lu-scale {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 20px 0 0;
		font-size: 0.75rem;
		color: var(--muted);
		/* The same metre as the craft above. */
		--metre: min(
			calc((100cqw - var(--others) * var(--column)) / var(--share)),
			calc((100cqw - var(--others2) * var(--column)) / var(--share2)),
			56px
		);
	}
	.lu-bar {
		inline-size: calc(var(--bar) * var(--metre));
		block-size: 7px;
		border: 1px solid currentcolor;
		border-block-start: 0;
	}
	.lu-large {
		display: none;
	}
	@container (min-width: 1181px) {
		ul.lu-close {
			justify-content: start;
			column-gap: 56px;
		}
	}
	/* Narrow: one under another at one scale. A slim craft has its words beside it. The measure is the
	row's own room: with many craft the columns do not fit long before the window is small. */
	@container (max-width: 1180px) {
		ul,
		.lu-scale {
			--metre: calc(100cqw / var(--widest));
		}
		ul {
			grid-auto-flow: row;
			grid-template-rows: none;
			justify-content: stretch;
			row-gap: 28px;
		}
		li {
			display: block;
			grid-row: auto;
			inline-size: auto;
		}
		.lu-words {
			justify-self: start;
			inline-size: auto;
			text-align: start;
			padding-inline: 0;
		}
		.lu-craft {
			justify-content: start;
		}
		li.lu-narrow {
			display: flex;
			align-items: flex-end;
			gap: 20px;
			border-block-end: 1px solid rgb(255 255 255 / 0.28);
			padding-block-end: 0;
		}
		.lu-narrow .lu-craft {
			flex: none;
			min-inline-size: 3.5rem;
			justify-content: center;
			border-block-end: 0;
		}
		.lu-narrow .lu-words {
			padding-block: 0 4px;
		}
		.lu-large {
			display: block;
			margin-inline-start: auto;
			padding-block-end: 4px;
			text-align: center;
		}
		.lu-large svg {
			inline-size: auto;
			block-size: 9rem;
		}
		.lu-large p {
			margin: 0;
			max-inline-size: 7rem;
			font-size: 0.72rem;
			color: var(--muted);
		}
	}
</style>
