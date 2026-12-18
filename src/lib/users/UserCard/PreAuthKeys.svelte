<script lang="ts">
	import { getPreauthKeys, expirePreAuthKey, deletePreAuthKey } from '$lib/common/apiFunctions.svelte';
	import { PreAuthKey, User } from '$lib/common/classes';
	import { alertStore, preAuthHideStore } from '$lib/common/stores';
	import NewPreAuthKey from './PreAuthKeys/NewPreAuthKey.svelte';
	import ConfirmDialog from '$lib/common/ConfirmDialog.svelte';
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';

	// The v1 API zero-stamps an unset expiration to 0001-01-01, which the
	// backend treats as "never expires" (PreAuthKey.IsExpired: unset -> false).
	// Keys created through this UI always carry a real expiry, so a year-1
	// date in practice means "no expiry set".
	function isNeverExpiring(expiration: string): boolean {
		return !expiration || new Date(expiration).getFullYear() <= 1;
	}

	function isExpired(expiration: string): boolean {
		return !isNeverExpiring(expiration) && new Date(expiration).getTime() < new Date().getTime();
	}

	// function for refreshing users from parent
	export let user = new User();
	export let keyList = [new PreAuthKey()];
	let newPreAuthKeyShow = false;
	let busy = false;
	let deleteDialogOpen = false;
	let deleteKeyId = '';
	let expireDialogOpen = false;
	let expireKeyId = '';

	function openDeleteDialog(preAuthKeyID: string) {
		deleteKeyId = preAuthKeyID;
		deleteDialogOpen = true;
	}

	function openExpireDialog(preAuthKeyID: string) {
		expireKeyId = preAuthKeyID;
		expireDialogOpen = true;
	}

	function deletePreAuthKeyAction() {
		busy = true;
		deletePreAuthKey(deleteKeyId)
			.then(() => {
				deleteDialogOpen = false;
				getPreauthKeysAction();
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				busy = false;
			});
	}

	function expirePreAuthKeyAction() {
		busy = true;
		expirePreAuthKey(expireKeyId)
			.then(() => {
				expireDialogOpen = false;
				getPreauthKeysAction();
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				busy = false;
			});
	}

	function getPreauthKeysAction() {
		getPreauthKeys(user.id)
			.then((keys) => {
				keyList = keys;
			})
			.catch((error) => {
				$alertStore = error;
			});
	}

	onMount(async () => {
		getPreauthKeysAction();
	});
</script>

<tr>
	<th>
		<div>
			{$t('users.preauthKeys')}
			<button
				type="button"
				on:click={() => {
					newPreAuthKeyShow = !newPreAuthKeyShow;
				}}
			>
				{#if !newPreAuthKeyShow}
					<!-- plus icon -->
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
					</svg>
				{:else}
					<!-- minus icon -->
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4" />
					</svg>
				{/if}
			</button>
		</div>
		<div class="border rounded p-1 -mx-2 mt-2 w-fit">
			<input type="checkbox" bind:checked={$preAuthHideStore} class="checkbox checkbox-xs text-base-content" />
			<button
				type="button"
				on:click={() => {
					$preAuthHideStore = !$preAuthHideStore;
				}}
				class="font-normal ml-2">{$t('users.hideExpiredUsed')}</button
			>
		</div>
	</th>
	<td>
		{#if newPreAuthKeyShow}
			<NewPreAuthKey bind:newPreAuthKeyShow {user} bind:keyList />
		{/if}
		<table class="table table-compact w-full">
			<tbody>
				{#each keyList as key}
					<!-- hide if key is expired or used (and not reusable) and checkbox is checked -->
					<tr class:hidden={$preAuthHideStore && ((key.used && !key.reusable) || isExpired(key.expiration))}>
						<th>{key.id}</th>
						<td
							><code class="border p-1 rounded">{key.key}</code>
							<div class="tooltip" data-tip={isNeverExpiring(key.expiration) ? $t('common.neverExpires') : new Date(key.expiration).toLocaleString()}>
								{#if key.id != '' && isNeverExpiring(key.expiration)}
									<div class="btn btn-xs capitalize bg-info text-info-content mx-1">{$t('common.never')}</div>
								{:else if new Date(key.expiration).getTime() > new Date().getTime()}
									<div class="btn btn-xs capitalize bg-success text-success-content mx-1">{$t('common.active')}</div>
								{:else if key.id != ''}
									<div class="btn btn-xs capitalize bg-error text-error-content mx-1">{$t('common.expired')}</div>
								{/if}
							</div>
							{#if !key.used && key.id != ''}
								<div class="btn btn-xs capitalize bg-primary text-primary-content mx-1">{$t('common.unused')}</div>
							{:else if key.id != ''}
								<div class="btn btn-xs capitalize bg-warning text-warning-content mx-1">{$t('common.used')}</div>
							{/if}
							{#if key.reusable && key.id != ''}
								<div class="btn btn-xs capitalize bg-secondary text-secondary-content mx-1">{$t('common.reusable')}</div>
							{/if}
							{#if key.ephemeral && key.id != ''}
								<div class="btn btn-xs capitalize bg-accent text-accent-content mx-1">{$t('common.ephemeral')}</div>
							{/if}
							{#if key.aclTags && key.aclTags.length > 0}
								<div class="flex flex-wrap gap-1 mt-1">
									{#each key.aclTags as tag}
										<span class="badge badge-xs bg-base-300">{tag}</span>
									{/each}
								</div>
							{/if}
						</td>
						<td>
							<!-- Allow ability to expire if not expired -->
							{#if key.id != '' && (isNeverExpiring(key.expiration) || new Date(key.expiration).getTime() > new Date().getTime()) && (!key.used || key.reusable)}
								<!-- clock symbol (expire) -->
								<button
									type="button"
									class="mr-2"
									disabled={busy}
									title={$t('users.expireKey')}
									on:click={() => {
										openExpireDialog(key.id);
									}}
									><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
										<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
									</svg></button
								>
							{/if}
							<!-- delete button -->
							<button
								type="button"
								class="mr-2 text-error"
								disabled={busy}
								on:click={() => {
									openDeleteDialog(key.id);
								}}
								><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
									<path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
								</svg></button
							>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<ConfirmDialog bind:open={deleteDialogOpen} title={$t('common.delete')} message={$t('common.deletingConfirm', { name: deleteKeyId })} confirmLabel={$t('common.delete')} {busy} on:confirm={deletePreAuthKeyAction} />
		<ConfirmDialog bind:open={expireDialogOpen} title={$t('users.expireKey')} message={$t('users.expireKeyConfirm', { name: expireKeyId })} confirmLabel={$t('users.expireKey')} {busy} on:confirm={expirePreAuthKeyAction} />
	</td>
</tr>
