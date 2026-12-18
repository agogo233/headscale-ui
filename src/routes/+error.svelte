<script lang="ts">
	import { page } from '$app/stores';
	import { base } from '$app/paths';
	import { t } from '$lib/i18n';
</script>

<div class="max-w-lg mx-auto mt-16 px-4 text-center">
	<p class="text-6xl font-bold text-primary">{$page.status}</p>
	<h1 class="mt-2 text-xl font-semibold">{$t('error.title')}</h1>
	<p class="mt-2 text-sm text-base-content/70 break-all">{$page.error?.message ?? ''}</p>
	<a href="{base}/users.html" class="btn btn-primary btn-sm mt-6">{$t('error.backHome')}</a>
</div>
