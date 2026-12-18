<script lang="ts">
	import { resortUsers } from '$lib/common/sorting.svelte';
	import { sortDirectionStore, userSortStore } from '$lib/common/stores.js';
	import { t } from '$lib/i18n';

	function sortAction() {
		if ($sortDirectionStore == 'ascending') {
			$sortDirectionStore = 'descending';
		} else {
			$sortDirectionStore = 'ascending';
		}
		resortUsers();
	}
</script>

<span class="flex">
	<button
		type="button"
		on:click={() => {
			sortAction();
		}}
		class="mx-1"
	>
		{#if $sortDirectionStore == 'ascending'}
			<!-- ascending sort icon -->

			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
			</svg>
		{:else}
			<!-- descending sort icon -->
			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
			</svg>
		{/if}
	</button>

	<span class="btn-group">
		<button type="button" class:btn-active="{$userSortStore == 'id'}" on:click="{() => {$userSortStore = 'id'; resortUsers()}}" class="btn btn-xs">{$t('common.id')}</button>
		<button type="button" class:btn-active="{$userSortStore == 'name'}" on:click="{() => {$userSortStore = 'name'; resortUsers()}}" class="btn btn-xs capitalize">{$t('users.sortUserName')}</button>
		<button type="button" class:btn-active="{$userSortStore == 'createdAt'}" on:click="{() => {$userSortStore = 'createdAt'; resortUsers()}}" class="btn btn-xs capitalize">{$t('users.sortCreationDate')}</button>
	</span>
</span>
