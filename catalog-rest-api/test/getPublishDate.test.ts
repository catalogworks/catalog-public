import { getReleasePublishDate } from "../src/utils/mutation/release";
import { getTrackPublishDate } from "../src/utils/mutation/track";

import { describe, expect, it } from "bun:test";
import type { UploadReleaseJobData } from "../src/workers/uploadReleaseWorker";
import type { ReleaseVisiblity } from "../src/types/bodies/uploadRelease";

const track1: UploadReleaseJobData["tracks"][0] = {
  slug: "sluggy3",
  title: "track3",
  duration: 12,
  arweaveTxIdLosslessAudio: "tx1",
  arweaveTxIdCompressedAudio: "tx2",
  mimeType: "audio/WAV",
  tags: ["fake tag"],
  collaborators: [],
  bpm: 120,
  price: 12,
  payoutAddress: "0x1234",
  publishDate: "2024-12-04",
  releaseDate: "2024-12-04",
};

export const createJobData = (
  tracks: UploadReleaseJobData["tracks"],
  releaseVisibility: ReleaseVisiblity,
  releaseDate: string | undefined,
  publishDate: string | undefined,
): UploadReleaseJobData => {
  return {
    releaseId: "releaseId",
    title: "title",
    price: 1,
    tracks,
    collaborators: [],
    description: "description",
    artworkTxId: "artwork",
    artworkMimeType: "image/jpeg",
    tags: ["fake tag"],
    releaseDate: releaseDate,
    type: "Single",
    genre: "fake genre",
    releaseVisibility,
    publishDate: publishDate,
    artist: "0xArtist",
    userId: "0xArtist",
    isDev: true,
    bearerEncrypted: { iv: "iv", encrypted: "yo", authTag: "ay" },
    shortURL: "shortURL",
    releasePayoutAddress: "0x1234",
  };
};

describe("getReleasePublishDate", async () => {
  it("private releases have no publish date", async () => {
    const publishDate = getReleasePublishDate(
      createJobData(
        [track1],
        "Private",
        new Date(2024, 11, 4).toISOString(),
        undefined,
      ),
    );
    expect(publishDate).toBeUndefined();
  });

  it("public releases with existing publish date should not change", async () => {
    const existingPublishDate = new Date(10, 4, 2024).toISOString();
    const publishDate = getReleasePublishDate(
      createJobData(
        [track1],
        "Public",
        new Date(2024, 11, 4).toISOString(),
        existingPublishDate,
      ),
    );
    expect(publishDate).toBe(existingPublishDate);
  });

  it("private releases with existing publish date should not change", async () => {
    const existingPublishDate = new Date(10, 4, 2024).toISOString();
    const publishDate = getReleasePublishDate(
      createJobData(
        [track1],
        "Private",
        new Date(2024, 11, 4).toISOString(),
        existingPublishDate,
      ),
    );
    expect(publishDate).toBe(existingPublishDate);
  });

  it("public releases with no publish date and valid releaseDate in past should use now", async () => {
    const existingPublishDate = undefined;
    const now = new Date(2024, 11, 3);
    const publishDate = getReleasePublishDate(
      createJobData(
        [track1],
        "Public",
        new Date(2024, 11, 1).toISOString(),
        existingPublishDate,
      ),
      now,
    );
    expect(publishDate).toBe(now.toISOString());
  });

  it("public releases with no publish date and valid releaseDate in future should use releaseDate", async () => {
    const existingPublishDate = undefined;
    const now = new Date(2024, 11, 3);
    const releaseDate = new Date(2024, 11, 4).toISOString();
    const publishDate = getReleasePublishDate(
      createJobData([track1], "Public", releaseDate, existingPublishDate),
      now,
    );
    expect(publishDate).toBe(releaseDate);
  });
});

///
/**  tests for track variant of function  */
///
//
describe("getTrackPublishDate", async () => {
  it("private tracks have no publish date", async () => {
    const releaseDate = new Date(2024, 11, 4).toISOString();
    const track = {
      ...track1,
      private: true,
      releaseDate,
      publishDate: undefined,
    };
    const publishDate = getTrackPublishDate(
      track,
      createJobData([track], "Private", releaseDate, undefined),
    );
    expect(publishDate).toBeUndefined();
  });

  it("public tracks with existing publish date should not change", async () => {
    const existingPublishDate = new Date(10, 4, 2024).toISOString();
    const releaseDate = new Date(2024, 11, 4).toISOString();
    const track = {
      ...track1,
      private: false,
      releaseDate,
      publishDate: existingPublishDate,
    };
    const publishDate = getTrackPublishDate(
      track,
      createJobData([track], "Public", releaseDate, existingPublishDate),
    );
    expect(publishDate).toBe(existingPublishDate);
  });

  it("private tracks with existing publish date should not change", async () => {
    const existingPublishDate = new Date(10, 4, 2024).toISOString();
    const releaseDate = new Date(2024, 11, 4).toISOString();
    const track = {
      ...track1,
      private: true,
      releaseDate,
      publishDate: existingPublishDate,
    };
    const publishDate = getTrackPublishDate(
      track,
      createJobData([track], "Private", releaseDate, existingPublishDate),
    );
    expect(publishDate).toBe(existingPublishDate);
  });

  it("public tracks with no publish date should and releaseDate in past should use now", async () => {
    const existingPublishDate = undefined;
    const releaseDate = new Date(2024, 11, 1).toISOString();
    const now = new Date(2024, 11, 3);
    const track = {
      ...track1,
      private: false,
      releaseDate,
      publishDate: existingPublishDate,
    };
    const publishDate = getTrackPublishDate(
      track,
      createJobData([track], "Public", releaseDate, existingPublishDate),
      now,
    );
    expect(publishDate).toBe(now.toISOString());
  });

  it("public tracks with no publish date should and releaseDate in future should use releaseDate", async () => {
    const existingPublishDate = undefined;
    const now = new Date(2024, 11, 3);
    const releaseDate = new Date(2024, 11, 4).toISOString();
    const track = {
      ...track1,
      private: false,
      releaseDate,
      publishDate: existingPublishDate,
    };

    const publishDate = getTrackPublishDate(
      track,
      createJobData([track], "Public", releaseDate, existingPublishDate),
      now,
    );
    expect(publishDate).toBe(releaseDate);
  });
});
