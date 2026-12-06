import { GetAccountCode } from '$lib/graphql/operations';
import { request } from '$lib/server/graphql';
import { prisma } from '$lib/server/prisma.js';
import { Role } from '$lib/server/generated/prisma/client';
import { json } from '@sveltejs/kit';

export type AddOfferResponse = {
	code: string;
	id: string;
};

export async function GET(event) {
	const {
		params: { accountId },
		locals
	} = event;

	const config = await prisma.config.findUnique({
		where: { userId: locals.session.userId },
		include: { User: true }
	});

	if (!config || !config.storeId) {
		return new Response(null, { status: 400 });
	}

	if (!config.User?.role.some((role) => role === Role.POINTS)) {
		return new Response(null, { status: 403 });
	}

	const { data } = await request(event, GetAccountCode, { accountId, storeId: config.storeId });
	if (!data?.maccasPointsByAccountId.code) {
		return new Response(null, { status: 500 });
	}

	return json({ code: data?.maccasPointsByAccountId.code });
}
