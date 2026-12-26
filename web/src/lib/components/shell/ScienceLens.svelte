<script module lang="ts">
	import type { LensNote } from '#lib/lens.ts';

	let asked: Promise<LensNote[]> | undefined;

	// Kept for the visit; a failed answer is asked for again.
	function terms(): Promise<LensNote[]> {
		asked ??= fetch('/lens/terms.json')
			.then((answer) => {
				if (!answer.ok) throw new Error(String(answer.status));
				return answer.json();
			})
			.catch((failure) => {
				asked = undefined;
				throw failure;
			});
		return asked;
	}
</script>

<script lang="ts">
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount, tick } from 'svelte';
	import { findMarks, textRuns, type Tree } from '#lib/lens.ts';
	import { lens as words } from '#lib/strings/index.ts';

	let { onClose }: { onClose: () => void } = $props();

	interface Mark {
		note: LensNote;
		span: HTMLSpanElement;
		button: HTMLButtonElement;
	}

	// A text node the page drew, cut in front of its marks, and what the Lens put after it.
	interface Cut {
		node: Text;
		whole: string;
		left: string;
		added: (Element | Text)[];
	}

	const inScience = $derived(/^\/science(\/|$)/.test(page.url.pathname));
	let marks = $state.raw<Mark[]>([]);
	let current = $state<string>();
	let open = $state(true);
	let status = $state<'loading' | 'ready' | 'failed'>('loading');
	let panel = $state<HTMLElement>();

	const at = $derived(
		Math.max(
			0,
			marks.findIndex((mark) => mark.note.id === current)
		)
	);
	const mark = $derived(marks[at]);

	$effect(() => {
		for (const other of marks) other.span.classList.toggle('is-cur', other === mark);
	});

	let notes: LensNote[] | undefined;
	let cuts: Cut[] = [];
	let observer: MutationObserver | undefined;
	let pending: ReturnType<typeof setTimeout> | undefined;
	let moving = false;
	let returning = false;

	const tree: Tree<Node> = {
		tag: (node) => (node instanceof Element ? node.localName : null),
		attribute: (node, name) => (node as Element).getAttribute(name),
		text: (node) => (node instanceof Text ? node.data : null),
		children: (node) => node.childNodes,
		unseen: (node) => {
			const style = getComputedStyle(node as Element);
			return style.display === 'none' || style.visibility === 'hidden';
		}
	};

	function unmark() {
		for (const { node, whole, left, added } of cuts) {
			for (const extra of added) extra.remove();
			// A node the page has rewritten since keeps the page's words.
			if (node.data === left) node.data = whole;
		}
		cuts = [];
		observer?.takeRecords();
	}

	function markOf(note: LensNote, word: string): Mark {
		const span = document.createElement('span');
		span.className = 'lens-mark';
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'lens-badge';
		button.setAttribute('aria-controls', 'lens-note');
		button.addEventListener('focus', () => {
			if (returning) return;
			current = note.id;
			open = true;
		});
		button.addEventListener('click', async (event) => {
			event.preventDefault();
			event.stopPropagation();
			current = note.id;
			open = true;
			await tick();
			panel?.focus({ preventScroll: true });
		});
		span.append(word, button);
		return { note, span, button };
	}

	function scan() {
		clearTimeout(pending);
		const focused = marks.find((other) => other.button === document.activeElement)?.note.id;
		unmark();
		if (!notes || inScience) {
			marks = [];
			return;
		}

		// An open entry's panel first, then the page behind it.
		const runs = ['.cat-panel', 'main']
			.flatMap((root) => [...document.querySelectorAll(root)])
			.flatMap((root) => textRuns<Node>(root, tree))
			// Cutting the text of a flex or grid box would make new items of the pieces.
			.filter(
				({ node }) => !/flex|grid/.test(getComputedStyle((node as Text).parentElement!).display)
			);
		const hits = findMarks(
			runs.map((run) => run.text),
			notes
		);

		const made = hits.map((hit) =>
			markOf(notes![hit.note], runs[hit.run].text.slice(hit.start, hit.end))
		);
		made.forEach(({ button, note }, k) => {
			button.textContent = String(k + 1);
			button.setAttribute('aria-label', words.mark(k + 1, note.title));
		});

		// From the last hit back, so that the earlier offsets in a node still hold.
		for (let k = hits.length - 1; k >= 0; k--) {
			const node = runs[hits[k].run].node as Text;
			let cut = cuts.find((other) => other.node === node);
			if (!cut) cuts.push((cut = { node, whole: node.data, left: node.data, added: [] }));
			const rest = document.createTextNode(node.data.slice(hits[k].end));
			node.data = node.data.slice(0, hits[k].start);
			cut.left = node.data;
			node.after(made[k].span, rest);
			cut.added.push(made[k].span, rest);
		}

		marks = made;
		if (!made.some(({ note }) => note.id === current)) current = made[0]?.note.id;
		const again = made.find(({ note }) => note.id === focused);
		if (again) focus(again.button);
		observer?.takeRecords();
	}

	function focus(button: HTMLElement) {
		returning = true;
		button.focus({ preventScroll: true });
		returning = false;
	}

	// Cards, timelines and tabs change after load; the Lens's own note is not the page.
	function ofThePage(record: MutationRecord): boolean {
		const target = record.target instanceof Element ? record.target : record.target.parentElement;
		if (target?.closest('.lens-panel')) return false;
		if (record.type !== 'childList') return true;
		return [...record.addedNodes, ...record.removedNodes].some(
			(node) =>
				(node instanceof Element && !node.matches('.lens-panel')) ||
				(node instanceof Text && node.data.trim() !== '')
		);
	}

	function step(by: number) {
		const next = marks[at + by];
		if (!next) return;
		current = next.note.id;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		next.span.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
	}

	async function turnOff() {
		onClose();
		await tick();
		// An open panel covers the bar: its own switch takes the focus.
		(
			document.querySelector<HTMLElement>('.cat-panel .lens-btn') ??
			document.querySelector<HTMLElement>('.lens-btn')
		)?.focus();
	}

	function escape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		const from = document.activeElement;
		const own = marks.find((other) => other.button === from);
		if (!own && !panel?.contains(from)) return;
		// An entry's panel behind stays open.
		event.preventDefault();
		event.stopPropagation();
		open = false;
		const back = own ?? mark;
		if (back) focus(back.button);
	}

	// An open entry's panel holds Tab to itself. Inside the note it moves as usual, and at either end
	// goes back to the mark, not to the page behind the panel.
	function keepTab(event: KeyboardEvent) {
		if (event.key !== 'Tab' || !mark || !document.querySelector('.cat-panel')) return;
		event.stopPropagation();
		const stops = [...panel!.querySelectorAll<HTMLElement>('a[href], button')];
		const from = stops.indexOf(document.activeElement as HTMLElement);
		if (event.shiftKey ? from <= 0 : from === stops.length - 1) {
			event.preventDefault();
			focus(mark.button);
		}
	}

	onNavigate(() => {
		moving = true;
		unmark();
		marks = [];
	});

	afterNavigate(async () => {
		moving = false;
		open = true;
		current = undefined;
		await tick();
		scan();
	});

	onMount(() => {
		observer = new MutationObserver((records) => {
			if (moving || !records.some(ofThePage)) return;
			clearTimeout(pending);
			pending = setTimeout(scan, 80);
		});
		observer.observe(document.body, {
			subtree: true,
			childList: true,
			characterData: true,
			attributeFilter: ['hidden']
		});
		document.addEventListener('keydown', escape, true);
		panel?.addEventListener('keydown', keepTab);
		terms().then(
			(found) => {
				if (!observer) return;
				notes = found;
				status = 'ready';
				scan();
			},
			() => {
				status = 'failed';
			}
		);
		return () => {
			clearTimeout(pending);
			unmark();
			observer?.disconnect();
			observer = undefined;
			document.removeEventListener('keydown', escape, true);
		};
	});
