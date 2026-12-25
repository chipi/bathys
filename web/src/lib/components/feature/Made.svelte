<script lang="ts">
	// The link to how a drawing was made stands only where a page serves it.
	let { href, words }: { href: string | null; words: string } = $props();
</script>

{#if href}· <a {href}>{words}</a>{/if}
