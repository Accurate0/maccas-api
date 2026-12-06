import { GetOffers } from '$lib/graphql/operations';
import { request } from '$lib/server/graphql';

export const load = async (event) => {
	const data = request(event, GetOffers);

	return {
		offers: data.then((c) => c.data?.maccasOffers),
		categories: data.then((c) => c.data?.maccasCategories)
	};
};
