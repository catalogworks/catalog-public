import type { SplitsCreation } from "../types/splits";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const storeSplits = async (splits: SplitsCreation[]) => {
  const mutation = `
mutation CreateSplitsCreations($splits: [splits_creation_insert_input!]!) {
  insert_splits_creation(objects: $splits,
    on_conflict: {
      constraint: splits_creation_pkey
      update_columns: [transaction_hash]
  }) {
    affected_rows
  }
}
`;

  return await makeGqlRequest(mutation, { splits }, { isAdmin: true });
};
