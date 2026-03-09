import { uploadTrackWorker } from "./uploadTrackWorker";

// Shuts down workers gracefully to minimize risk of stale jobs
export const gracefulWorkersShutdown = async (signal: string) => {
  console.log(`Received ${signal}, closing workers and server...`);
  await Promise.all([uploadTrackWorker.close()]);
  console.log("Workers closed \n");
  process.exit(0);
};
