<script lang="ts">
	import { getAPIKeys, expireAPIKey, deleteAPIKey } from '$lib/common/apiFunctions.svelte';
	import { APIKey } from '$lib/common/classes';
	import { alertStore } from '$lib/common/stores';
	import { onMount } from 'svelte';
	import { t, translate } from '$lib/i18n';
	import { formatDateTime } from '$lib/common/time';
	import ConfirmDialog from '$lib/common/ConfirmDialog.svelte';
	import SkeletonCard from '$lib/common/SkeletonCard.svelte';

	let keyList = [new APIKey()];
	let loading = false;
	let busy = false;
	let confirmOpen = false;
	let confirmAction: 'expire' | 'delete' = 'expire';
	let confirmPrefix = '';

	function loadKeys() {
		loading = true;
		getAPIKeys()
			.then((keys) => {
				keyList = keys;
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				loading = false;
			});
	}

	function openConfirm(action: 'expire' | 'delete', prefix: string) {
		confirmAction = action;
		confirmPrefix = prefix;
		confirmOpen = true;
	}

	function runConfirmAction() {
		busy = true;
		const call = confirmAction === 'expire' ? expireAPIKey(confirmPrefix) : deleteAPIKey(confirmPrefix);
		call
			.then(() => {
				confirmOpen = false;
				loadKeys();
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				busy = false;
			});
	}

	// formatDate falls back to neverLabel for empty and zero-stamped values.
	// The two columns need different fallbacks: the backend treats a zero
	// expiration as already expired, while a zero lastSeen means never used.
	function formatDate(date: string, neverLabel: string): string {
		return formatDateTime(date, neverLabel);
	}

	onMount(loadKeys);
</script>

<div class="mt-4">
	<h2 class="text-xl font-bold text-primary mb-2">{$t('settings.apiKeys')}</h2>
	{#if loading}
		<div class="flex flex-col gap-2">
			<SkeletonCard />
			<SkeletonCard />
		</div>
	{:else if keyList.length === 0}
		<p class="text-secondary">{$t('settings.noKeys')}</p>
	{:else}
		<div class="overflow-x-auto">
			<table class="table table-compact w-full">
				<thead>
					<tr>
						<th>{$t('settings.prefix')}</th>
						<th>{$t('settings.created')}</th>
						<th>{$t('settings.expires')}</th>
						<th>{$t('common.lastSeen')}</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each keyList as key}
						<tr>
							<td class="font-mono">{key.prefix}</td>
							<td>{formatDate(key.createdAt, translate('common.unknown'))}</td>
							<td>{formatDate(key.expiration, translate('common.expired'))}</td>
							<td>{formatDate(key.lastSeen, translate('common.never'))}</td>
							<td class="flex gap-2">
								<button class="btn btn-xs btn-warning" disabled={busy} on:click={() => openConfirm('expire', key.prefix)}>{$t('settings.expire')}</button>
								<button class="btn btn-xs btn-error" disabled={busy} on:click={() => openConfirm('delete', key.prefix)}>{$t('common.delete')}</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	<button class="btn btn-sm btn-primary mt-2" disabled={busy} on:click={loadKeys}>{$t('common.refresh')}</button>
</div>
<ConfirmDialog
	bind:open={confirmOpen}
	title={confirmAction === 'expire' ? $t('settings.expire') : $t('common.delete')}
	message={confirmAction === 'expire'
		? $t('settings.expireConfirm', { prefix: confirmPrefix })
		: $t('settings.deleteConfirm')}
	confirmLabel={confirmAction === 'expire' ? $t('settings.expire') : $t('common.delete')}
	{busy}
	on:confirm={runConfirmAction}
/>
