<script lang="ts">
	import { showACLPagesStore } from '$lib/common/stores';
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { getPolicy, updatePolicy, checkPolicy } from '$lib/common/apiFunctions.svelte';
	import { alertStore } from '$lib/common/stores';
	import { toast } from '$lib/common/toast';
	import { t, translate } from '$lib/i18n';
	import ConfirmDialog from '$lib/common/ConfirmDialog.svelte';
	import SkeletonCard from '$lib/common/SkeletonCard.svelte';

	let componentLoaded = false;
	let policy = '';
	// the last policy fetched from the server, used to detect unsaved edits
	let savedPolicy = '';
	let saving = false;
	let loading = false;
	let validationError = '';
	let reloadConfirmOpen = false;
	$: dirty = policy !== savedPolicy;
	$: saveLabel = saving ? $t('groups.saving') : $t('groups.savePolicy');

	onMount(async () => {
		componentLoaded = true;
		loadPolicy();
	});

	function loadPolicy() {
		reloadConfirmOpen = false;
		loading = true;
		getPolicy()
			.then((data) => {
				policy = data;
				savedPolicy = data;
				validationError = '';
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				loading = false;
			});
	}

	function requestReload() {
		if (dirty) {
			reloadConfirmOpen = true;
			return;
		}
		loadPolicy();
	}

	function validatePolicy() {
		validationError = '';
		checkPolicy(policy)
			.then(() => {
				toast(translate('groups.syntaxValid'), 'success');
			})
			.catch((error) => {
				// inline next to the editor, where long errors are readable
				validationError = translate('groups.validationFailed', { error });
			});
	}

	function savePolicy() {
		saving = true;
		validationError = '';
		checkPolicy(policy)
			.then(() => {
				return updatePolicy(policy);
			})
			.then((data) => {
				policy = data;
				savedPolicy = data;
				toast(translate('groups.updatedSuccessfully'), 'success');
			})
			.catch((error) => {
				validationError = translate('groups.validationFailed', { error });
			})
			.finally(() => {
				saving = false;
			});
	}
</script>

{#if $showACLPagesStore}
	<div hidden={!componentLoaded} in:fade|global class="px-4 py-4 w-4/5 max-w-screen-lg">
		<h1 class="text-2xl bold text-primary mb-4">{$t('groups.title')}</h1>
		{#if loading}
			<div class="flex flex-col gap-2">
				<SkeletonCard />
				<SkeletonCard />
			</div>
		{:else}
			<textarea bind:value={policy} class="w-full h-96 font-mono text-sm p-4 bg-base-300 rounded-lg" placeholder={$t('groups.policyPlaceholder')}></textarea>
			{#if validationError}
				<div class="alert alert-error mt-2 text-sm break-all" role="alert">{validationError}</div>
			{/if}
			<div class="flex flex-wrap gap-2 mt-4">
				<button class="btn btn-primary" disabled={saving} on:click={savePolicy}>
					{saveLabel}
				</button>
				<button class="btn btn-secondary" disabled={saving} on:click={validatePolicy}>{$t('groups.validate')}</button>
				<button class="btn btn-secondary" disabled={saving} on:click={requestReload}>{$t('groups.reload')}</button>
			</div>
		{/if}
	</div>
{/if}
<ConfirmDialog
	bind:open={reloadConfirmOpen}
	title={$t('groups.reload')}
	message={$t('groups.unsavedConfirm')}
	confirmLabel={$t('groups.reload')}
	dangerous={false}
	on:confirm={loadPolicy}
/>
