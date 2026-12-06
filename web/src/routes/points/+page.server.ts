import { GetPoints } from '$lib/graphql/operations';
import { request } from '$lib/server/graphql';

export const load = async (event) => {
	const showPoints = await event.parent().then((p) => p.showPoints);
	if (!showPoints) {
		return { points: Promise.resolve([] as const) };
	}

	const data = request(event, GetPoints, { minimumCurrentPoints: 2500 });

	return {
		points: data.then((c) => c.data?.maccasPoints)
	};
};
