import { redisConnectionUpload } from "../../config/redis";

const PREFIX = "artist_lock";

export const acquireAlbumLockForJobId = async (
  releaseId: string,
  jobId: string,
  lockTTL = 2 * 60 * 1000, // TTL in ms
) => {
  const lockKey = `${PREFIX}:${releaseId}`;
  const result = await redisConnectionUpload.set(
    lockKey,
    jobId,
    "PX",
    lockTTL,
    "NX", // will fail if it is already set
  );
  return result === "OK";
};

export const releaseAlbumLock = async (releaseId: string) => {
  const lockKey = `${PREFIX}:${releaseId}`;

  await redisConnectionUpload.del(lockKey);
};
