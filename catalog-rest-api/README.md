# catalog-rest-api

workspace for rest API v2. 

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```
Note: running `catalog-rest-api` directly is discouraged, as it may execute production jobs via the production Redis instance. 

## Running via Docker

First run `hasura` locally via docker. For more information see instructions [here](../hasura/)

To run locally with the `catalog-radio` Next.js application
```bash
# /catalog
# launch hasura via docker
yarn dcs-local
yarn dcu-local

# launch the rest-api via docker
bun dev:docker:local

# Then update REST_API_URL in catalog-radio/apps/next-app/next.config.ts to "http://localhost:8281"
# /catalog-radio
pnpm next:dev
```

This project was created using `bun init` in bun v1.0.29. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.

## Upload Flow

Uploading a release to Catalog is a multi-stage process, kicked off in the `/upload` route in the `catalog-radio` app: 
1. Creator adds audio files in the upload flow, triggering `/api/v2/presignedUrl` which uploads the lossless audio directly to `filebase`
2. Creator calls `/api/v2/uploadCRAudio` with the `filebase hash`, which uploads the lossy audio to `arweave`. 
3. Creator calls `/api/v2/uploadCRArtwork` with the image, which uploads the image to `arweave`.
4. Creator completes the rest of the flow and hits `publish` or `save`, which triggers `/api/v2/uploadRelease`
  - The `release` is saved as a `private` release, until we get signatures.
  - If the release is set to become `public`, we collect signatures from the creator and then mark the release as `public` in the db. 
  - Once public, `release` can now be purchased. 
  - The first purchase will trigger the album to be setup on-chain, with any needed splits deployed.

## API Documentation

The catalog-rest-api creates a server with various endpoints used throughout our app. All routes are prefixed with `/api/v2` and require JWT bearer token authentication via the `Authorization: Bearer <token>` header (except health check endpoints).

**Base URL:** `http://localhost:8080/api/v2`

**OpenAPI/Swagger Documentation:** Available at `/swagger`

---

### PayPal Webhook Integration

Handles webhook events from PayPal for payment processing.

| Route | Method | Description | Auth Required |
|-------|--------|-------------|---------------|
| `/api/v2/paypalWebhookReceiver` | POST | Receives and processes PayPal webhook events for purchases | No* |

Webhook verification is handled via PayPal signature validation

**Response:**
- `200`: `{ message: string, jobId: string }`
- `202`: `{ message: string }`
- `400/500`: `{ error: string }`

---

### On-Chain Operations

These endpoints handle smart contract interactions on Base and Base Sepolia chains via Thirdweb Engine.

#### Contract Setup & Deployment

| Route | Method | Description | Auth Required | Artist Only |
|-------|--------|-------------|---------------|-------------|
| `/api/v2/setupCRTrack` | POST | Setup track configuration prior to injected wallet purchase | Yes | No |
| `/api/v2/setupCRAlbum` | POST | Setup album mint configuration | Yes | No |
| `/api/v2/deployCRContract` | POST | Deploy a CRContract for a user on specified chain | Yes | No |

**setupCRTrack Parameters:**
```json
{
  "trackId": "string",
  "uuid": "string"
}
```

**setupCRAlbum Parameters:**
```json
{
  "releaseId": "string",
  "uuid": "string"
}
```

**deployCRContract Parameters:**
```json
{
  "chainId": "number",
  "uuid": "string"
}
```

#### Payouts & Funds Management

| Route | Method | Description | Auth Required | Admin Only |
|-------|--------|-------------|---------------|------------|
| `/api/v2/withdrawUSDC` | POST | Withdraw USDC on behalf of user | Yes | No |
| `/api/v2/distributeSplits` | POST | Distribute payment splits for a user | Yes | No |
| `/api/v2/fundArweave` | POST | Fund the Arweave node for storage | Yes | Yes |

**withdrawUSDC Parameters:**
```json
{
  "chainId": "number",
  "uuid": "string"
  // Additional withdrawal parameters from request body
}
```

**distributeSplits Parameters:**
```json
{
  "chainId": "number",
  "splitAddresses": ["string"],
  "uuid": "string"
}
```

