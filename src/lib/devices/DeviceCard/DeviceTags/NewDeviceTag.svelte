<script>
	import { updateTags, getDevices } from '$lib/common/apiFunctions.svelte';
	import { Device } from '$lib/common/classes';
	import { fade } from 'svelte/transition';
	import { alertStore } from '$lib/common/stores.js';
	import { t, translate } from '$lib/i18n';

	let editingTag = false;
	let newTag = '';
	let busy = false;
	export let device = new Device();

	function updateTagsAction() {
		const tagValue = newTag.trim().toLowerCase().replace(/^tag:/, '');
		if (!tagValue || tagValue.includes(' ')) {
			$alertStore = translate('common.tagEmptyOrSpaces');
			return;
		}

		let tagList = [...device.tags];
		tagList.push(`tag:${tagValue}`);
		// remove duplicates
		tagList = [...new Set(tagList)];
		// force lowercase
		tagList = tagList.map(str => str.toLowerCase());

		busy = true;
		updateTags(device.id, tagList)
			.then((response) => {
				editingTag = false;
				newTag = '';
				// refresh devices after editing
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

{#if !editingTag}
	<button
		type="button"
		on:click|stopPropagation={() => {
			editingTag = true;
		}}
		class="btn btn-xs border-dotted border-2 btn-primary opacity-60 normal-case"
	>
		{$t('common.addTag')}
	</button>
{:else}
	<!-- svelte-ignore a11y-autofocus -->
	<form on:submit|preventDefault={updateTagsAction} class="inline-flex items-center">
		<input bind:value={newTag} autofocus required class="bg-primary w-16 max-w-full" />
		<button type="submit" in:fade|global class="ml-1" disabled={busy}>
			<!-- checkmark symbol -->
			<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg></button
		>
		<!-- Delete cancel symbol -->
		<button
			type="button"
			in:fade|global
			on:click|stopPropagation={() => {
				editingTag = false;
				newTag = '';
			}}
			class="ml-1"
			><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg></button
		>
	</form>
{/if}
