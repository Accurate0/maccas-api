import { env } from '$env/dynamic/private';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '$lib/server/generated/prisma/client';

const globalForPrisma = globalThis as unknown as {
	prisma: PrismaClient | undefined;
};

export const prisma =
	globalForPrisma.prisma ??
	new PrismaClient({
		adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
		log: env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
	});
