<script lang="ts">
	import '@fontsource-variable/open-sans';
	import '../app.css';

	import { goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Toaster } from 'svelte-sonner';
	import { page } from '$app/stores';
	import * as Tabs from '$lib/components/ui/tabs';
	import * as Card from '$lib/components/ui/card';
	import { QueryClient, QueryClientProvider } from '@sveltestack/svelte-query';
	import { derived } from 'svelte/store';
	import { ModeWatcher, mode } from 'mode-watcher';
	import { Sun, Moon } from 'radix-icons-svelte';
	import { toggleMode } from 'mode-watcher';
	import { Button } from '$lib/components/ui/button';
	import type { LayoutServerData } from './$types';
	import { setContext } from 'svelte';
	import ActiveUserCheck from '$lib/components/active-user-check.svelte';
	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();

	const queryClient = new QueryClient();

	onNavigate((navigation) => {
		if (!document.startViewTransition) {
			return;
		}

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	const data = derived(page, (p) => p.data as LayoutServerData);
	setContext('userConfig', $page.data.config);
</script>

<svelte:head>
	<title>Maccas</title>
	<meta name="description" content="Maccas" />

	<meta property="og:url" content="https://maccas.one" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Maccas" />
	<meta property="og:description" content="" />
	<meta property="og:image" content="/og.png" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta property="twitter:domain" content="maccas.one" />
	<meta property="twitter:url" content="https://maccas.one" />
	<meta name="twitter:title" content="Maccas" />
	<meta name="twitter:description" content="" />
	<meta name="twitter:image" content="/og.png" />
</svelte:head>

<Toaster richColors theme={mode.current} />
<ModeWatcher />

<h2 class="m-4 mb-1 p-1 text-3xl font-bold tracking-tight">
	<a href={resolve('/')}>Maccas</a>
</h2>
<div class="flex h-full justify-center">
	{#if !$data.hideAll}
		<ActiveUserCheck isUserActive={$data.isUserActive ?? false} />
	{/if}
	<QueryClientProvider client={queryClient}>
		<div class="w-full">
			<div class="flex justify-between align-baseline">
				<Tabs.Root value={$page.route.id?.replace('/', '') ?? ''}>
					{#if !$data.hideAll}
						<Tabs.List class="m-4 mb-0">
							<Tabs.Trigger onclick={() => goto(resolve('/offers'))} value="offers">
								Offers
							</Tabs.Trigger>
							{#if $data.showPoints}
								<Tabs.Trigger onclick={() => goto(resolve('/points'))} value="points">
									Points
								</Tabs.Trigger>
							{/if}
							<Tabs.Trigger onclick={() => goto(resolve('/location'))} value="location">
								Location
							</Tabs.Trigger>
							{#if $data.isAdmin}
								<Tabs.Trigger onclick={() => goto(resolve('/admin'))} value="admin">
									Admin
								</Tabs.Trigger>
							{/if}
						</Tabs.List>
					{/if}
				</Tabs.Root>
				<div class="m-4 mb-0">
					<Button onclick={toggleMode} variant="outline" size="icon">
						<Sun
							class="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
						/>
						<Moon
							class="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
						/>
						<span class="sr-only">Toggle theme</span>
					</Button>
				</div>
			</div>

			{#if $page.data?.config?.storeName && !$data.hideAll && !['/users', '/location'].find((l) => $page.url.pathname === l)}
				<div class="m-4 grid grid-flow-row gap-4">
					<Card.Root>
						<div class="grid grid-flow-col justify-between">
							<Card.Header class="grid justify-between">
								<Card.Title>Store</Card.Title>
								<Card.Description>{$page.data.config.storeName}</Card.Description>
							</Card.Header>
						</div>
					</Card.Root>
				</div>
			{/if}
			<div class="m-4 grid grid-flow-row gap-4">
				{@render children?.()}
			</div>
		</div>
	</QueryClientProvider>
</div>
