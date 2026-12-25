<script lang="ts">
	import { data as words } from '#lib/strings/index.ts';

	interface Props {
		href: string;
		text: string;
		// What a screen reader hears where the text alone does not say which.
		label?: string;
		class?: string;
	}

	let { href, text, label, class: name }: Props = $props();
</script>

<a
	{href}
	class={name}
	target="_blank"
	rel="noopener noreferrer external"
	aria-label={words.leavesLabel(label ?? text)}>{text} {words.leaves}</a
>
