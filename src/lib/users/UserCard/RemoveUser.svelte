<script lang="ts">
	import ConfirmDialog from '$lib/common/ConfirmDialog.svelte';
	import { getUsers, removeUser } from '$lib/common/apiFunctions.svelte';
	import { alertStore, deviceStore } from '$lib/common/stores.js';
	import { User } from '$lib/common/classes';
	import { t } from '$lib/i18n';

	export let user = new User();
	let confirmOpen = false;
	let busy = false;

	// the server refuses to delete a user that still owns nodes; count them
	// up front so the dialog can explain why the action is blocked
	$: ownedDevices = $deviceStore.filter((d) => d.user?.id === user.id).length;

	function removeUserAction() {
		busy = true;
		removeUser(user.id)
			.then((response) => {
				confirmOpen = false;
				// refresh users after editing
				getUsers();
			})
			.catch((error) => {
				$alertStore = error;
			})
			.finally(() => {
				busy = false;
			});
	}
</script>

<!-- Delete trash symbol -->
<button on:click|stopPropagation={() => (confirmOpen = true)} class="mr-4" aria-label={$t('common.delete')}
	><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 inline flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
		<path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
	</svg></button
>
<ConfirmDialog
	bind:open={confirmOpen}
	title={$t('common.delete')}
	message={ownedDevices > 0
		? $t('users.userHasDevices', { name: user.name, count: ownedDevices })
		: $t('common.deletingConfirm', { name: user.name })}
	confirmLabel={$t('common.delete')}
	{busy}
	confirmDisabled={ownedDevices > 0}
	on:confirm={removeUserAction}
/>
