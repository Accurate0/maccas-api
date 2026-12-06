import { prisma } from '$lib/server/prisma';
import type { Actions } from './$types';
import bcrypt from 'bcrypt';
import { NotificationType, Priority, Role } from '$lib/server/generated/prisma/client';
import { fail } from '@sveltejs/kit';
import { message, setError, superValidate } from 'sveltekit-superforms/server';
import { schema } from './schema';
import { RateLimiter } from '$lib/server/ratelimiter';
import { zod4 } from 'sveltekit-superforms/adapters';
import { createSession, SessionId } from '$lib/server/session';

export type RegisterState = {
	error: string | null;
};

export const load = async (event) => {
	await RateLimiter.cookieLimiter?.preflight(event);
	const form = await superValidate(zod4(schema));
	return { form };
};

export const actions = {
	default: async (event) => {
		const { request, cookies } = event;

		const form = await superValidate(request, zod4(schema));
		const { limited, retryAfter } = await RateLimiter.check(event);
		console.log(`Rate limiter check: ${event.getClientAddress()} ${limited}`);

		if (limited) {
			await prisma.notification.create({
				data: {
					content: `Rate limit reached by ${event.getClientAddress()}`,
					context: { ipAddress: event.getClientAddress(), page: 'register' },
					read: false,
					priority: Priority.HIGH,
					type: NotificationType.RATELIMIT_REACHED
				}
			});

			return setError(
				form,
				'password',
				`Too many attempts, try again after ${retryAfter} seconds`,
				{
					status: 429
				}
			);
		}

		if (!form.valid) {
			return fail(400, { form });
		}

		const { username: usernameUntrimmed, password: passwordUntrimmed } = form.data;
		const username = usernameUntrimmed.trim();
		if (await prisma.user.findUnique({ where: { username } })) {
			return setError(form, 'password', 'Username already exists');
		}

		const password = passwordUntrimmed.trim();
		const passwordHash = await bcrypt.hash(password, 10);
		const featureFlagClient = event.locals.featureFlagClient;
		const activeDetails = await featureFlagClient.getBooleanDetails(
			'maccas-web-allow-active-registration',
			false
		);
		const isUserActive = activeDetails.value;

		console.log('evaluated ff for active:', activeDetails);

		const user = await prisma.user.create({
			data: {
				username: username.toLowerCase(),
				passwordHash: Buffer.from(passwordHash),
				role: [Role.USER],
				active: isUserActive
			}
		});

		await prisma.notification.create({
			data: {
				content: `New user created ${username}`,
				context: { username },
				read: false,
				priority: Priority.NORMAL,
				type: NotificationType.USER_CREATED
			}
		});

		const { sessionId, expires } = await createSession(user.id, user.role);
		cookies.set(SessionId, sessionId, { path: '/', httpOnly: true, expires });

		return message(form, 'Account created');
	}
} satisfies Actions;
