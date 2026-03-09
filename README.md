# Catalog

## Getting Started

This repository hosts a monorepo for Catalog 

### Catalog Rest API: [catalog-rest-api](./catalog-rest-api)
Bun-based REST API handling media uploads (audio/artwork to Arweave and Filebase), on-chain operations via Thirdweb Engine (contract deployment, purchases, splits, withdrawals), PayPal webhook processing, and background job management via BullMQ. Provides authenticated endpoints for the catalog-radio app.

### Hasura: [hasura](./hasura/)
Hasura Cloud configuration for the `catalog-prod` database, providing a unified GraphQL API to the `catalog-radio` Next.js app. Includes local Docker development environment and database migration management.

### Legacy Marketplace App: [catalog](./catalog)
Legacy Next.js application powering the original [catalog.works](https://legacy.catalog.works) marketplace for 1/1 records.

## Secrets

You will need to add two secrets to your GitHub Codespaces settings. These secrets are used to authenticate with the Doppler and Heroku CLIs (within the context of the Codespaces container associated with the branch you're working on). You can find more information about GitHub secrets [here](https://docs.github.com/en/actions/reference/encrypted-secrets), and about Codespaces secrets [here](https://docs.github.com/en/codespaces/managing-your-codespaces/managing-encrypted-secrets-for-your-codespaces).

- `DOPPLER_TOKEN` is used by the Doppler CLI. Read more about Doppler service tokens [here](https://docs.doppler.com/docs/service-tokens).
- `HEROKU_API_KEY` is used by the Heroku CLI. Read more about Hasura CLI authentication [here](https://devcenter.heroku.com/articles/authentication).

