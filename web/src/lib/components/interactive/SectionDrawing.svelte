<!-- The trench cut from north to south with the dive on it, at one width (UXS-014). -->
<script lang="ts">
	import { rung } from '#lib/pictures.ts';
	import { interactive } from '#lib/strings/index.ts';
	import { BOTTOM, FOOT, FRAMES, stretch, stopAt, valueAt, WATER, xOf, yOf } from './section.ts';
	import type { Layout, SectionView } from './types.ts';

	interface Props {
		section: SectionView;
		layout: Layout;
		minute: number;
		label: string;
	}

	let { section, layout, minute, label }: Props = $props();

	const words = interactive.section;
	const frame = $derived(FRAMES[layout]);
	const km = $derived(section.profile.km);
	const x = $derived((along: number) => xOf(frame, along, km));
	const y = $derived((depth: number) => yOf(frame, depth));
	const line = $derived(x(section.profile.landing));
	const floor = $derived(frame.top + frame.depth);
	// The note where the grid's floor and her gauge part, broken into lines that fit beside her.
	const noteLines = $derived.by(() => {
		const wide = layout === 'wide';
		const text = wide ? section.plateNote.text : section.plateNote.short;
		const lines: string[] = [];
		for (const word of text.split(' ')) {
			const held = lines.at(-1);
			if (held && held.length + word.length < (wide ? 46 : 20))
				lines[lines.length - 1] += ` ${word}`;
			else lines.push(word);
		}
		return lines;
	});
	const noteAt = $derived.by(() => {
		const named = section.names.find((name) => name.beside);
		const under = named ? y(named.depth) : y(gauge);
		return layout === 'wide'
			? { x: line + craft * 0.62, y: under + 16 + beside.length * 13 }
			: { x: line + craft * 0.6, y: under + 50 };
	});

	// Marks along the cut, a round number of kilometres apart.
	const along = $derived.by(() => {
		const step = [10, 20, 50, 100, 200, 500].find((s) => km / s <= 4) ?? 1000;
		// None so near the end that its words would leave the plate.
		return Array.from({ length: Math.floor((km * 0.95) / step) + 1 }, (_, k) => k * step);
	});
	// The depths that are told under the name beside her landing.
	const beside = $derived(section.levels.filter((l) => l.name === 'gauge' || l.name === 'today'));
	const gauge = $derived(section.levels.find((l) => l.name === 'gauge')!.depth);

	const bed = $derived(
		section.profile.points.map(([along, depth]) => `${x(along).toFixed(1)} ${y(depth).toFixed(1)}`)
	);
	const scale = $derived(
		(frame.width - frame.left - frame.right) / (km * 1000) /* px to a metre along the cut */
	);
	const trueTop = $derived(floor + 56);
	const trueFoot = $derived(trueTop + BOTTOM * scale + 3);
	const height = $derived(trueFoot + 8);

	const stop = $derived(
		section.stops[
			stopAt(
				section.stops.map((s) => s.minute),
				minute
			)
		]
	);
	const feet = $derived(valueAt(section.timeline, minute));
	const here = $derived(y(Math.min(feet * FOOT, gauge)));
	const craft = $derived(frame.craft);
	const craftHeight = $derived(craft / section.craft.aspect);

	const plan = $derived({
		w: frame.plan,
		h: (frame.plan * section.plan.h) / section.plan.w,
		x: frame.left + 10,
		y: floor - (frame.plan * section.plan.h) / section.plan.w - 10
	});
	const at = $derived(([px, py]: [number, number]) => ({
		x: plan.x + px * plan.w,
		y: plan.y + py * plan.h
	}));
	const water = $derived(
		`linear-gradient(to bottom, ${WATER.map(([d, c]) => `${c} ${(d / BOTTOM) * 100}%`).join(', ')})`
	);
</script>

<svg
	class="section {layout}"
	viewBox="0 0 {frame.width} {height}"
	width="100%"
	role="img"
	aria-label={label}
