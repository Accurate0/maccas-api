import type { Role } from '$lib/server/generated/prisma/client';
import { randomBytes } from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma } from './prisma';
import { requireEnv } from './env';

export const SessionId = 'session-id';

export const createSession = async (
	userId: string,
	role: Role[],
	impersonatingUserId: string | undefined = undefined
) => {
	const sessionId = randomBytes(64).toString('base64');
	const sevenDaysInMs = 604800000;
	const expires = new Date(Date.now() + sevenDaysInMs);
	const accessToken = jwt.sign({ userId, sessionId, role }, requireEnv('AUTH_SECRET'), {
		expiresIn: sevenDaysInMs / 1000,
		issuer: 'Maccas Web',
		audience: 'Maccas API',
		subject: 'Maccas API'
	});

	await prisma.session.create({
		data: {
			userId,
			id: sessionId,
			expires,
			accessToken,
			impersonatorUserId: impersonatingUserId
		}
	});

	return { sessionId, expires };
};
