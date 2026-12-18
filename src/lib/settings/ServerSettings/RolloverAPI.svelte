<script lang="ts">
	import { expireAPIKey, getAPIKeys, newAPIKey } from '$lib/common/apiFunctions.svelte';
	import { APIKey } from '$lib/common/classes';
	import { alertStore, APIKeyStore } from '$lib/common/stores';
	import { t, translate } from '$lib/i18n';
	import ConfirmDialog from '$lib/common/ConfirmDialog.svelte';
	let keyList = [new APIKey()];
	let currentKey = new APIKey();
	let confirmOpen = false;
	let busy = false;
  export let apiStatus = '';

	// The stored key is hskey-api-{id12}-{secret64} while the listed prefix
	// is the masked hskey-api-{id12}-***, so match on the 12-char id.
	function keyIdentifier(keyStr: string): string {
		let index = keyStr.indexOf('hskey-api-');
		return index >= 0 ? keyStr.slice(index + 10, index + 22) : keyStr;
	}

	function openConfirm(): void {
		confirmOpen = true;
	}

	// get current API keys, then match to current key
	function rolloverAction(): void {
		busy = true;
		getAPIKeys()
			.then((keys) => {
				keyList = keys;
				// match up the current apikey to the keylist
				const match = keyList.find((key) => keyIdentifier($APIKeyStore) === keyIdentifier(key.prefix));
				if (!match) {
					$alertStore = translate('settings.rolloverNoMatch');
					confirmOpen = false;
					return;
				}
				currentKey = match;
				// create the new key
				return newAPIKeyAction()
					.then((data) => {
						// persist the new key before expiring the old one, so a
						// failure past this point never locks the user out
						$APIKeyStore = data;
						// expire the old key; the new key is already stored, so a
						// failure only means the old key lingers and must be surfaced
						return expireAPIKey(currentKey.prefix).catch((error) => {
							$alertStore = error;
						});
					})
					.finally(() => {
						confirmOpen = false;
					});
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				busy = false;
			});
	}

	// create new API key
	function newAPIKeyAction() {
		let event = new Date();
		event.setDate(event.getDate() + 90);
		return newAPIKey(event.toISOString());
	}
</script>

<button
	on:click={openConfirm}
	class="btn btn-sm btn-secondary capitalize ml-4"
	type="button" disabled="{apiStatus != 'succeeded' || busy}"
>
	{#if busy}
		<span class="loading loading-spinner loading-xs"></span>
	{/if}
	{$t('settings.rolloverApiKey')}</button
>
<ConfirmDialog
	bind:open={confirmOpen}
	title={$t('settings.rolloverApiKey')}
	message={$t('settings.rolloverConfirm')}
	confirmLabel={$t('settings.rolloverApiKey')}
	dangerous={false}
	{busy}
	on:confirm={rolloverAction}
/>
