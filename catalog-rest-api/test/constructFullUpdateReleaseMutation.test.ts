import { describe, expect, it } from "bun:test";
import type {
  EditReleaseJobData,
  EditTrackJobData,
} from "../src/workers/editReleaseWorker";
import type { TagsData } from "../src/queries/getAllTagsAndGenresForJob";
import type { HashedArweaveResult } from "../src/utils/files/hashUtils";
import type { ImageUploadResult } from "../src/workers/uploadReleaseWorker";
import { constructFullUpdateReleaseMutation } from "../src/utils/mutation/constructMutation";
import { prepareAndConstructUpdateRelease } from "../src/utils/mutation/prepareAndConstructUpdateRelease";
import type { Collaborator } from "../src/types/validation/uploadJobData";
import type { CatalogSchemaVersion } from "../src/types/metadataSchemas";

// mocked mapping from tag name -> id
const tagsData: TagsData = {
  "fake tag": "tagId1",
  "fake genre": "tagId2",
};

const arweaveMetadataA = {
  txId: "metadata-tx-id1",
  sha256_hash: "metadata-hash1",
};

const arweaveMetadataB = {
  txId: "metadata-tx-id2",
  sha256_hash: "metadata-hash2",
};

const arweaveMetadataC = {
  txId: "metadata-tx-id2",
  sha256_hash: "metadata-hash2",
};

const existingTrackA: EditTrackJobData = {
  id: "trackId1",
  shortURL: "shortURL",
  slug: "sluggy",
  title: "track",
  duration: 12,
  arweaveTxIdLosslessAudio: "tx1",
  arweaveTxIdCompressedAudio: "tx2",
  mimeType: "audio/WAV",
  tags: ["fake tag"],
  order: 1,
  collaborators: [],
  bpm: 120,
  price: 12,
  payoutAddress: "0x1234",
  publishDate: "2024-12-04",
  releaseDate: "2024-12-04",
};

const existingTrackBWithCollaborators: EditTrackJobData = {
  id: "trackId2",
  shortURL: "shortURL",
  slug: "sluggy",
  title: "track",
  duration: 12,
  arweaveTxIdLosslessAudio: "tx1",
  arweaveTxIdCompressedAudio: "tx2",
  mimeType: "audio/WAV",
  tags: ["fake tag"],
  order: 1,
  collaborators: [
    {
      collaboratorId: "collabId",
      collaboratorType: "Producer",
    },
  ],
  bpm: 120,
  price: 12,
  payoutAddress: "0x1234",
  publishDate: "2024-12-04",
  releaseDate: "2024-12-04",
};

const newTrackAWithCollaborators: EditTrackJobData = {
  shortURL: "shortURL3",
  slug: "sluggy3",
  title: "track3",
  duration: 12,
  arweaveTxIdLosslessAudio: "tx1",
  arweaveTxIdCompressedAudio: "tx2",
  mimeType: "audio/WAV",
  tags: ["fake tag"],
  order: 2,
  collaborators: [
    {
      collaboratorId: "collabId",
      collaboratorType: "Producer",
    },
  ],
  bpm: 120,
  price: 12,
  payoutAddress: "0x1234",
  publishDate: "2024-12-04",
  releaseDate: "2024-12-04",
};

const newTrackB: EditTrackJobData = {
  shortURL: "shortUirella",
  slug: "slugtoid",
  title: "track that is new",
  duration: 4000,
  arweaveTxIdLosslessAudio: "tx1",
  arweaveTxIdCompressedAudio: "tx2",
  mimeType: "audio/WAV",
  tags: ["fake tag"],
  order: 2,
  collaborators: [],
  bpm: 120,
  price: 12,
  payoutAddress: "0x1234",
  publishDate: "2024-12-04",
  releaseDate: "2024-12-04",
};

export const createEditReleaseJobData = (
  tracks: EditTrackJobData[],
  collaborators: Collaborator[] = [],
): EditReleaseJobData => {
  return {
    releaseId: "releaseId",
    title: "title",
    price: 1,
    tracks,
    collaborators,
    description: "description",
    artworkTxId: "artwork",
    artworkMimeType: "image/jpeg",
    tags: ["fake tag"],
    releaseDate: "2024-12-04",
    type: "Single",
    genre: "fake genre",
    releaseVisibility: "Public",
    publishDate: "2024-12-04",
    artist: "0xArtist",
    userId: "0xArtist",
    isDev: true,
    bearerEncrypted: { iv: "iv", encrypted: "yo", authTag: "ay" },
    shortURL: "shortURL",
    releasePayoutAddress: "0x1234",
  };
};

