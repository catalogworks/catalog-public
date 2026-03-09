import { describe, expect, it } from "bun:test";
import {
  collectAllMissingCollaborators,
  collectUniqueCollaborators,
} from "../src/utils/collaborators/collectMissingCollaborators";
import type { EditTrackJobData } from "../src/workers/editReleaseWorker";
import { createEditReleaseJobData } from "./constructFullUpdateReleaseMutation.test";
import { toInsertUserParams } from "../src/utils/mutation/users";

const track: EditTrackJobData = {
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
      collaboratorId: "0x789a",
      collaboratorType: "Producer",
    },
    {
      collaboratorId: "0x5678",
      collaboratorType: "Producer",
      email: "burialrealuk@gmail.com",
    },
  ],
  bpm: 120,
  price: 12,
  payoutAddress: "0x1234",
};

describe("toInsertUserParams", async () => {
  it("should convert user with email correctly, using wallet as name/handle", async () => {
    const insertUserParams = toInsertUserParams(
      {
        collaboratorId: "0x1234",
        collaboratorType: "Producer",
        email: "burialrealuk@gmail.com",
      },
      true,
    );
    expect(insertUserParams).toEqual({
      id: "0x1234",
      name: "0x1234",
      handle: "0x1234",
      email: "burialrealuk@gmail.com",
      isArtist: true,
      is_c2_artist: true,
      is_dev: true,
    });
  });

  it("should convert user without email correctly, using wallet as name/handle", async () => {
    const insertUserParams = toInsertUserParams(
      {
        collaboratorId: "0x1234",
        collaboratorType: "Producer",
      },
      true,
    );
    expect(insertUserParams).toEqual({
      id: "0x1234",
      name: "0x1234",
      handle: "0x1234",
      isArtist: true,
      is_c2_artist: true,
      is_dev: true,
    });
  });
});

describe("collectAllMissingCollaborators", async () => {
  it("should collect the missing collaborators", async () => {
    const collaboratorMap = collectUniqueCollaborators(
      createEditReleaseJobData(
        [track],
        [
          {
            collaboratorId: "0x1234",
            collaboratorType: "Producer",
          },
          {
            collaboratorId: "0x5678",
            collaboratorType: "Producer",
            email: "burialrealuk@gmail.com",
          },
        ],
      ),
    );
    const existingUserIds = new Set(["0x1234", "0x789a"]);
    const insertUserParams = collectAllMissingCollaborators(
      collaboratorMap,
      existingUserIds,
      true,
    );

    expect(insertUserParams).toEqual([
      {
        id: "0x5678",
        name: "0x5678",
        handle: "0x5678",
        email: "burialrealuk@gmail.com",
        isArtist: true,
        is_c2_artist: true,
        is_dev: true,
      },
    ]);
  });

  it("should collect the missing named collaborators", async () => {
    const collaboratorMap = collectUniqueCollaborators(
      createEditReleaseJobData(
        [track],
        [
          {
            collaboratorId: "0x1234",
            collaboratorType: "Producer",
          },
          {
            collaboratorId: "0x6789",
            collaboratorType: "Producer",
            email: "actressuk@gmail.com",
            name: "Actress",
          },
        ],
      ),
    );
    const existingUserIds = new Set(["0x1234", "0x789a"]);
    const insertUserParams = collectAllMissingCollaborators(
      collaboratorMap,
      existingUserIds,
      true,
    );

    expect(insertUserParams).toEqual([
      {
        id: "0x6789",
        name: "Actress",
        handle: "actress",
        email: "actressuk@gmail.com",
        isArtist: true,
        is_c2_artist: true,
        is_dev: true,
      },
      {
        id: "0x5678",
        name: "0x5678",
        handle: "0x5678",
        email: "burialrealuk@gmail.com",
        isArtist: true,
        is_c2_artist: true,
        is_dev: true,
      },
    ]);
  });
});
