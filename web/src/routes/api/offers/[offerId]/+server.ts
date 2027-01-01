import { AddOffer, GetOfferCode, RemoveOffer } from '$lib/graphql/operations';
import { request, type GraphQLError } from '$lib/server/graphql';
import { prisma } from '$lib/server/prisma';
import { json } from '@sveltejs/kit';
import { z } from 'zod';

export type AddOfferResponse = {
	code: string;
	id: string;
};

const rejections: Record<string, string> = {
	OFFER_UNAVAILABLE: 'Not available at this store',
	OFFER_LIMIT_REACHED: 'Too many active offers'
};

const isOfferId = (offerId: string) => z.guid().safeParse(offerId).success;

const invalidOffer = () => json({ message: 'Invalid offer' }, { status: 400 });

const failed = (errors?: GraphQLError[]) => {
	const code = errors?.[0]?.extensions?.code;
	const message = typeof code === 'string' ? rejections[code] : undefined;

	return message
		? json({ message }, { status: 409 })
		: json({ message: 'Something went wrong' }, { status: 502 });
};

export async function GET(event) {
	const {
		params: { offerId },
		locals
	} = event;

	if (!isOfferId(offerId)) {
		return invalidOffer();
	}

	const user = await prisma.user.findUniqueOrThrow({
		where: { id: locals.session.userId },
		include: { config: true }
	});
	const { data, errors } = await request(event, GetOfferCode, {
		id: offerId,
		storeId: user.config?.storeId ?? 'must be set'
	});

	if (!data?.maccasOfferById.code) {
		return failed(errors);
	}

	return json({ code: data.maccasOfferById.code });
}

export async function POST(event) {
	const {
		params: { offerId },
		locals
	} = event;

	if (Number.isNaN(Number(offerId))) {
		return invalidOffer();
	}

	const user = await prisma.user.findUniqueOrThrow({
		where: { id: locals.session.userId },
		include: { config: true }
	});
	const { data, errors } = await request(event, AddOffer, {
		offerPropositionId: Number(offerId),
		storeId: user.config?.storeId ?? 'must be set'
	});

	if (!data?.maccasAddOffer.code) {
		return failed(errors);
	}

	return json({ code: data.maccasAddOffer.code, id: data.maccasAddOffer.id });
}

export async function DELETE(event) {
	const {
		params: { offerId },
		locals
	} = event;

	if (!isOfferId(offerId)) {
		return invalidOffer();
	}

	const user = await prisma.user.findUniqueOrThrow({
		where: { id: locals.session.userId },
		include: { config: true }
	});
	const { data, errors } = await request(event, RemoveOffer, {
		id: offerId,
		storeId: user.config?.storeId ?? 'must be set'
	});

	if (!data?.maccasRemoveOffer) {
		return failed(errors);
	}

	return new Response(null, { status: 204 });
}
