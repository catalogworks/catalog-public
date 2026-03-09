import { DB_ERROR } from "../constants/jobErrors";
import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";
import { CustomError } from "../utils/jobs/jobErrors";

export interface QueryArgs {
  bearerToken?: string;
  isAdmin?: boolean;
}

const constructHeaders = ({ bearerToken, isAdmin }: QueryArgs) => {
  const baseHeaders = {
    "Content-Type": "application/json",
  };

  return bearerToken
    ? {
        ...baseHeaders,
        Authorization: `Bearer ${bearerToken}`,
      }
    : isAdmin
      ? {
          ...baseHeaders,
          "x-hasura-admin-secret": process.env
            .CATALOG_PROD_HASURA_ADMIN_SECRET as string,
        }
      : baseHeaders;
};

export const makeGqlRequest = async <T extends {}, R>(
  query: string,
  variables: T,
  args: QueryArgs = {},
): Promise<R> => {
  const headers = constructHeaders(args);

  const body = JSON.stringify({ query, variables });

  try {
    const response = await fetchFromCatalogAPI<R>({
      method: "POST",
      headers: headers,
      body: body,
    });

    return response.data;
  } catch (error) {
    console.error(error);
    if (error instanceof Error) {
      throw new CustomError(DB_ERROR, error.message);
    }
    throw error;
  }
};
