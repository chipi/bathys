<!-- The craft side by side, all at one scale, standing on one line. Every width is a multiple of one
length, the metre as drawn, so the scale holds at any size of window and with no script. -->
<script lang="ts">
	import { DIVER } from '#lib/model/diver.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import type { LineCraft } from '#lib/server/line-up.ts';
	import { model as words } from '#lib/strings/model.ts';

	let { craft, label }: { craft: LineCraft[]; label?: string } = $props();
	const text = words.lineUp;

	// The bar is a round length near a quarter of the longest craft.
	const bar = $derived(Math.max(1, Math.round(Math.max(...craft.map((c) => c.width)) / 4)));
	const widest = $derived(Math.max(...craft.map((c) => c.width)));
	// Those drawn wider than a column share the room; each of the rest, the diver too, takes a column.
	const wide = $derived(craft.filter((c) => c.width >= widest / 4));
	const share = $derived(wide.reduce((sum, c) => sum + c.width, 0));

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
	style="--widest:{widest}; --share:{share}; --others:{craft.length + 1 - wide.length}"
>
	<ul role="list" aria-label={label ?? text.list}>
		{#each craft as one (one.id)}
			<li class={[one.width < widest / 4 && 'lu-narrow']} style="--w:{one.width}; --h:{one.height}">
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
								<dd>{text.metres(one.length.metres)} {one.length.measure}</dd>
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
								<dt>{text.reached}</dt>
								<dd>
									{text.metres(one.depth.metres)}{#if one.depth.note}<span class="lu-note"
											>{one.depth.note}</span
										>{/if}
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
		<li class="lu-narrow" style="--w:{DIVER.width}; --h:{DIVER.height}">
			<div class="lu-craft">
				<span class="lu-shape">
					<svg viewBox={DIVER.viewBox} role="img" aria-label={text.diver}>
						<path d={DIVER.path} />
					</svg>
				</span>
			</div>
			<div class="lu-words">
				<h2>{text.diver}</h2>
				<p>{text.diverNote}</p>
			</div>
		</li>
	</ul>
	<p class="lu-scale" style="--bar:{bar}">
		<span class="lu-bar" aria-hidden="true"></span>
		<span>{text.scale}: {text.metres(bar)}</span>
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
		--metre: min(calc((100cqw - var(--others) * var(--column)) / var(--share)), 56px);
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
		--metre: min(calc((100cqw - var(--others) * var(--column)) / var(--share)), 56px);
	}
	.lu-bar {
		inline-size: calc(var(--bar) * var(--metre));
		block-size: 7px;
		border: 1px solid currentcolor;
		border-block-start: 0;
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
	}
</style>
