import type { InsertCRContractForUser } from "../types/gql/mutations/insertCRContractForUsers";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const insertCRContractForUser = async (
  crContract: InsertCRContractForUser,
  bearerToken: string,
) => {
  const mutation = `
mutation CreateCRContract($crContracts: [cr_contracts_insert_input!]!) {
  insert_cr_contracts(objects: $crContracts) {
    returning {
      contract_address
    }
  }
}
`;

  return await makeGqlRequest(
    mutation,
    { crContracts: [crContract] },
    { bearerToken },
  );
};
