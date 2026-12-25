<script lang="ts">
	let { text, who }: { text: string; who: string } = $props();
</script>

<blockquote class="ft-quote ft-wide">
	<p>“{text}”</p>
	<cite>{who}</cite>
</blockquote>
