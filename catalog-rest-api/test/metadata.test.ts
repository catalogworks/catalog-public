import {
  constructTrackMetadata,
  type TrackMetadata,
} from "../src/utils/metadata/metadata";
import { describe, expect, it } from "bun:test";
import {
  generateMetadata,
  type JSONLike,
} from "@catalogworks/cdk-viem/metadata";
import type {
  UploadReleaseJobData,
  TrackJobData,
} from "../src/workers/uploadReleaseWorker";

describe("buildTrackMetadata", async () => {
  it("should build a valid metadata (conforming to catalog-20220222 schema)", async () => {
    const track: TrackJobData = {
      title: "title",
      duration: 20,
      mimeType: "audio/wav",
      arweaveTxIdLosslessAudio: "ar://1234",
      arweaveTxIdCompressedAudio: "ar://12345",
      shortURL: "test",
      tags: [],
      price: 1.2,
      bpm: 120,
      slug: "hello",
      collaborators: [],
      payoutAddress: "0x1234",
    };

    const jobData: UploadReleaseJobData = {
      artworkMimeType: "image",
      artworkTxId: "ar://artwork_id",
      userId: "0x1234",
      artist: "Artist",
      title: "Title",
      description: "description",
      shortURL: "release_url",
      bearerEncrypted: {
        encrypted: "yo",
        iv: "1234",
        authTag: "1234",
      },
      isDev: true,
      tracks: [track],
      tags: [],
      type: "Album",
      price: 4.2,
      label: "test label",
      collaborators: [],
      releaseVisibility: "Public",
      releasePayoutAddress: "0x1234",
    };

    const trackMetadata: TrackMetadata = constructTrackMetadata(
      jobData,
      track,
      "ar://imageURI",
      "image/jpeg",
      1,
    );

    const generatedMetadata = generateMetadata("catalog-20220222", {
      ...trackMetadata,
    } as Record<string, unknown>);

    expect(generatedMetadata).toBe(
      '{"animation_url":"ar://12345","artist":"Artist","artwork":{"uri":"ar://imageURI","mimeType":"image/jpeg"},"description":"description","duration":20,"external_url":"https://catalog.works/test","image":"ar://imageURI","losslessAudio":"ar://1234","mimeType":"audio/wav","name":"Title - title","recordLabel":"test label","title":"title","trackNumber":1,"version":"catalog-20220222"}',
    );
  });

  it("should validate metadata (conforming to catalog-20220222 schema)", async () => {
    const trackMetadata: Record<string, unknown> = {
      artist: "Alez",
      trackNumber: 1,
      title: "Track ayy",
      description: "descriptivo",
      animation_url: "ar://txIdComp1",
      mimeType: "audio/wav",
      artwork: {
        uri: "ar://BXcZaKaLN2N7JqCr41NmCXENw4tqEattTDpJmszFqWg",
        mimeType: "image/png",
      },
      image: "ar://BXcZaKaLN2N7JqCr41NmCXENw4tqEattTDpJmszFqWg",
      duration: 22,
      losslessAudio: "ar://txId1",
      name: "fake release26 - Track ayy",
      version: "catalog-20220222",
      external_url: "https://catalog.works/test",
    };

    const generatedMetadata = generateMetadata(
      "catalog-20220222",
      trackMetadata,
    );

    expect(generatedMetadata).toBe(
      '{"animation_url":"ar://txIdComp1","artist":"Alez","artwork":{"uri":"ar://BXcZaKaLN2N7JqCr41NmCXENw4tqEattTDpJmszFqWg","mimeType":"image/png"},"description":"descriptivo","duration":22,"external_url":"https://catalog.works/test","image":"ar://BXcZaKaLN2N7JqCr41NmCXENw4tqEattTDpJmszFqWg","losslessAudio":"ar://txId1","mimeType":"audio/wav","name":"fake release26 - Track ayy","title":"Track ayy","trackNumber":1,"version":"catalog-20220222"}',
    );
  });
});