const artworkArweaveResult: ImageUploadResult = {
  txId: "artwork-id",
  mimeType: "image/jpeg",
};

const expectedTwoTrackMutation = `
mutation UpdateReleaseAndTracks( $editedTrack1 : tracks_set_input!, $trackId1: uuid!, $releaseId: uuid!, $tags: [release_tags_insert_input!]!, $release: releases_set_input!, $tracks: [tracks_insert_input!]!, $editedTrackTags: [tracks_tags_insert_input!]!, $trackIds: [uuid!]!, $releaseCollaborators: [release_collaborators_insert_input!]!, $trackCollaborators: [collaborators_insert_input!]!, $releaseTracks: [release_tracks_insert_input!]!) {



  delete_release_tracks(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  delete_collaborators(where: { track_id: { _in: $trackIds } }) {
    affected_rows
  }

  delete_release_collaborators(where: { release_id: { _eq: $releaseId }}) {
    affected_rows
  }

  delete_tracks_tags(where: {track_id: {_in: $trackIds}}) {
    affected_rows
  }

  delete_release_tags(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  update_releases_by_pk(
    pk_columns: { id: $releaseId },
    _set: $release
  ) {
     id
  }

  updateTrack0: update_tracks_by_pk(pk_columns: {id: $trackId1}, _set: $editedTrack1) {
    id
    title
    description
    price
  }

  insert_tracks(objects: $tracks) {
    returning {
      id
    }
  }

  insert_release_tags(objects: $tags) {
    affected_rows
  }

  insert_tracks_tags(objects: $editedTrackTags) {
    affected_rows
  }

  insert_release_collaborators(objects: $releaseCollaborators) {
    affected_rows
  }

  insert_collaborators(objects: $trackCollaborators) {
    affected_rows
  }

  insert_release_tracks(objects: $releaseTracks) {
    affected_rows
  }
}`;

const expectedSingleMutation = `
mutation UpdateReleaseAndTracks( $editedTrack1 : tracks_set_input!, $trackId1: uuid!, $releaseId: uuid!, $tags: [release_tags_insert_input!]!, $release: releases_set_input!, $tracks: [tracks_insert_input!]!, $editedTrackTags: [tracks_tags_insert_input!]!, $trackIds: [uuid!]!, $releaseCollaborators: [release_collaborators_insert_input!]!, $trackCollaborators: [collaborators_insert_input!]!, $releaseTracks: [release_tracks_insert_input!]!) {



  delete_release_tracks(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  delete_collaborators(where: { track_id: { _in: $trackIds } }) {
    affected_rows
  }

  delete_release_collaborators(where: { release_id: { _eq: $releaseId }}) {
    affected_rows
  }

  delete_tracks_tags(where: {track_id: {_in: $trackIds}}) {
    affected_rows
  }

  delete_release_tags(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  update_releases_by_pk(
    pk_columns: { id: $releaseId },
    _set: $release
  ) {
     id
  }

  updateTrack0: update_tracks_by_pk(pk_columns: {id: $trackId1}, _set: $editedTrack1) {
    id
    title
    description
    price
  }

  insert_tracks(objects: $tracks) {
    returning {
      id
    }
  }

  insert_release_tags(objects: $tags) {
    affected_rows
  }

  insert_tracks_tags(objects: $editedTrackTags) {
    affected_rows
  }

  insert_release_collaborators(objects: $releaseCollaborators) {
    affected_rows
  }

  insert_collaborators(objects: $trackCollaborators) {
    affected_rows
  }

  insert_release_tracks(objects: $releaseTracks) {
    affected_rows
  }
}`;