**fundArweave Parameters:** (Admin only)
```json
{
  "amount": "string",
  "chainId": "number",
  "uuid": "string"
}
```

#### Referrals & Account Management

| Route | Method | Description | Auth Required | Artist Only |
|-------|--------|-------------|---------------|-------------|
| `/api/v2/updateCRReferralReward` | POST | Update referral reward settings for user | Yes | Yes |
| `/api/v2/submit7702Upgrade` | POST | Upgrade EOA to EIP-7702 with signature | Yes | No |

**updateCRReferralReward Parameters:**
```json
{
  "userId": "string",
  "enabled": "boolean",
  "uuid": "string",
  "chainId": "number"
}
```

**submit7702Upgrade Parameters:**
```json
{
  "userId": "string",
  "upgradingAddress": "string",
  "upgradeSignature": {
    "address": "string",
    "chainId": "number",
    "nonce": "number",
    "r": "string",
    "s": "string",
    "v": "number",
    "yParity": "number"
  },
  "uuid": "string",
  "chainId": "number"
}
```

---

### Upload Flow 

Endpoints for uploading tracks, albums, and their associated audio/artwork files.
#### Release Upload & Management

| Route | Method | Description | Auth Required | Artist Only |
|-------|--------|-------------|---------------|-------------|
| `/api/v2/uploadRelease` | POST | Submit complete release (album/EP) to be saved | Yes | Yes |
| `/api/v2/editRelease` | POST | Edit an existing release | Yes | Yes |

**uploadRelease Parameters:** (multipart/form-data)
```json
{
  "title": "string",
  "releaseDate": "ISO date string",
  "publishDate": "ISO date string",
  "description": "string",
  "tracks": ["trackId1", "trackId2"],
  "collaborators": [{"userId": "string", "role": "string"}],
  "tags": ["string"],
  "price": "number (optional)",
  "genre": "string",
  "label": "string (optional)",
  "type": "album | ep | single",
  "artworkTxId": "string",
  "artworkMimeType": "string"
}
```

**editRelease Parameters:** Same as uploadRelease, plus:
```json
{
  "releaseId": "string"
}
```

#### Audio & Artwork Upload

| Route | Method | Description | Auth Required | Artist Only |
|-------|--------|-------------|---------------|-------------|
| `/api/v2/uploadCRAudio` | POST | Upload track audio file | Yes | Yes |
| `/api/v2/uploadCRArtwork` | POST | Upload cover artwork | Yes | Yes |
| `/api/v2/uploadImageFile` | POST | Upload image file to IPFS | Yes | No |

**uploadCRAudio Parameters:** (multipart/form-data)
```
uuid: string
filebaseKey: string
audioFile: File (optional)
fileName: string
chainId: number
```

**uploadCRArtwork Parameters:** (multipart/form-data)
```
uuid: string
imageFile: File
chainId: number
```

**uploadImageFile Parameters:** (multipart/form-data)
```
path: string (must contain userId)
file: File
```

**Response:**
```json
{
  "url": "string (IPFS URL)"
}
```

#### Presigned URL Generation

| Route | Method | Description | Auth Required |
|-------|--------|-------------|---------------|
| `/api/v2/presignedUrl` | POST | Generate presigned URL for direct S3/Filebase upload | Yes |

Lossless audio is uploaded directly from the client's upload flow to `Filebase`, using this endpoint. 

**Parameters:**
```json
{
  "fileName": "string",
  "mimeType": "string",
  "fileSize": "number"
}
```

**Response:**
```json
{
  "presignedUrl": "string",
  "key": "string",
  "bucket": "string",
  "expiresIn": "number"
}
```

#### Job Status & Management

| Route | Method | Description | Auth Required |
|-------|--------|-------------|---------------|
| `/api/v2/uploadJobStatus/:id` | GET | Get status of an upload job | Yes |
| `/api/v2/uploadJobProgress/:id` | GET | Get progress of an upload job | Yes |
| `/api/v2/uploadJobProgressStream/:id` | GET | Stream progress updates (Server-Sent Events) | Yes |
| `/api/v2/uploadJobData/:id` | GET | Get job data/metadata | Yes |
| `/api/v2/uploadJobsForUser/:id` | GET | Get all upload jobs for a user | Yes |
| `/api/v2/uploadJobsForUser/active/:id` | GET | Get active jobs for a user | Yes |
| `/api/v2/uploadJobsForUser/active-pending/:id` | GET | Get active or pending jobs for a user | Yes |
| `/api/v2/removeJobs` | POST | Remove jobs from queue | Yes |

