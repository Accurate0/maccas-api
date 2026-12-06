// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
import type { Session as DbSession } from '$lib/server/generated/prisma/client';
import { Client } from '@openfeature/server-sdk';
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			session: DbSession;
			featureFlagClient: Client;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
		// houdini's session type, augmented through interface merging
		// eslint-disable-next-line @typescript-eslint/no-empty-object-type
		interface Session extends DbSession {}
	}
}

export {};
