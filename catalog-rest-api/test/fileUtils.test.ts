import { beforeAll, describe, expect, it } from "bun:test";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { writeFileToDisk } from "../src/utils/files/fileUtils";
import { sha256FromBuffer } from "../src/utils/files/hashUtils";

describe("writeFileToStream", async () => {
  let mockPathWAV: string;

  beforeAll(() => {
    mockPathWAV = path.resolve(import.meta.dir, "./mocks/test.wav");
  });

  it("should write a stream into a file succesfully", async () => {
    const outputFile = path.resolve(import.meta.dir, "./mocks/test_output.wav");
    const bunFile = Bun.file(mockPathWAV);
    const arrayBuffer = await bunFile.arrayBuffer();
    const file = new File(
      [new Uint8Array(arrayBuffer)],
      path.basename(mockPathWAV),
      {
        type: bunFile.type,
      },
    );

    await writeFileToDisk(outputFile, file as unknown as File);

    // confirm the file is written correctly by comparing sha256
    const outputBuffer = Buffer.from(await Bun.file(outputFile).arrayBuffer());
    const inputBuffer = Buffer.from(await Bun.file(mockPathWAV).arrayBuffer());
    expect(sha256FromBuffer(outputBuffer)).toBe(sha256FromBuffer(inputBuffer));

    // clean up
    await unlink(outputFile);
  });
});
