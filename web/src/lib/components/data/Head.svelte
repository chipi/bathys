<script lang="ts">
	let { title, line }: { title: string; line: string } = $props();
</script>

<header class="cat-head">
	<h1>{title}</h1>
	<p>{line}</p>
</header>
