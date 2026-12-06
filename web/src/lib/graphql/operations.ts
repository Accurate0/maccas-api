import { graphql } from '.';

export const GetOffers = graphql(`
	query GetOffers {
		maccasOffers {
			shortName
			imageUrl
			count
			offerPropositionId
			validFrom
			validTo
			categories
			price
		}

		maccasCategories
	}
`);

export const GetPoints = graphql(`
	query GetPoints($minimumCurrentPoints: Int!) {
		maccasPoints(filter: { minimumCurrentPoints: $minimumCurrentPoints }) {
			currentPoints
			accountId
		}
	}
`);

export const LocationByText = graphql(`
	query LocationByText($query: String!) {
		maccasLocation {
			text(input: { query: $query }) {
				name
				storeNumber
				address
			}
		}
	}
`);

export const LocationByCoordinates = graphql(`
	query LocationByCoordinates($latitude: Float!, $longitude: Float!) {
		maccasLocation {
			coordinate(input: { lat: $latitude, lng: $longitude }) {
				name
				storeNumber
				address
				distance
			}
		}
	}
`);

export const StoreById = graphql(`
	query StoreById($storeId: String!) {
		maccasLocation {
			storeId(input: { storeId: $storeId }) {
				name
			}
		}
	}
`);

export const GetOfferCode = graphql(`
	query GetOfferCode($id: UUID!, $storeId: String!) {
		maccasOfferById(input: { id: $id, storeId: $storeId }) {
			code
		}
	}
`);

export const AddOffer = graphql(`
	mutation AddOffer($offerPropositionId: Int!, $storeId: String!) {
		maccasAddOffer(input: { offerPropositionId: $offerPropositionId, storeId: $storeId }) {
			id
			code
		}
	}
`);

export const RemoveOffer = graphql(`
	mutation RemoveOffer($id: UUID!, $storeId: String!) {
		maccasRemoveOffer(input: { id: $id, storeId: $storeId })
	}
`);

export const GetAccountCode = graphql(`
	query GetAccountCode($accountId: UUID!, $storeId: String!) {
		maccasPointsByAccountId(accountId: $accountId, storeId: $storeId) {
			code
		}
	}
`);
