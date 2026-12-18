<script lang="ts">
	import { fade } from 'svelte/transition';
	import { getDevices, expireDevice } from '$lib/common/apiFunctions.svelte';
	import { alertStore } from '$lib/common/stores.js';
	import { Device } from '$lib/common/classes';
	import { t, translate } from '$lib/i18n';
	import { toLocalInputValue } from '$lib/common/time';

	export let device = new Device();
	let cardExpiring = false;
	let setExpiry = false;
	let busy = false;

	// the earliest selectable expiry is one hour from now, as a local
	// wall-clock string for the datetime-local input
	const minDate = toLocalInputValue(new Date(Date.now() + 60 * 60 * 1000));
	let expiryLocal = minDate;

	function expireDeviceAction() {
		busy = true;
		expireDevice(device.id, 'never')
			.then(() => {
				cardExpiring = false;
				getDevices();
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				busy = false;
			});
	}

	function setExpiryAction() {
		const expiry = new Date(expiryLocal);
		if (!expiryLocal || Number.isNaN(expiry.getTime()) || expiry.getTime() < new Date(minDate).getTime()) {
			$alertStore = translate('devices.setExpiryInvalid');
			return;
		}

		busy = true;
		expireDevice(device.id, 'custom', expiry.toISOString())
			.then(() => {
				setExpiry = false;
				getDevices();
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				busy = false;
			});
	}
</script>

<span class="relative inline-flex items-center">
	{#if setExpiry}
		<span in:fade|global on:click|stopPropagation role="presentation" class="absolute right-0 top-8 z-10 flex flex-col gap-1 rounded bg-base-200 p-2 shadow-lg">
			<span class="text-xs font-bold">{$t('devices.setExpiryConfirm', { name: device.name })}</span>
			<span class="flex items-center gap-1">
				<input type="datetime-local" on:click|stopPropagation bind:value={expiryLocal} min={minDate} required title={$t('devices.setExpiryTitle')} class="input input-bordered input-xs w-44" disabled={busy} />
				<button type="button" on:click|stopPropagation={setExpiryAction} title={$t('common.confirm')} disabled={busy}>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</button>
				<button type="button" on:click|stopPropagation={() => (setExpiry = false)} title={$t('common.cancel')}>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</button>
			</span>
		</span>
	{/if}

	{#if !cardExpiring}
		<button
			on:click|stopPropagation={() => {
				cardExpiring = true;
				setExpiry = false;
			}}
			class="mr-4"
			title={$t('devices.neverExpireTitle')}
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
		</button>
		<button
			type="button"
			on:click|stopPropagation={() => {
				setExpiry = true;
				cardExpiring = false;
			}}
			title={$t('devices.setExpiryTitle')}
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
			</svg>
		</button>
	{:else}
		<span in:fade|global class="font-bold text-red-400">{$t('devices.neverExpireConfirm', { name: device.name })}</span>
		<button in:fade|global on:click|stopPropagation={() => expireDeviceAction()} disabled={busy}>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
		</button>
		<span in:fade|global class="font-bold text-red-400">{$t('common.orCancel')}</span>
		<button in:fade|global on:click|stopPropagation={() => (cardExpiring = false)} class="mr-4">
			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
		</button>
	{/if}
</span>
