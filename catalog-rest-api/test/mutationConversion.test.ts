import { describe, expect, it } from "bun:test";
import type {
  UploadReleaseJobData,
  TrackJobData,
} from "../src/workers/uploadReleaseWorker";
import {
  toInsertTrackParams,
  toTrackCollaboratorsParams,
} from "../src/utils/mutation/track";
import {
  toReleaseCollaboratorsParams,
  toReleaseParams,
} from "../src/utils/mutation/release";
import type { TagParams } from "../src/types/gql/mutations/insertReleaseAndTracks";
import type { HashedArweaveResult } from "../src/utils/files/hashUtils";
import { baseSepolia } from "viem/chains";
import type { Collaborator } from "../src/types/validation/uploadJobData";
import type { ArweaveResult } from "../src/utils/upload/arweave";

const createTrackWithCollaborators = (
  title: string,
  collaborators: Collaborator[],
) => ({
  title,
  duration: 20,
  shortURL: "test",
  mimeType: "audio/wav",
  arweaveTxIdLosslessAudio: "1234",
  arweaveTxIdCompressedAudio: "12345",
  tags: [],
  price: 1.2,
  private: true,
  publish_date: new Date(12, 4, 2014),
  release_date: new Date(12, 4, 2014),
  bpm: 120,
  slug: "testslug",
  collaborators: collaborators,
  payoutAddress: "0x1234",
});

describe("toReleaseParams", async () => {
  it("should construct mutation insert params for releases", async () => {
    const track: TrackJobData = {
      title: "title",
      duration: 20,
      mimeType: "audio/wav",
      arweaveTxIdLosslessAudio: "1234",
      arweaveTxIdCompressedAudio: "12345",
      tags: [],
      price: 1.2,
      bpm: 120,
      slug: "slugtest",
      shortURL: "shorturl",
      collaborators: [],
      payoutAddress: "0x1234",
    };

    const jobData: UploadReleaseJobData = {
      userId: "0x1234",
      artist: "Artist",
      releaseDate: "2024-07-10 15:00:00.000",
      title: "Title",
      description: "description",
      artworkMimeType: "image",
      artworkTxId: "artwork_tx_id",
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
      genre: "DudeStep",
      collaborators: [],
      releaseVisibility: "Public",
      releasePayoutAddress: "0x1234",
    };

    const tagParams: TagParams = {
      data: [
        {
          tag_id: "tag_row_id",
        },
      ],
    };

    const artworkArweaveResult: ArweaveResult = {
      txId: "artwork_id",
    };

    const releaseParams = toReleaseParams(
      jobData,
      artworkArweaveResult,
      tagParams,
      "DudeStep",
    );

    expect(releaseParams).toEqual({
      chain_id: 84532,
      creator_id: jobData.userId,
      title: jobData.title,
      description: jobData.description,
      tags: tagParams,
      release_date: jobData.releaseDate,
      short_url: jobData.shortURL as string,
      artwork_uri: artworkArweaveResult.txId,
      publish_date: releaseParams.publish_date, // TODO: have toReleaseParams take now parameter
      type: jobData.type,
      price: jobData.price,
      label: jobData.label,
      genre: jobData.genre,
      is_hidden_by_artist: true,
      payout_address: "0x1234",
    });
  });

  it("should construct mutation insert params for track", async () => {
    const track: TrackJobData = {
      title: "title",
      duration: 20,
      shortURL: "test",
      mimeType: "audio/wav",
      arweaveTxIdLosslessAudio: "1234",
      arweaveTxIdCompressedAudio: "12345",
      tags: [],
      price: 1.2,
      bpm: 120,
      slug: "testslug",
      collaborators: [],
      payoutAddress: "0x1234",
    };

    const jobData: UploadReleaseJobData = {
      userId: "0x1234",
      artist: "Artist",
      title: "Title",
      releaseDate: "2024-07-10 15:00:00.000",
      description: "description",
      artworkMimeType: "image",
      artworkTxId: "artwork_id",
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
      genre: "Nopestep",
      label: "Yarp",
      price: 4.2,
      collaborators: [],
      releaseVisibility: "Private",
      releasePayoutAddress: "0x1234",
    };

    const tagParams: TagParams = {
      data: [
        {
          tag_id: "tag_row_id",
        },
      ],
    };

    const artworkArweaveResult: ArweaveResult = {
      txId: "artwork_id",
    };

    const metadataArweaveResult: HashedArweaveResult = {
      txId: "metadata_id",
      sha256_hash: "xdf",
    };

    const trackParams = toInsertTrackParams(
      jobData,
      metadataArweaveResult,
      artworkArweaveResult,
      track,
      tagParams,
    );

    expect(trackParams).toEqual({
      artist_id: jobData.userId,
      title: track.title,
      tags: tagParams,
      short_url: track.shortURL as string,
      arweave_tx_id_artwork: artworkArweaveResult.txId,
      arweave_tx_id_metadata: metadataArweaveResult.txId,
      arweave_tx_id_compressed_audio: track.arweaveTxIdCompressedAudio,
      ipfs_hash_audio: track.arweaveTxIdLosslessAudio,
      nft_content_hash: metadataArweaveResult.sha256_hash,
      duration: track.duration,
      slug: track.slug as string,
      is_playable: true,
      mime_type: track.mimeType,
      chain_id: baseSepolia.id,
      private: true,
      publish_date: undefined,
      release_date: undefined,
      artist_fee: 10,
      version: "catalog-20220222",
      opted_out_of_cosigns: false,
      price: track.price,
      bpm: track.bpm,
      collaborators: {
        data: [],
      },
      payout_address: "0x1234",
    });
  });
});

