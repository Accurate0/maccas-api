import { HoudiniClient } from '$houdini';

// Houdini 2 takes no `url` here; the API URL is runtime private env, so `init` in
// hooks.server.ts sets `client.url` (read by the fetch plugin on every request).
export default new HoudiniClient({
	fetchParams({ session }) {
		return {
			headers: {
				Authorization: `Bearer ${session?.accessToken}`
			}
		};
	}
});
