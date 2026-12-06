import { env } from '$env/dynamic/private';
import { print } from '@0no-co/graphql.web';
import type { RequestEvent } from '@sveltejs/kit';
import type { TadaDocumentNode } from 'gql.tada';

export type GraphQLError = {
	message: string;
	path?: (string | number)[];
	extensions?: Record<string, unknown>;
};

export type GraphQLResult<Result> = {
	data: Result | null;
	errors?: GraphQLError[];
};

// operations without variables can be called without passing any
type VariablesArg<Variables> = object extends Variables
	? [variables?: Variables]
	: [variables: Variables];

/**
 * Sends a GraphQL operation to the API as the signed in user. GraphQL errors are returned
 * rather than thrown, so callers decide how to handle missing data.
 */
export const request = async <Result, Variables>(
	event: RequestEvent,
	document: TadaDocumentNode<Result, Variables>,
	...[variables]: VariablesArg<Variables>
): Promise<GraphQLResult<Result>> => {
	const definition = document.definitions[0];
	const operationName =
		definition?.kind === 'OperationDefinition' ? definition.name?.value : undefined;

	const response = await event.fetch(`${env.API_BASE_URL}/graphql`, {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			accept: 'application/graphql-response+json, application/json',
			...(event.locals.session?.accessToken
				? { authorization: `Bearer ${event.locals.session.accessToken}` }
				: {})
		},
		body: JSON.stringify({ query: print(document), variables: variables ?? {}, operationName })
	});

	const body = (await response.json()) as Partial<GraphQLResult<Result>>;
	return { data: body.data ?? null, errors: body.errors };
};
