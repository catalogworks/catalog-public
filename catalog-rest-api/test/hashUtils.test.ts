import { beforeAll, describe, expect, it } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import {
  sha256FromBuffer,
  sha256FromStream,
} from "../src/utils/files/hashUtils";

describe("sha256FromStream", async () => {
  let mockPathAIF: string;
  let mockPathWAV: string;

  beforeAll(() => {
    mockPathWAV = path.resolve(import.meta.dir, "./mocks/test.wav");
    mockPathAIF = path.resolve(import.meta.dir, "./mocks/test.aif");
  });

  it("should calculate sha256 hash from stream (WAV)", async () => {
    const stream = fs.createReadStream(mockPathWAV);
    const streamSha256Hash = await sha256FromStream(stream);
    const buffer = Buffer.from(await Bun.file(mockPathWAV).arrayBuffer());
    const bufferSha256Hash = sha256FromBuffer(buffer);
    expect(streamSha256Hash).toBe(bufferSha256Hash);
  });

  it("should calculate sha256 hash from stream (AIF)", async () => {
    const stream = fs.createReadStream(mockPathAIF);
    const streamSha256Hash = await sha256FromStream(stream);
    const buffer = Buffer.from(await Bun.file(mockPathAIF).arrayBuffer());
    const bufferSha256Hash = sha256FromBuffer(buffer);
    expect(streamSha256Hash).toBe(bufferSha256Hash);
  });
});
