import { beforeAll, describe, expect, it } from "bun:test";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { compressAudioToMp3 } from "../src/utils/files/compression";
import { mp3Duration } from "../lib/mp3Duration";

describe("compressAudioToMp3", async () => {
  let mockPathAIF: string;
  let mockPathWAV: string;
  let mockPathFLAC: string;

  beforeAll(() => {
    mockPathWAV = path.resolve(import.meta.dir, "./mocks/test.wav");
    mockPathAIF = path.resolve(import.meta.dir, "./mocks/test.aif");
    mockPathFLAC = path.resolve(import.meta.dir, "./mocks/test.flac");
  });

  it("should compress WAV and detect duration", async () => {
    const mockPathWAV_mp3 = path.resolve(
      import.meta.dir,
      "./mocks/test_wav.mp3",
    );
    await compressAudioToMp3(mockPathWAV, mockPathWAV_mp3);
    const duration = await mp3Duration(mockPathWAV_mp3);
    await unlink(mockPathWAV_mp3);
    expect(duration).toBe(180.584);
  });

  it("should compress FLAC and detect duration", async () => {
    const mockPathFlac_mp3 = path.resolve(
      import.meta.dir,
      "./mocks/test_flac.mp3",
    );
    await compressAudioToMp3(mockPathFLAC, mockPathFlac_mp3);
    const duration = await mp3Duration(mockPathFlac_mp3);
    await unlink(mockPathFlac_mp3);
    expect(duration).toBe(2.717);
  });

  it("should compress AIF and detect duration", async () => {
    const mockPathAIF_mp3 = path.resolve(
      import.meta.dir,
      "./mocks/test_aif.mp3",
    );
    await compressAudioToMp3(mockPathAIF, mockPathAIF_mp3);
    const duration = await mp3Duration(mockPathAIF_mp3);
    await unlink(mockPathAIF_mp3);
    expect(duration).toBe(318.746);
  });
});
