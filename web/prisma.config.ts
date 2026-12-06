import { defineConfig } from 'prisma/config';

export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: {
		path: 'prisma/migrations'
	},
	datasource: {
		// migrations bypass the pooler, the app itself connects with DATABASE_URL
		url: process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL
	}
});
