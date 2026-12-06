import { env } from '$env/dynamic/private';

export const requireEnv = (name: string): string => {
	const value = env[name];
	if (!value) {
		throw new Error(`missing required environment variable ${name}`);
	}
	return value;
};