**Query Parameters (for GET endpoints):**
- `type`: Job type filter (defaults to "LegacyUpload")

**removeJobs Parameters:**
```json
{
  "jobIds": ["string"]
}
```

---

### Profile Updates (Images)

Endpoints for updating user profile images.

| Route | Method | Description | Auth Required |
|-------|--------|-------------|---------------|
| `/api/v2/uploadProfilePicture` | POST | Upload/update profile picture | Yes |
| `/api/v2/uploadProfileHeader` | POST | Upload/update profile header image | Yes |
| `/api/v2/uploadReleaseBackground` | POST | Upload/update release background image | Yes |

Typically used for users setting up their own profile, however, labels can upload profile pictures, headers, and backgrounds on behalf of new artists on their roster. 

**uploadProfilePicture Parameters:** (multipart/form-data)
```
imageFile: File
uuid: string
invitedUserId: string (optional)
```

**uploadProfileHeader Parameters:** (multipart/form-data)
```
imageFile: File
uuid: string
invitedUserId: string (optional)
```

**uploadReleaseBackground Parameters:** (multipart/form-data)
```
imageFile: File
uuid: string
releaseId: string
invitedUserId: string (optional)
```

**Response:**
```json
{
  "message": "string",
  "jobId": "string"
}
```

---

### Health Check

| Route | Method | Description | Auth Required |
|-------|--------|-------------|---------------|
| `/health` | GET | Root-level health check | No |
| `/api/v2/health` | GET | API v2 health check | No |

---

## Authentication & Authorization

All API routes (except `/health` and PayPal webhooks) require JWT authentication:

**Header:**
```
Authorization: Bearer <jwt_token>
```

**Access Levels:**
- **Artist Check**: Routes marked "Artist Only" verify the user has `isArtist` or `isLabel` flag set
- **Admin Check**: Routes marked "Admin Only" require `isAdmin: true` user flag
- **Ownership Verification**: Profile and release endpoints verify user ownership before processing

---

## Background Job Processing

All upload and on-chain operations create jobs in a Redis-backed BullMQ queue system for asynchronous processing. Job status can be tracked via the job management endpoints.

Purchasing coming in via web-hooks, once validated, kick off purchase jobs: `PurchaseCRAlbum` , `PurchaseCRAlbum`, `PurchaseCosignToken`

**Job Types:**

*Upload Operations:*
- `UploadAudio`: Audio file upload
- `UploadArtwork`: Artwork/image upload
- `UploadRelease`: Release submission
- `UploadProfilePicture`: Profile picture upload
- `UploadProfileHeader`: Profile header upload
- `UploadReleaseBackground`: Release background image upload
- `EditRelease`: Edit existing release

*On-Chain Operations:*
- `DeployCRContract`: Deploy Catalog Records contract
- `SetupCRTrack`: Setup track for purchase
- `SetupCRAlbum`: Setup album for purchase
- `PurchaseCRTrack`: Process track purchase
- `PurchaseCRAlbum`: Process album purchase
- `PurchaseCosignToken`: Process cosign token purchase
- `WithdrawUSDC`: Withdraw USDC funds
- `DistributeSplits`: Distribute payment splits
- `FundArweave`: Fund Arweave storage
- `UpdateCRReferralReward`: Update referral settings
- `Submit7702Upgrade`: Submit EIP-7702 upgrade

**Job States:**
- `waiting`: Job queued, not started
- `active`: Job currently processing
- `completed`: Job finished successfully
- `failed`: Job encountered an error

---

## Thirdweb Engine