describe("toCollaboratorsParams", async () => {
  it("should construct mutation insert params for collaborators", async () => {
    const track1 = createTrackWithCollaborators("track1", [
      {
        collaboratorId: "0x1",
        collaboratorType: "Artist",
      },
    ]);

    const track2 = createTrackWithCollaborators("track2", [
      {
        collaboratorId: "0x2",
        collaboratorType: "Artist",
      },
      {
        collaboratorId: "0x3",
        collaboratorType: "Artist",
      },
    ]);

    const jobData: UploadReleaseJobData = {
      userId: "0x1234",
      artist: "Artist",
      title: "Title",
      releaseDate: "2024-07-10 15:00:00.000",
      description: "description",
      artworkMimeType: "image",
      artworkTxId: "artwork_id",
      shortURL: "release_url",
      bearerEncrypted: {
        encrypted: "yo",
        iv: "1234",
        authTag: "1234",
      },
      isDev: true,
      tracks: [track1, track2],
      tags: [],
      type: "Album",
      genre: "False",
      label: "Label",
      price: 4.2,
      releaseVisibility: "Private",
      releasePayoutAddress: "0x1234",
      collaborators: [
        {
          collaboratorId: "0x3",
          collaboratorType: "Producer",
        },
        {
          collaboratorId: "0x4",
          collaboratorType: "Producer",
        },
      ],
    };

    const releaseId = "1";
    const trackIds = ["1", "2"];

    const trackCollaboratorParams = toTrackCollaboratorsParams(
      jobData,
      trackIds,
    );
    const releaseCollaboratorParams = toReleaseCollaboratorsParams(
      jobData,
      releaseId,
    );

    expect(trackCollaboratorParams.length).toBe(3);

    expect(trackCollaboratorParams[0]).toEqual({
      collaborator_id: "0x1",
      type: "Artist",
      track_id: "1",
    });

    expect(trackCollaboratorParams[1]).toEqual({
      collaborator_id: "0x2",
      type: "Artist",
      track_id: "2",
    });

    expect(trackCollaboratorParams[2]).toEqual({
      collaborator_id: "0x3",
      type: "Artist",
      track_id: "2",
    });

    expect(releaseCollaboratorParams.length).toBe(2);

    expect(releaseCollaboratorParams[0]).toEqual({
      collaborator_id: "0x3",
      type: "Producer",
      release_id: "1",
    });

    expect(releaseCollaboratorParams[1]).toEqual({
      collaborator_id: "0x4",
      type: "Producer",
      release_id: "1",
    });
  });
});
