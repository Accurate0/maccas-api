import { AddOffer, GetOfferCode, RemoveOffer } from '$lib/graphql/operations';
import { request } from '$lib/server/graphql';
import { prisma } from '$lib/server/prisma';
import { json } from '@sveltejs/kit';

export type AddOfferResponse = {
	code: string;
	id: string;
};

export async function GET(event) {
	const {
		params: { offerId },
		locals
	} = event;

	const user = await prisma.user.findUniqueOrThrow({
		where: { id: locals.session.userId },
		include: { config: true }
	});
	const { data } = await request(event, GetOfferCode, {
		id: offerId,
		storeId: user.config?.storeId ?? 'must be set'
	});

	if (!data?.maccasOfferById.code) {
		return new Response(null, { status: 500 });
	}

	return json({ code: data.maccasOfferById.code });
}

export async function POST(event) {
	const {
		params: { offerId },
		locals
	} = event;

	if (Number.isNaN(Number(offerId))) {
		return new Response('Invalid body', { status: 400 });
	}

	const user = await prisma.user.findUniqueOrThrow({
		where: { id: locals.session.userId },
		include: { config: true }
	});
	const { data } = await request(event, AddOffer, {
		offerPropositionId: Number(offerId),
		storeId: user.config?.storeId ?? 'must be set'
	});

	if (!data?.maccasAddOffer.code) {
		return new Response(null, { status: 500 });
	}

	return json({ code: data.maccasAddOffer.code, id: data.maccasAddOffer.id });
}

export async function DELETE(event) {
	const {
		params: { offerId },
		locals
	} = event;

	const user = await prisma.user.findUniqueOrThrow({
		where: { id: locals.session.userId },
		include: { config: true }
	});
	const { data } = await request(event, RemoveOffer, {
		id: offerId,
		storeId: user.config?.storeId ?? 'must be set'
	});

	if (!data?.maccasRemoveOffer) {
		return new Response(null, { status: 500 });
	}

	return new Response(null, { status: 204 });
}
