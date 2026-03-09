import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";

interface Token {
  id: string;
  owner: string;
}

interface SquidwardResponse {
  squidward_: {
    token: Token[];
  };
}

export const checkIfContentMinted = async (contentHash: string) => {
  const query = `
      query GetNFTByContentHash($contentHash: String!) {
        squidward_ {
          token(where: {
            _and: [
              { owner: { _neq: "0x0000000000000000000000000000000000000000" } },
              { 
                _or: [
                  { media: { content_hash: { _eq: $contentHash } } },
                  { cnft: { content_hash: { _eq: $contentHash } } }
                ]
              }
            ]
          }) {
            id
            owner
          }
        }
      }
    `;

  const headers = {
    "Content-Type": "application/json",
  };

  const body = JSON.stringify({
    query: query,
    variables: { contentHash: contentHash },
  });

  try {
    const response = await fetchFromCatalogAPI<SquidwardResponse>({
      method: "POST",
      headers: headers,
      body: body,
    });

    const result = response;

    console.log(result);

    const tokens = result.data.squidward_.token;
    const isMinted = tokens.length > 0;

    console.log(
      `Token existence check: ${isMinted}, Token count: ${tokens.length}`,
    );

    return isMinted;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
