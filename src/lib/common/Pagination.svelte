<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { t } from '$lib/i18n';

	// sliceSize must match the page size the caller slices its list with
	export let total = 0;
	export let page = 1;
	export let sliceSize = 25;

	const dispatch = createEventDispatcher<{ change: number }>();

	$: totalPages = Math.max(1, Math.ceil(total / sliceSize));

	function gotoPage(next: number) {
		if (next < 1 || next > totalPages || next === page) {
			return;
		}
		dispatch('change', next);
	}

	// pages renders a compact window around the current page, always
	// including first and last
	$: pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
		.filter((p) => p >= 1 && p <= totalPages)
		.sort((a, b) => a - b);
</script>

{#if totalPages > 1}
	<nav class="join mx-auto mt-3" aria-label={$t('common.pagination')}>
		<button type="button" class="join-item btn btn-xs" disabled={page === 1} on:click={() => gotoPage(page - 1)} aria-label={$t('common.prev')}>«</button>
		{#each pages as p, i}
			{#if i > 0 && p - pages[i - 1] > 1}
				<span class="join-item btn btn-xs btn-disabled border-none">…</span>
			{/if}
			<button type="button" class="join-item btn btn-xs" class:btn-primary={p === page} on:click={() => gotoPage(p)}>{p}</button>
		{/each}
		<button type="button" class="join-item btn btn-xs" disabled={page === totalPages} on:click={() => gotoPage(page + 1)} aria-label={$t('common.next')}>»</button>
	</nav>
{/if}
