<script lang="ts">
	interface Props {
		title: string;
		head: string[];
		rows: string[][];
		caption: string;
	}

	let { title, head, rows, caption }: Props = $props();
</script>

<figure class="s-chart s-score">
	<p class="label">{title}</p>
	<div class="s-scroll">
		<table>
			<thead>
				<tr>
					{#each head as cell, k (k)}<th>{cell}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows as row, r (r)}
					<tr>
						{#each row as cell, k (k)}
							{#if k}<td data-h={head[k]}>{cell}</td>{:else}<th scope="row">{cell}</th>{/if}
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<figcaption class="stamp">{caption}</figcaption>
</figure>