Catalog uses [Thirdweb Engine](https://portal.thirdweb.com/engine/v2) to execute blockchain transactions on Base and Base Sepolia. Thirdweb Engine is a self-hosted server (we host it on Railway) that manages transaction execution, gas optimization, nonce management, and transaction retries.

### Configuration

The following environment variables are required to connect to Thirdweb Engine:

- **`THIRDWEB_ENGINE_URL`**: The URL of your Thirdweb Engine instance (hosted on Railway in production)
- **`THIRDWEB_BACKEND_WALLET`**: The backend wallet address used to sponsor and execute transactions
- **`THIRDWEB_ENGINE_ACCESS_TOKEN`**: Authentication token for secure API access to the Engine instance

### Transaction Flow

Most purchases are processed automatically via PayPal webhook jobs (`PurchaseCRAlbum`, `PurchaseCRTrack`) which trigger Thirdweb Engine transactions after payment verification.

Additionally, several REST API endpoints directly trigger Thirdweb Engine requests:

**Contract Deployment & Setup:**
- **`/api/v2/deployCRContract`**: Deploys a new [Catalog Release Contract](https://github.com/catalogworks/catalog-release-contracts) when an artist publishes their first public release. Called after collecting the required deployment signatures from the artist.

**Purchase Preparation (Injected Wallet Purchases):**
- **`/api/v2/setupCRAlbum`**: Prepares an album for purchase when using an injected wallet (non-PayPal flow). Ensures all album tokens are configured and splits contracts are deployed. Executes the same logic as the `PurchaseCRAlbum` background job.
- **`/api/v2/setupCRTrack`**: Prepares a track for purchase when using an injected wallet (non-PayPal flow). Applies any pending token updates (e.g., price changes) and deploys required splits contracts. Executes the same logic as the `PurchaseCRTrack` background job.

**Withdrawals & Payouts:**
- **`/api/v2/distributeSplits`**: Distributes earnings from [0xSplits](https://app.splits.org/) contracts via MultiCall when an artist clicks "Withdraw to Bank" in the creator dashboard.
- **`/api/v2/withdrawUSDC`**: Transfers USDC from a user's Privy-managed wallet to their external wallet using [transferWithAuthorization](https://web3-ethereum-defi.readthedocs.io/api/usdc/_autosummary_usdc/eth_defi.usdc.eip_3009.html). Triggered when an artist clicks "Withdraw to External Wallet" in the creator dashboard.


## Backfilling Failed Purchases

When a purchase job fails, you can manually retry it using the backfill scripts. These scripts query the `purchases` table in `catalog-audit-db` to retrieve the original purchase details and re-add the job to the appropriate queue.

### Prerequisites

- Doppler configured with required secrets (`CATALOG_AUDIT_DATABASE_URL`, Redis credentials, etc.)
- The failed purchase record exists in the `purchases` table
- Workers must remain running until the job completes

### Backfill Album Purchase

Use this when an album purchase has failed and needs to be retried:

```bash
doppler run -- bun scripts/backfillAlbumPurchase.ts <buyerId> <releaseId>
```

**Example:**
```bash
doppler run -- bun scripts/backfillAlbumPurchase.ts 0x45fc43177eb8d9105d28d13ce95133845a7d163f 49a7f0f6-95bb-4e80-9c8d-ab5fcd005ba9
```

### Backfill Track Purchase

Use this when a track purchase has failed and needs to be retried:

```bash
doppler run -- bun scripts/backfillTrackPurchase.ts <buyerId> <trackId>
```

**Example:**
```bash
doppler run -- bun scripts/backfillTrackPurchase.ts 0x8a5847fd0e592b058c026c5fdc322aee834b87f5 3404e97b-fb17-47e6-97f1-aa4a97c89170
```

### Important Notes

- **⚠️ Verify payment first**: Purchases are fulfilled using our team's wallet. Before running a backfill script, ensure the buyer has actually paid and the purchase record is legitimate. Running this script will execute a real on-chain purchase transaction.
- **Wait for completion**: Do not close the process until the job has been picked up and processed by the worker. The scripts will wait ~15 seconds for worker initialization and job pickup.
- **Status warning**: If the purchase status is already `confirmed`, the script will warn you but proceed anyway. Double-check to avoid duplicate processing.
- **Database lookup**: The scripts automatically fetch `paypal_order_id` and `purchase_price` from the `purchases` table based on the provided buyer and track/release IDs.