>
	<defs>
		<linearGradient id="water-{layout}" x1="0" y1="0" x2="0" y2="1">
			{#each WATER as [depth, colour] (depth)}
				<stop offset={depth / BOTTOM} stop-color={colour} />
			{/each}
		</linearGradient>
		<linearGradient id="rock-{layout}" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#e9dcbd" />
			<stop offset="1" stop-color="#c9b48c" />
		</linearGradient>
		<clipPath id="stage-{layout}">
			<rect
				x={frame.left}
				y={frame.top}
				width={frame.width - frame.left - frame.right}
				height={frame.depth}
			/>
		</clipPath>
	</defs>
	<g clip-path="url(#stage-{layout})" data-water={water}>
		<rect
			x={frame.left}
			y={frame.top}
			width={frame.width - frame.left - frame.right}
			height={frame.depth}
			fill="url(#water-{layout})"
		/>
		{#each [...Array(11).keys()] as k (k)}
			<line
				x1={frame.left}
				x2={frame.width - frame.right}
				y1={y((k + 1) * 1000)}
				y2={y((k + 1) * 1000)}
				class="grid"
			/>
		{/each}
		<path
			d="M{x(0)} {floor + 4} L{bed.join(' L')} L{x(km)} {floor + 4} Z"
			fill="url(#rock-{layout})"
			class="bed"
		/>
	</g>
	<line x1={frame.left} x2={frame.width - frame.right} y1={y(0)} y2={y(0)} class="surface" />

	{#each section.levels as level (level.name)}
		{#if level.name === 'everest'}
			<line
				x1={frame.left}
				x2={frame.width - frame.right}
				y1={y(level.depth)}
				y2={y(level.depth)}
				class="dotted"
			/>
			<text
				x={layout === 'wide' ? plan.x + plan.w + 12 : frame.width - frame.right - 6}
				y={y(level.depth) - 5}
				class={['small', 'halo', { end: layout === 'narrow' }]}
			>
				{level.text}
			</text>
		{:else if level.name === 'daylight'}
			<text
				x={frame.width - frame.right - 6}
				y={Math.max(y(level.depth) + 12, frame.top + 40)}
				class="italic halo end"
			>
				{level.text}
			</text>
		{/if}
	{/each}
	{#each section.names as name (name.text)}
		{#if !name.beside}
			<text x={x(name.km)} y={y(name.depth)} class="name halo middle">{name.text}</text>
		{:else if layout === 'wide'}
			<text x={line + craft * 0.62} y={y(name.depth)} class="name halo">{name.text}</text>
			{#each beside as level, k (level.name)}
				<text x={line + craft * 0.62} y={y(name.depth) + 14 + k * 13} class="small halo">
					{level.text}
				</text>
			{/each}
		{:else}
			<text x={x(name.km)} y={y(name.depth)} class="name halo middle">{name.text}</text>
		{/if}
	{/each}

	<!-- The floor she reached, at her gauge's depth: the grid rounds it off. -->
	<line
		x1={line - craft * 0.75}
		x2={line + craft * 0.75}
		y1={y(gauge) + 4}
		y2={y(gauge) + 4}
		class="reached"
	/>
	<line x1={line} x2={line} y1={y(0)} y2={y(gauge)} class="dive" />
	{#each section.stops as one (one.id)}
		{#if one.feet !== undefined}
			<line
				x1={line - 3}
				x2={line + 3}
				y1={y(Math.min(one.feet * FOOT, gauge))}
				y2={y(Math.min(one.feet * FOOT, gauge))}
				class="notch"
			/>
		{/if}
	{/each}

	{#each noteLines as words_, k (k)}
		<text x={noteAt.x} y={noteAt.y + k * 12} class="note halo">{words_}</text>
	{/each}

	<!-- The plan: where the cut runs. -->
	<g>
		<rect x={plan.x - 4} y={plan.y - 16} width={plan.w + 8} height={plan.h + 20} class="card" />
		<text {...{ x: plan.x, y: plan.y - 5 }} class="tiny">{words.plan}</text>
		{#if section.plan.src}
			<image
				href={rung(section.plan.src, 320)}
				x={plan.x}
				y={plan.y}
				width={plan.w}
				height={plan.h}
			/>
		{/if}
		<line
			x1={at(section.plan.a).x}
			y1={at(section.plan.a).y}
			x2={at(section.plan.b).x}
			y2={at(section.plan.b).y}
			class="cut"
		/>
		<circle cx={at(section.plan.land).x} cy={at(section.plan.land).y} r="2.8" class="landing" />
		<path
			d="M{at(section.plan.today).x} {at(section.plan.today).y - 3.8}l3.8 3.8l-3.8 3.8l-3.8-3.8Z"
			class="today"
		/>
		{#each [['A', section.plan.a], ['B', section.plan.b]] as const as [letter, end] (letter)}
			<circle cx={at(end).x} cy={at(end).y} r="6.5" class="end-mark" />
			<text x={at(end).x} y={at(end).y + 3} class="letter middle">{letter}</text>
		{/each}
	</g>

	<!-- The ends of the cut. -->
	{#each [['A', frame.left + 14, words.north, 'start'], ['B', frame.width - frame.right - 14, words.south, 'end']] as const as [letter, at_, side, anchor] (letter)}
		<circle cx={at_} cy={frame.top + 16} r="8.5" class="end-mark" />
		<text x={at_} y={frame.top + 20} class="letter middle">{letter}</text>
		<text
			x={anchor === 'start' ? at_ + 14 : at_ - 14}
			y={frame.top + 20}
			class="tiny halo"
			style:text-anchor={anchor}>{side}</text
		>
	{/each}

	<!-- The signs: the lamps' beam, the falling shot, the silt. -->
	<g clip-path="url(#stage-{layout})">
		{#if stop.lamps === 'on'}
			<path
				d="M{line} {here}l{craft * 0.75} {craftHeight * 0.1}l{-craft * 0.3} {craftHeight * 0.5}Z"
				class="beam"
			/>
		{/if}
		{#if stop.signs.includes('silt')}
			<g class="silt">
				<ellipse cx={line} cy={y(gauge) + 2} rx={craft * 0.7} ry="11" />
				<ellipse cx={line - craft * 0.3} cy={y(gauge) + 4} rx={craft * 0.35} ry="8" />
				<ellipse cx={line + craft * 0.34} cy={y(gauge) + 5} rx={craft * 0.35} ry="7" />
			</g>
		{/if}
		{#if stop.signs.includes('shot')}
			{#each [8, 15, 23, 30, 38, 47] as drop, k (k)}
				<circle cx={line + craft * 0.12 + (k % 2) * 4} cy={here + drop} r="1.7" class="shot" />
			{/each}
		{/if}
	</g>

	{#if section.craft.src}
		<image
			href={rung(section.craft.src, 320)}
			x={line - section.craft.sphere[0] * craft}
			y={Math.max(frame.top - 4, here - section.craft.sphere[1] * craftHeight)}
			width={craft}
			height={craftHeight}
			class="craft"
		/>
	{/if}

	<!-- Axes and the double frame of an atlas plate. -->
	{#each [...Array(12).keys()] as k (k)}
		<line x1={frame.left - 5} x2={frame.left} y1={y(k * 1000)} y2={y(k * 1000)} class="tick" />
		<text x={frame.left - 7} y={y(k * 1000) + 3} class="mark end">
			{layout === 'narrow' ? words.km(k) : k ? interactive.number(k * 1000) : words.level}
		</text>
	{/each}
	<rect
		x={frame.left}
		y={frame.top}
		width={frame.width - frame.left - frame.right}
		height={frame.depth}
		class="frame"
	/>
	<rect
		x={frame.left - 4}
		y={frame.top - 4}
		width={frame.width - frame.left - frame.right + 8}
		height={frame.depth + 8}
		class="outer"
	/>
	{#each along as along_ (along_)}
		<line x1={x(along_)} x2={x(along_)} y1={floor} y2={floor + 6} class="tick" />
		<text x={x(along_)} y={floor + 17} class="mark middle">{along_ ? words.km(along_) : '0'}</text>
	{/each}

	<!-- The same cut at true scale. -->
	<text x={frame.left} y={trueTop - 19} class="tiny">{words.trueScale}</text>
	<text x={frame.width - frame.right} y={trueTop - 6} class="italic end">
		{words.stretched(stretch(frame, km))}
	</text>
	<rect
		x={frame.left}
		y={trueTop}
		width={frame.width - frame.left - frame.right}
		height={trueFoot - trueTop}
		fill="#8fb0c8"
	/>
	<path
		d="M{x(0)} {trueFoot} L{section.profile.points
			.map(([along, depth]) => `${x(along).toFixed(1)} ${(trueTop + depth * scale).toFixed(1)}`)
			.join(' L')} L{x(km)} {trueFoot} Z"
		class="truth"
	/>
</svg>

<style>
	svg {
		display: block;
		font-family: var(--text-font);
		fill: #23272b;
	}
	.grid {
		stroke: #4f7391;
		stroke-opacity: 0.2;
		stroke-width: 0.6;
	}
	.bed {
		stroke: #3d4448;
		stroke-width: 1.1;
		stroke-linejoin: round;
	}
	.surface {
		stroke: #2c4a66;
		stroke-width: 1.6;
	}
	.dotted {
		stroke: #23272b;
		stroke-opacity: 0.6;
		stroke-width: 0.8;
		stroke-dasharray: 1 4;
		stroke-linecap: round;
	}
	.reached {
		stroke: #3d4448;
		stroke-width: 1.3;
		stroke-dasharray: 5 2.5;
	}
	.dive {
		stroke: #a5341f;
		stroke-width: 1.4;
		stroke-dasharray: 1 4;
		stroke-linecap: round;
	}
	.notch {
		stroke: #a5341f;
		stroke-width: 0.8;
	}
	text {
		font-size: 10px;
	}
	.halo {
		stroke: #f5f0e4;
		stroke-width: 3;
		stroke-linejoin: round;
		paint-order: stroke;
	}
	.middle {
		text-anchor: middle;
	}
	.end {
		text-anchor: end;
	}
	.small {
		font-size: 10px;
	}
	.note {
		font-size: 9.5px;
		fill: #8e2b19;
	}
	.italic {
		font:
			italic 400 11px 'Source Serif 4',
			Georgia,
			serif;
	}
	.name {
		font:
			600 12px 'Source Serif 4',
			Georgia,
			serif;
		letter-spacing: 0.04em;
	}
	.tiny {
		font-size: 8.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		fill: #4c4537;
	}
	.mark {
		font-size: 9px;
		fill: currentcolor;
	}
	.tick {
		stroke: currentcolor;
		stroke-width: 0.6;
	}
	.frame {
		fill: none;
		stroke: currentcolor;
		stroke-width: 0.8;
	}
	.outer {
		fill: none;
		stroke: currentcolor;
		stroke-width: 0.4;
	}
	.card {
		fill: #f5f0e4;
		stroke: #23272b;
		stroke-width: 0.5;
	}
	.cut {
		stroke: #a5341f;
		stroke-width: 1.5;
	}
	.landing {
		fill: #a5341f;
		stroke: #f5f0e4;
		stroke-width: 0.8;
	}
	.today {
		fill: #23272b;
		stroke: #f5f0e4;
		stroke-width: 0.8;
	}
	.end-mark {
		fill: #f5f0e4;
		stroke: #a5341f;
		stroke-width: 1.1;
	}
	.letter {
		font:
			600 9px 'Source Serif 4',
			Georgia,
			serif;
		fill: #8e2b19;
	}
	.beam {
		fill: #fff0b0;
		fill-opacity: 0.85;
		stroke: #b8860b;
		stroke-opacity: 0.5;
		stroke-width: 0.6;
	}
	.silt ellipse {
		fill: #f3ecd6;
		fill-opacity: 0.75;
	}
	.shot {
		fill: #23272b;
		stroke: #f5f0e4;
		stroke-width: 0.6;
	}
	.truth {
		fill: #d8c8a2;
		stroke: #3d4448;
		stroke-width: 0.6;
	}
</style>
