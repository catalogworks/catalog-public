export const HASURA_HEADERS = {
  "Content-Type": "application/json",
  "x-hasura-admin-secret": process.env
    .CATALOG_PROD_HASURA_ADMIN_SECRET as string,
};
