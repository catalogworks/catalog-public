import type { InsertUserParams } from "../types/gql/mutations/insertUsers";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const insertUsers = async (
  users: InsertUserParams[],
  isDev: boolean,
) => {
  const mutation = `
mutation CreateUsers($users: [users_insert_input!]!) {
  insert_users(objects: $users) {
    returning {
       id
    }
  }
}
`;

  for (const user of users) user.is_dev = isDev;

  return await makeGqlRequest(mutation, { users }, { isAdmin: true });
};