describe("constructUpdateReleaseMutation", async () => {
  it("test editing a single with no new tracks in release", async () => {
    const jobData: EditReleaseJobData = createEditReleaseJobData([
      existingTrackA,
    ]);

    const metadataArweaveResults: HashedArweaveResult[] = [arweaveMetadataA];

    const args = prepareAndConstructUpdateRelease(
      jobData,
      metadataArweaveResults,
      artworkArweaveResult,
      tagsData,
      [],
    );

    const { mutation, mutationVariables } =
      constructFullUpdateReleaseMutation(args);

    const expectedMutationVariables = {
      editedTrack1: {
        short_url: "shortURL",
        slug: "sluggy",
        title: "track",
        bpm: 120,
        duration: 12,
        nft_content_hash: "metadata-hash1",
        is_playable: true,
        mime_type: "audio/WAV",
        ipfs_hash_audio: "tx1",
        arweave_tx_id_compressed_audio: "tx2",
        arweave_tx_id_artwork: "artwork-id",
        arweave_tx_id_metadata: "metadata-tx-id1",
        price: 12,
        private: false,
        payout_address: "0x1234",
        publish_date: "2024-12-04",
        release_date: "2024-12-04",
      },
      trackId1: "trackId1",
      tracks: [],
      release: {
        title: "title",
        description: "description",
        short_url: "shortURL",
        artwork_uri: "artwork-id",
        type: "Single",
        label: undefined,
        price: 1,
        release_date: "2024-12-04",
        is_hidden_by_artist: true,
        genre: "tagId2",
        payout_address: "0x1234",
        publish_date: "2024-12-04",
      },
      tags: [
        {
          tag_id: "tagId1",
          release_id: "releaseId",
        },
      ],
      releaseId: "releaseId",
      editedTrackTags: [
        {
          tag_id: "tagId1",
          track_id: "trackId1",
        },
      ],
      trackIds: ["trackId1"],
      releaseCollaborators: [],
      trackCollaborators: [],
      releaseTracks: [
        {
          release_id: "releaseId",
          track_id: "trackId1",
          order: 1,
        },
      ],
    };

    expect(mutation).toEqual(expectedSingleMutation);
    expect(mutationVariables).toEqual(expectedMutationVariables);
  });

  it("test editing an EP, adding a new track to the release", async () => {
    const jobData: EditReleaseJobData = createEditReleaseJobData([
      existingTrackA,
      newTrackB,
    ]);

    const metadataArweaveResults: HashedArweaveResult[] = [
      {
        txId: "metadata-tx-id1",
        sha256_hash: "metadata-hash1",
      },
      {
        txId: "metadata-tx-id2",
        sha256_hash: "metadata-hash2",
      },
    ];

    const args = prepareAndConstructUpdateRelease(
      jobData,
      metadataArweaveResults,
      artworkArweaveResult,
      tagsData,
      [],
    );

    const { mutation, mutationVariables } =
      constructFullUpdateReleaseMutation(args);

    expect(mutation).toBe(expectedTwoTrackMutation);

    const expectedMutationVariables = {
      editedTrack1: {
        short_url: "shortURL",
        slug: "sluggy",
        title: "track",
        bpm: 120,
        is_playable: true,
        duration: 12,
        nft_content_hash: "metadata-hash1",
        mime_type: "audio/WAV",
        ipfs_hash_audio: "tx1",
        arweave_tx_id_compressed_audio: "tx2",
        arweave_tx_id_artwork: "artwork-id",
        arweave_tx_id_metadata: "metadata-tx-id1",
        price: 12,
        payout_address: "0x1234",
        private: false,
        publish_date: "2024-12-04",
        release_date: "2024-12-04",
      },
      trackId1: "trackId1",
      tracks: [
        {
          artist_id: "0xArtist",
          slug: "slugtoid",
          short_url: "shortUirella",
          title: "track that is new",
          bpm: 120,
          duration: 4000,
          nft_content_hash: "metadata-hash2",
          mime_type: "audio/WAV",
          ipfs_hash_audio: "tx1",
          arweave_tx_id_compressed_audio: "tx2",
          is_playable: true,
          arweave_tx_id_artwork: "artwork-id",
          arweave_tx_id_metadata: "metadata-tx-id2",
          opted_out_of_cosigns: false,
          payout_address: "0x1234",
          version: "catalog-20220222" as CatalogSchemaVersion,
          publish_date: "2024-12-04",
          release_date: "2024-12-04",
          private: false,
          price: 12,
          tags: {
            data: [
              {
                tag_id: "tagId1",
              },
            ],
          },
          chain_id: 84532,
          artist_fee: 10,
          collaborators: {
            data: [],
          },
          release_tracks: {
            data: {
              release_id: "releaseId",
              order: 2,
            },
          },
        },
      ],
      release: {
        title: "title",
        description: "description",
        short_url: "shortURL",
        artwork_uri: "artwork-id",
        type: "Single",
        label: undefined,
        price: 1,
        is_hidden_by_artist: true,
        payout_address: "0x1234",
        genre: "tagId2",
        publish_date: "2024-12-04",
        release_date: "2024-12-04",
      },
      tags: [
        {
          tag_id: "tagId1",
          release_id: "releaseId",
        },
      ],
      releaseId: "releaseId",
      editedTrackTags: [
        {
          tag_id: "tagId1",
          track_id: "trackId1",
        },
      ],
      trackIds: ["trackId1"],
      releaseCollaborators: [],
      trackCollaborators: [],
      releaseTracks: [
        {
          release_id: "releaseId",
          track_id: "trackId1",
          order: 1,
        },
      ],
    };
    expect(mutationVariables).toEqual(expectedMutationVariables);
  });

  it("test editing an EP, adding a new track to the release -- with track collaborators", async () => {
    const jobData: EditReleaseJobData = createEditReleaseJobData([
      existingTrackBWithCollaborators,
      newTrackAWithCollaborators,
    ]);

    const metadataArweaveResults: HashedArweaveResult[] = [
      {
        txId: "metadata-tx-id1",
        sha256_hash: "metadata-hash1",
      },
      {
        txId: "metadata-tx-id2",
        sha256_hash: "metadata-hash2",
      },
    ];

    const args = prepareAndConstructUpdateRelease(
      jobData,
      metadataArweaveResults,
      artworkArweaveResult,
      tagsData,
      [],
    );

    const { mutation, mutationVariables } =
      constructFullUpdateReleaseMutation(args);

    expect(mutation).toBe(expectedTwoTrackMutation);

    const expectedMutationVariables = {
      editedTrack1: {
        short_url: "shortURL",
        slug: "sluggy",
        title: "track",
        bpm: 120,
        is_playable: true,
        duration: 12,
        nft_content_hash: "metadata-hash1",
        mime_type: "audio/WAV",
        ipfs_hash_audio: "tx1",
        arweave_tx_id_compressed_audio: "tx2",
        arweave_tx_id_artwork: "artwork-id",
        arweave_tx_id_metadata: "metadata-tx-id1",
        price: 12,
        payout_address: "0x1234",
        private: false,
        publish_date: "2024-12-04",
        release_date: "2024-12-04",
      },
      trackId1: "trackId2",
      tracks: [
        {
          artist_id: "0xArtist",
          slug: "sluggy3",
          short_url: "shortURL3",
          title: "track3",
          bpm: 120,
          duration: 12,
          nft_content_hash: "metadata-hash2",
          is_playable: true,
          mime_type: "audio/WAV",
          ipfs_hash_audio: "tx1",
          arweave_tx_id_compressed_audio: "tx2",
          arweave_tx_id_artwork: "artwork-id",
          arweave_tx_id_metadata: "metadata-tx-id2",
          opted_out_of_cosigns: false,
          payout_address: "0x1234",
          version: "catalog-20220222" as CatalogSchemaVersion,
          private: false,
          publish_date: "2024-12-04",
          release_date: "2024-12-04",
          price: 12,
          tags: {
            data: [
              {
                tag_id: "tagId1",
              },
            ],
          },
          chain_id: 84532,
          artist_fee: 10,
          collaborators: {
            data: [
              {
                collaborator_id: "collabId",
                type: "Producer",
              },
            ],
          },
          release_tracks: {
            data: {
              release_id: "releaseId",
              order: 2,
            },
          },
        },
      ],
      release: {
        title: "title",
        description: "description",
        short_url: "shortURL",
        artwork_uri: "artwork-id",
        type: "Single",
        label: undefined,
        price: 1,
        release_date: "2024-12-04",
        publish_date: "2024-12-04",
        is_hidden_by_artist: true,
        genre: "tagId2",
        payout_address: "0x1234",
      },
      tags: [
        {
          tag_id: "tagId1",
          release_id: "releaseId",
        },
      ],
      releaseId: "releaseId",
      editedTrackTags: [
        {
          tag_id: "tagId1",
          track_id: "trackId2",
        },
      ],
      trackIds: ["trackId2"],
      releaseCollaborators: [],

      trackCollaborators: [
        {
          collaborator_id: "collabid",
          type: "Producer",
          track_id: "trackId2",
        },
      ],
      releaseTracks: [
        {
          release_id: "releaseId",
          track_id: "trackId2",
          order: 1,
        },
      ],
    };

    expect(mutationVariables).toEqual(expectedMutationVariables);
  });

  it("test editing a single with no new tracks in release - with release collaborators", async () => {
    const jobData: EditReleaseJobData = createEditReleaseJobData(
      [existingTrackA],
      [
        {
          collaboratorId: "collabId",
          collaboratorType: "Producer",
        },
      ],
    );

    const metadataArweaveResults: HashedArweaveResult[] = [arweaveMetadataA];

    const args = prepareAndConstructUpdateRelease(
      jobData,
      metadataArweaveResults,
      artworkArweaveResult,
      tagsData,
      [],
    );

    const { mutation, mutationVariables } =
      constructFullUpdateReleaseMutation(args);

    const expectedMutationVariables = {
      editedTrack1: {
        short_url: "shortURL",
        slug: "sluggy",
        title: "track",
        bpm: 120,
        duration: 12,
        nft_content_hash: "metadata-hash1",
        mime_type: "audio/WAV",
        ipfs_hash_audio: "tx1",
        arweave_tx_id_compressed_audio: "tx2",
        arweave_tx_id_artwork: "artwork-id",
        arweave_tx_id_metadata: "metadata-tx-id1",
        is_playable: true,
        price: 12,
        payout_address: "0x1234",
        release_date: "2024-12-04",
        publish_date: "2024-12-04",
        private: false,
      },
      trackId1: "trackId1",
      tracks: [], // no new tracks
      release: {
        title: "title",
        description: "description",
        short_url: "shortURL",
        artwork_uri: "artwork-id",
        type: "Single",
        label: undefined,
        price: 1,
        is_hidden_by_artist: true,
        genre: "tagId2",
        payout_address: "0x1234",
        release_date: "2024-12-04",
        publish_date: "2024-12-04",
      },
      tags: [
        // release tags
        {
          tag_id: "tagId1",
          release_id: "releaseId",
        },
      ],
      releaseId: "releaseId",
      editedTrackTags: [
        {
          tag_id: "tagId1",
          track_id: "trackId1",
        },
      ],
      trackIds: ["trackId1"],
      releaseCollaborators: [
        {
          release_id: "releaseId",
          collaborator_id: "collabid",
          type: "Producer",
        },
      ],
      trackCollaborators: [],
      releaseTracks: [
        {
          release_id: "releaseId",
          track_id: "trackId1",
          order: 1,
        },
      ],
    };

    expect(mutation).toEqual(expectedSingleMutation);
    expect(mutationVariables).toEqual(expectedMutationVariables);
  });

  it("test editing an ep with 2 existing tracks, adding 1 new track to it", async () => {
    const jobData: EditReleaseJobData = createEditReleaseJobData(
      [existingTrackA, existingTrackBWithCollaborators, newTrackB],
      [
        {
          collaboratorId: "collabId",
          collaboratorType: "Producer",
        },
      ],
    );

    const metadataArweaveResults: HashedArweaveResult[] = [
      arweaveMetadataA,
      arweaveMetadataB,
      arweaveMetadataC,
    ];

    const args = prepareAndConstructUpdateRelease(
      jobData,
      metadataArweaveResults,
      artworkArweaveResult,
      tagsData,
      [],
    );

    const { mutation, mutationVariables } =
      constructFullUpdateReleaseMutation(args);

    const expectedMutation = `
mutation UpdateReleaseAndTracks( $editedTrack1 : tracks_set_input!, $editedTrack2 : tracks_set_input!, $trackId1: uuid!,$trackId2: uuid!, $releaseId: uuid!, $tags: [release_tags_insert_input!]!, $release: releases_set_input!, $tracks: [tracks_insert_input!]!, $editedTrackTags: [tracks_tags_insert_input!]!, $trackIds: [uuid!]!, $releaseCollaborators: [release_collaborators_insert_input!]!, $trackCollaborators: [collaborators_insert_input!]!, $releaseTracks: [release_tracks_insert_input!]!) {



  delete_release_tracks(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  delete_collaborators(where: { track_id: { _in: $trackIds } }) {
    affected_rows
  }

  delete_release_collaborators(where: { release_id: { _eq: $releaseId }}) {
    affected_rows
  }

  delete_tracks_tags(where: {track_id: {_in: $trackIds}}) {
    affected_rows
  }

  delete_release_tags(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  update_releases_by_pk(
    pk_columns: { id: $releaseId },
    _set: $release
  ) {
     id
  }

  updateTrack0: update_tracks_by_pk(pk_columns: {id: $trackId1}, _set: $editedTrack1) {
    id
    title
    description
    price
  }
updateTrack1: update_tracks_by_pk(pk_columns: {id: $trackId2}, _set: $editedTrack2) {
    id
    title
    description
    price
  }

  insert_tracks(objects: $tracks) {
    returning {
      id
    }
  }

  insert_release_tags(objects: $tags) {
    affected_rows
  }

  insert_tracks_tags(objects: $editedTrackTags) {
    affected_rows
  }

  insert_release_collaborators(objects: $releaseCollaborators) {
    affected_rows
  }

  insert_collaborators(objects: $trackCollaborators) {
    affected_rows
  }

  insert_release_tracks(objects: $releaseTracks) {
    affected_rows
  }
}`;

    const expectedMutationVariables = {
      editedTrack1: {
        short_url: "shortURL",
        slug: "sluggy",
        title: "track",
        bpm: 120,
        duration: 12,
        nft_content_hash: "metadata-hash1",
        mime_type: "audio/WAV",
        ipfs_hash_audio: "tx1",
        arweave_tx_id_compressed_audio: "tx2",
        is_playable: true,
        arweave_tx_id_artwork: "artwork-id",
        arweave_tx_id_metadata: "metadata-tx-id1",
        price: 12,
        payout_address: "0x1234",
        release_date: "2024-12-04",
        publish_date: "2024-12-04",
        private: false,
      },
      trackId1: "trackId1",
      editedTrack2: {
        short_url: "shortURL",
        slug: "sluggy",
        title: "track",
        bpm: 120,
        duration: 12,
        nft_content_hash: "metadata-hash2",
        is_playable: true,
        mime_type: "audio/WAV",
        ipfs_hash_audio: "tx1",
        arweave_tx_id_compressed_audio: "tx2",
        arweave_tx_id_artwork: "artwork-id",
        arweave_tx_id_metadata: "metadata-tx-id2",
        price: 12,
        payout_address: "0x1234",
        release_date: "2024-12-04",
        publish_date: "2024-12-04",
        private: false,
      },
      trackId2: "trackId2",
      tracks: [
        // new tracks
        {
          artist_id: "0xArtist",
          slug: "slugtoid",
          short_url: "shortUirella",
          title: "track that is new",
          bpm: 120,
          duration: 4000,
          nft_content_hash: "metadata-hash2",
          mime_type: "audio/WAV",
          ipfs_hash_audio: "tx1",
          arweave_tx_id_compressed_audio: "tx2",
          is_playable: true,
          arweave_tx_id_artwork: "artwork-id",
          arweave_tx_id_metadata: "metadata-tx-id2",
          opted_out_of_cosigns: false,
          version: "catalog-20220222" as CatalogSchemaVersion,
          price: 12,
          tags: { data: [{ tag_id: "tagId1" }] },
          chain_id: 84532,
          artist_fee: 10,
          collaborators: { data: [] },
          release_tracks: { data: { release_id: "releaseId", order: 2 } },
          payout_address: "0x1234",
          release_date: "2024-12-04",
          publish_date: "2024-12-04",
          private: false,
        },
      ],
      release: {
        title: "title",
        description: "description",
        short_url: "shortURL",
        artwork_uri: "artwork-id",
        type: "Single",
        price: 1,
        release_date: "2024-12-04",
        publish_date: "2024-12-04",
        is_hidden_by_artist: true,
        genre: "tagId2",
        payout_address: "0x1234",
      },
      tags: [{ tag_id: "tagId1", release_id: "releaseId" }],
      releaseId: "releaseId",
      editedTrackTags: [
        { tag_id: "tagId1", track_id: "trackId1" },
        { tag_id: "tagId1", track_id: "trackId2" },
      ],
      trackIds: ["trackId1", "trackId2"],
      releaseCollaborators: [
        {
          collaborator_id: "collabid",
          type: "Producer",
          release_id: "releaseId",
        },
      ],
      trackCollaborators: [
        { collaborator_id: "collabid", type: "Producer", track_id: "trackId2" },
      ],
      releaseTracks: [
        { release_id: "releaseId", track_id: "trackId1", order: 1 },
        { release_id: "releaseId", track_id: "trackId2", order: 1 },
      ],
    };

    expect(mutation).toBe(expectedMutation);
    expect(mutationVariables).toEqual(expectedMutationVariables);
  });
});
