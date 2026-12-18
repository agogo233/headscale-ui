<!-- typescript -->
<script lang="ts">
	import { base } from '$app/paths';
	import { page } from '$app/stores';
	import { getDevices, getUsers, getHealth } from '$lib/common/apiFunctions.svelte';
	import { apiTestStore, deviceFilterStore, deviceStore } from '$lib/common/stores.js';
	import CreateDevice from '$lib/devices/CreateDevice.svelte';
	import DeviceCard from '$lib/devices/DeviceCard.svelte';
	import PendingAuthRequests from '$lib/devices/PendingAuthRequests.svelte';
	import SearchDevices from '$lib/devices/SearchDevices.svelte';
	import SortDevices from '$lib/devices/SortDevices.svelte';
	import EmptyState from '$lib/common/EmptyState.svelte';
	import SkeletonCard from '$lib/common/SkeletonCard.svelte';
	import Pagination from '$lib/common/Pagination.svelte';
	import { onMount, onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';
	import { t, translate } from '$lib/i18n';

	let newDeviceKey = '';

	let newDeviceCardVisible = false;

	// pagination over the filtered device list
	const PAGE_SIZE = 25;
	let devicePage = 1;

	//
	// Component Variables
	//

	// let's the page know if it's ready to load
	let componentLoaded = false;
	let healthStatus = '';

	// poll interval for refreshing online state and lists while the page is open
	const REFRESH_INTERVAL = 30000;
	let refreshTimer: ReturnType<typeof setInterval> | undefined;

	function refreshData() {
		// skip while the tab is hidden; the data is refreshed on return
		if (document.visibilityState === 'hidden') {
			return;
		}
		if ($apiTestStore !== 'succeeded') {
			return;
		}
		Promise.allSettled([getUsers(), getDevices()]);
	}

	// We define the meat of our script in onMount as doing so forces client side rendering.
	// Doing so also does not perform any actions until components are initialized
	onMount(async () => {
		// Handle nodekey
		newDeviceKey = $page.url.searchParams.get('nodekey') ?? '';
		newDeviceCardVisible = newDeviceKey.length > 0 ? true : false;

		// aggregate the parallel loads: either failing means the page is not usable
		Promise.allSettled([getUsers(), getDevices()]).then((results) => {
			const allOk = results.every((r) => r.status === 'fulfilled');
			apiTestStore.set(allOk ? 'succeeded' : 'failed');
		});
		// check health status
		getHealth()
			.then((data) => {
				healthStatus = data.databaseConnectivity ? translate('common.healthy') : translate('common.unknown');
			})
			.catch(() => {
				healthStatus = translate('common.unreachable');
			});
		// poll for fresh data while the page is open
		refreshTimer = setInterval(refreshData, REFRESH_INTERVAL);
		// load the page
		componentLoaded = true;
	});

	onDestroy(() => {
		if (refreshTimer !== undefined) {
			clearInterval(refreshTimer);
		}
	});

	// keep the page in range when filtering or deleting shrinks the list
	$: {
		const totalPages = Math.max(1, Math.ceil($deviceFilterStore.length / PAGE_SIZE));
		if (devicePage > totalPages) {
			devicePage = totalPages;
		}
	}
</script>

<!-- html -->
{#if componentLoaded}
	<div in:fade|global>
		<div in:fade|global class="px-4 pt-4">
			<h1 class="text-2xl bold text-primary">{$t('devices.view')}</h1>
			{#if healthStatus !== ''}
				<p class="text-sm text-secondary">{$t('devices.server', { status: healthStatus })}</p>
			{/if}
		</div>
		{#if $apiTestStore === ''}
			<!-- loading skeletons -->
			<div class="flex flex-col gap-2 py-2">
				<SkeletonCard />
				<SkeletonCard />
				<SkeletonCard />
			</div>
		{/if}
		{#if $apiTestStore === 'succeeded'}
			<!-- pending login requests (device approvals) -->
			<PendingAuthRequests />

			<!-- toolbar -->
			<div class="px-4 py-3 flex flex-wrap items-center gap-2">
				<button on:click={() => (newDeviceCardVisible = true)} class="btn btn-primary btn-sm capitalize" type="button">{$t('devices.newDevice')}</button>
				<div class="grow"></div>
				<SortDevices />
				<SearchDevices />
			</div>

			<CreateDevice bind:newDeviceCardVisible bind:newDeviceKey />

			{#if $deviceStore.length === 0}
				<EmptyState title={$t('devices.emptyTitle')} description={$t('devices.emptyDescription')}>
					<button type="button" class="btn btn-primary btn-sm capitalize" on:click={() => (newDeviceCardVisible = true)}>{$t('devices.newDevice')}</button>
				</EmptyState>
			{:else if $deviceFilterStore.length === 0}
				<EmptyState title={$t('common.noMatches')} />
			{:else}
				<!-- instantiate device based components, one page at a time -->
				{@const filteredDevices = $deviceStore.filter((device) => $deviceFilterStore.includes(device))}
				{@const pageStart = (devicePage - 1) * PAGE_SIZE}
				<div class="flex flex-col gap-2">
					{#each filteredDevices.slice(pageStart, pageStart + PAGE_SIZE) as device (device.id)}
						<DeviceCard {device} />
					{/each}
				</div>
				<Pagination total={filteredDevices.length} page={devicePage} sliceSize={PAGE_SIZE} on:change={(e) => (devicePage = e.detail)} />
			{/if}
		{/if}
		{#if $apiTestStore === 'failed'}
			<div in:fade|global class="max-w-lg mx-auto mt-8 px-4">
				<div class="alert alert-error shadow-lg">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
					</svg>
					<span>{$t('common.apiFailedTitle')}</span>
				</div>
				<p class="mt-3 text-center text-sm text-base-content/70">
					{$t('common.apiFailedDetail')}<br />{$t('common.apiFailedHint')}<a href="{base}/settings.html" class="link link-primary">{$t('common.settingsPage')}</a>{$t('common.apiFailedHintEnd')}
				</p>
			</div>
		{/if}
	</div>
{/if}