</script>

<aside
	id="lens-note"
	class="lens-panel"
	aria-label={words.name}
	tabindex="-1"
	hidden={!open}
	bind:this={panel}
>
	<p class="lens-k">
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" />
		</svg>
		{words.name}
		<button type="button" class="lens-x" aria-label={words.close} onclick={turnOff}>×</button>
	</p>
	<div class="said" aria-live="polite">
		{#if inScience}
			<p class="lens-d">{words.inScience}</p>
		{:else if status === 'failed'}
			<p class="lens-d">{words.failed}</p>
		{:else if mark}
			<p class="lens-n"><b>{at + 1}</b> {words.count(marks.length)}</p>
			<h2 class="lens-t">{mark.note.title}</h2>
			<p class="lens-d">{mark.note.line}</p>
			<p class="lens-go"><a href={mark.note.href}>{mark.note.link} →</a></p>
		{:else if status === 'ready'}
			<p class="lens-d">{words.nothing}</p>
			<p class="lens-go"><a href="/science">{words.open} →</a></p>
		{/if}
	</div>
	{#if mark && !inScience}
		<!-- `aria-disabled` keeps the focus on the button when the last note is reached. -->
		<p class="lens-nav">
			<button type="button" aria-disabled={at === 0} onclick={() => step(-1)}>
				← {words.previous}
			</button>
			<button type="button" aria-disabled={at === marks.length - 1} onclick={() => step(1)}>
				{words.next} →
			</button>
		</p>
	{/if}
</aside>

<style>
	.said {
		display: grid;
		gap: 8px;
	}

	.lens-nav button[aria-disabled='true'] {
		opacity: 0.35;
		cursor: default;
	}

	/* One box around the word and its number: an outline on wrapped text breaks in two. */
	/* A term wider than its column wraps inside the box and never widens the page. */
	:global(.lens-mark) {
		display: inline-block;
		max-width: 100%;
	}

	:global(button.lens-badge) {
		border: 0;
	}

	/* Drawn at 32px and 40px; touch needs 44px (UXS-003, accessibility). */
	.lens-x,
	.lens-nav button {
		position: relative;
	}

	.lens-x::before {
		content: '';
		position: absolute;
		inset: -6px;
	}

	.lens-nav button::before {
		content: '';
		position: absolute;
		inset: -2px 0;
	}
</style>
