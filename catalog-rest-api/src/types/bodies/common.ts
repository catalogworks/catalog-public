import type { EditReleaseBody } from "./editRelease";
import type { UploadCRArtworkBody } from "./uploadCRArtwork.ts";
import type { UploadCRAudioBody } from "./uploadCRAudio.ts";
import type { UploadReleaseBody } from "./uploadRelease";
import type {
  UploadTrackBody,
  UploadTrackChunksBody,
} from "../../routes/uploadTrack";
import type { DeployCRContractBody } from "./deployCRContract.ts";
import type { PurchaseTrackBody } from "./onPurchaseTrack.ts";
import type { FundArweaveBody } from "./fundArweave.ts";
import type { SetupCRAlbumBody } from "./setupCRAlbum.ts";
import type { SetupCRTrackBody } from "./setupCRTrack.ts";
import type { DistributeSplitsBody } from "./distributeSplits.ts";
import type { UploadProfileHeaderBody } from "./uploadProfileHeader.ts";

export type UploadBody =
  | UploadCRAudioBody
  | UploadCRArtworkBody
  | UploadTrackBody
  | UploadTrackChunksBody
  | UploadReleaseBody
  | EditReleaseBody
  | DeployCRContractBody
  | SetupCRAlbumBody
  | SetupCRTrackBody
  | DistributeSplitsBody
  | FundArweaveBody
  | PurchaseTrackBody
  | UploadProfileHeaderBody;
