import { initGraphQLTada } from 'gql.tada';
import type { introspection } from './graphql-env.d.ts';

export const graphql = initGraphQLTada<{
	introspection: introspection;
	scalars: {
		UUID: string;
		NaiveDateTime: string;
	};
}>();

export type { FragmentOf, ResultOf, VariablesOf } from 'gql.tada';
