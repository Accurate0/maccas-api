<script lang="ts">
	import type { PageData } from './$types';
	import { ExclamationTriangle } from 'radix-icons-svelte';
	import * as Card from '$lib/components/ui/card';
	import { Label } from '$lib/components/ui/label';
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';
	import * as Alert from '$lib/components/ui/alert';
	import { superForm } from 'sveltekit-superforms/client';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
	// svelte-ignore state_referenced_locally
	const { form, errors, submitting, enhance, message } = superForm(data.form, {
		taintedMessage: false
	});

	$effect(() => {
		if ($message === 'Account created') {
			goto(resolve('/'));
		}
	});
</script>

<svelte:head>
	<title>Register | Maccas</title>
</svelte:head>

<Card.Root>
	<Card.Header>
		<Card.Title>Register</Card.Title>
	</Card.Header>
	<form method="POST" use:enhance>
		<Card.Content>
			<div class="grid w-full items-center gap-4">
				<Label for="username">Username</Label>
				<Input
					id="username"
					type="username"
					placeholder="Username"
					name="username"
					aria-invalid={$errors.username ? 'true' : undefined}
					bind:value={$form.username}
				/>
				<Label for="password">Password</Label>
				<Input
					id="password"
					type="password"
					placeholder="Password"
					name="password"
					aria-invalid={$errors.password ? 'true' : undefined}
					bind:value={$form.password}
				/>
			</div>
		</Card.Content>
		<Card.Footer class="w-full">
			<div class="w-full">
				{#if $message}
					<div class="mb-4 w-full">
						<Alert.Root>
							<ExclamationTriangle class="h-4 w-4" />
							<Alert.Title>Message</Alert.Title>
							<Alert.Description>{$message}</Alert.Description>
						</Alert.Root>
					</div>
				{/if}
				{#if $errors.username || $errors.password}
					<div class="mb-4 w-full">
						<Alert.Root variant="destructive">
							<ExclamationTriangle class="h-4 w-4" />
							<Alert.Title>Error</Alert.Title>
							{#each $errors?.username ?? [] as error (error)}
								<Alert.Description>{error}</Alert.Description>
							{/each}
							{#each $errors?.password ?? [] as error (error)}
								<Alert.Description>{error}</Alert.Description>
							{/each}
						</Alert.Root>
					</div>
				{/if}
				<Button type="submit" disabled={$submitting} aria-disabled={$submitting}>Register</Button>
			</div>
		</Card.Footer>
	</form>
</Card.Root>
