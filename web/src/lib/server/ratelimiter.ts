import { building } from '$app/environment';
import { requireEnv } from './env';
import { RetryAfterRateLimiter as RateLimiterObject } from 'sveltekit-rate-limiter/server';

export const RateLimiter = new RateLimiterObject({
	IP: [20, 'h'],
	IPUA: [10, 'm'],
	cookie: {
		name: 'session-limit',
		// env isn't available while building, only at runtime
		secret: building ? '' : requireEnv('AUTH_SECRET'),
		rate: [5, 'm'],
		preflight: true
	}
});
