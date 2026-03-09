// Sentry must be imported first!
import "./instrument";

import { cors as corsplugin } from "@elysiajs/cors";
import { serverTiming } from "@elysiajs/server-timing";
import { swagger } from "@elysiajs/swagger";
import { Elysia } from "elysia";
import { checkAudioRoute } from "./routes/checkAudio";
import { files } from "./routes/files";
import { health } from "./routes/health";
import { jobData } from "./routes/jobData";
import { jobStatus } from "./routes/jobStatus";
import { uploadImageFileRoute } from "./routes/uploadImageFile";
import { uploadProfilePictureRoute } from "./routes/uploadProfilePicture";
import { uploadTrackRoute } from "./routes/uploadTrack";
import { uploadCRAudioRoute } from "./routes/uploadCRAudio";
import { uploadReleaseRoute } from "./routes/uploadRelease";
import { uploadCRArtworkRoute } from "./routes/uploadCRArtwork";
import { editReleaseRoute } from "./routes/editRelease";
import { removeJobsRoute } from "./routes/removeJobs";
import { deployCRContractRoute } from "./routes/engine/deployCRContract";
import { onPurchaseTrackRoute } from "./routes/engine/onPurchaseTrack";
import { onPurchaseAlbumRoute } from "./routes/engine/onPurchaseAlbum";
import { onPurchaseCosignTokenRoute } from "./routes/engine/onPurchaseCosignToken";
import { setupCRAlbumRoute } from "./routes/engine/setupCRAlbum";
import { setupCRTrackRoute } from "./routes/engine/setupCRTrack";
import { updateCRPayoutRoute } from "./routes/engine/updatePayoutAddress";
import { paypalWebhookReceiverRoute } from "./routes/paypalWebhookReceiver";
import { distributeSplitsRoute } from "./routes/engine/distributeSplits";
import { updateCRReferralRewardRoute } from "./routes/engine/updateCRReferralReward";
import { fundArweaveRoute } from "./routes/fundArweave";
import { withdrawUSDCRoute } from "./routes/engine/withdrawUSDC";
import { uploadProfileHeaderRoute } from "./routes/uploadProfileHeader";
import { uploadReleaseBackgroundRoute } from "./routes/uploadReleaseBackground";
import { presignedUrlRoute } from "./routes/presignedUrl";
import { submit7702UpgradeRoute } from "./routes/engine/submit7702Upgrade";

import { MAX_BODY_SIZE } from "./config/fileSize";
import { workerEvents } from "./workers/logging";

import { pinoLogger } from "./config/logging";
import { gracefulWorkersShutdown } from "./workers/shutdown";
import { sentryRouteErrorCapture } from "./utils/sentry/sentryRouteErrorCapture";

const app = new Elysia()
  .use(
    sentryRouteErrorCapture({
      captureValidationErrors: true,
      captureParseErrors: true,
      includeRequestDetails: true,
      includeBodies: true,
      stripFilesFromBodies: true,
    }),
  )
  .use(corsplugin())
  .use(pinoLogger.into())
  .use(
    swagger({
      documentation: {
        info: {
          title: "catalog upload API",
          version: "2.0.0",
          description: "API for uploading tracks on Catalog",
          license: {
            name: "Proprietary",
            url: "https://catalog.works/terms",
          },
        },
      },
    }),
  )
  .use(serverTiming())
  // .use(rateLimit())
  .use(health)
  .group(
    "/api/v2",
    (app) =>
      app
        .use(checkAudioRoute)
        .use(uploadTrackRoute)
        .use(uploadCRAudioRoute)
        .use(editReleaseRoute)
        .use(uploadCRArtworkRoute)
        .use(uploadReleaseRoute)
        .use(jobStatus)
        .use(jobData)
        .use(files)
        .use(removeJobsRoute)
        .use(uploadImageFileRoute)
        .use(deployCRContractRoute)
        .use(uploadProfilePictureRoute)
        .use(setupCRTrackRoute)
        .use(setupCRAlbumRoute)
        .use(paypalWebhookReceiverRoute)
        .use(fundArweaveRoute)
        .use(withdrawUSDCRoute)
        .use(distributeSplitsRoute)
        .use(uploadProfileHeaderRoute)
        .use(uploadReleaseBackgroundRoute)
        .use(presignedUrlRoute)
        .use(updateCRReferralRewardRoute)
        .use(submit7702UpgradeRoute),
    //      .use(onPurchaseAlbumRoute)
    //      .use(onPurchaseTrackRoute),
  );

app.listen({
  port: Number((process.env.PORT as string) || 8080),
  hostname: process.env.HOSTNAME || "0.0.0.0",
  maxRequestBodySize: MAX_BODY_SIZE,
});

console.log(
  `
  (ง ๏︵๏)ง catalog upload API v2:  ${app.server?.hostname}:${app.server?.port}
  current time (local): ${new Date().toLocaleString()}
  current time (UTC): ${new Date().toLocaleString("en-US", { timeZone: "UTC" })}
  `,
);

workerEvents();

// Graceful shutdown for workers
process.on("SIGINT", () => {
  gracefulWorkersShutdown("SIGINT");
});
process.on("SIGTERM", () => {
  gracefulWorkersShutdown("SIGTERM");
});
