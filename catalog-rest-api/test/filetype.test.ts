import { beforeAll, describe, expect, it, test } from "bun:test";
import path from "node:path";
import {
  detectFileType,
  detectFileTypeFromPath,
  detectSampleRateAndBitDepth,
} from "../lib/detectFileType.ts";

describe("detectFileType", async () => {
  let mockPathAIF: string;
  let mockPathWAV: string;
  let mockPathFLAC: string;
  let mockPathWAV2: string;
  let mockPathWAV3: string;

  beforeAll(() => {
    mockPathWAV = path.resolve(import.meta.dir, "./mocks/test.wav");
    // don't listen to this file, it's very old.
    mockPathAIF = path.resolve(import.meta.dir, "./mocks/test.aif");
    mockPathFLAC = path.resolve(import.meta.dir, "./mocks/test.flac");
    mockPathWAV2 = path.resolve(import.meta.dir, "./mocks/test2.wav");
    mockPathWAV3 = path.resolve(import.meta.dir, "./mocks/test3.wav");
  });

  it("should detect the file type of a WAV file", async () => {
    const fileBufferArray = await Bun.file(mockPathWAV).arrayBuffer();
    const fileBuffer = Buffer.from(fileBufferArray);

    const result = await detectFileType(fileBuffer);

    expect(result).toEqual({
      mime: "audio/wav",
      ext: "wav",
    });
  });

  it("should detect the file type of an AIF file", async () => {
    const fileBufferArray = await Bun.file(mockPathAIF).arrayBuffer();
    const fileBuffer = Buffer.from(fileBufferArray);

    const result = await detectFileType(fileBuffer);

    expect(result).toEqual({
      mime: "audio/aiff",
      ext: "aiff",
    });
  });

  it("should detect the file type of a FLAC file", async () => {
    const fileBufferArray = await Bun.file(mockPathFLAC).arrayBuffer();
    const fileBuffer = Buffer.from(fileBufferArray);

    const result = await detectFileType(fileBuffer);

    expect(result).toEqual({
      mime: "audio/flac",
      ext: "flac",
    });
  });

  it("should work directly using file path", async () => {
    const result = await detectFileTypeFromPath(mockPathAIF);

    expect(result).toEqual({
      mime: "audio/x-aiff",
      ext: "aiff",
    });
  });

  it("should work with strange .wav file", async () => {
    const fileBufferArrayWAV2 = await Bun.file(mockPathWAV2).arrayBuffer();
    const fileBufferWAV2 = Buffer.from(fileBufferArrayWAV2);
    const result = await detectFileType(fileBufferWAV2);

    expect(result).toEqual({
      mime: "audio/wav",
      ext: "wav",
    });

    const fileBufferArrayWAV3 = await Bun.file(mockPathWAV3).arrayBuffer();
    const fileBufferWAV3 = Buffer.from(fileBufferArrayWAV3);
    const result2 = await detectFileType(fileBufferWAV3);
    expect(result2).toEqual({
      mime: "audio/wav",
      ext: "wav",
    });
  });

  it("should detect sample rate and bit depth of an aif file", async () => {
    const fileBufferArray = await Bun.file(mockPathAIF).arrayBuffer();
    const fileBuffer = Buffer.from(fileBufferArray);

    const res1 = await detectFileType(fileBuffer);
    if (!res1) throw new Error("Invalid file type");
    const mime = res1.mime;

    const result = await detectSampleRateAndBitDepth(fileBuffer, mime);

    expect(result).toEqual({
      sampleRate: 44100,
      bitDepth: 16,
      numberOfChannels: 2,
      bitRate: 1411200,
    });
  });

  it("should detect sample rate and bit depth of a wav file", async () => {
    const fileBufferArray = await Bun.file(mockPathWAV).arrayBuffer();
    const fileBuffer = Buffer.from(fileBufferArray);

    const res1 = await detectFileType(fileBuffer);
    if (!res1) throw new Error("Invalid file type");
    const mime = res1.mime;

    const result = await detectSampleRateAndBitDepth(fileBuffer, mime);

    expect(result).toEqual({
      sampleRate: 48000,
      bitDepth: 24,
      numberOfChannels: 2,
      bitRate: 2304000,
    });
  });

  it("should detect sample rate and bit depth of a flac file", async () => {
    const fileBufferArray = await Bun.file(mockPathFLAC).arrayBuffer();
    const fileBuffer = Buffer.from(fileBufferArray);

    const res1 = await detectFileType(fileBuffer);
    if (!res1) throw new Error("Invalid file type");
    const mime = res1.mime;

    const result = await detectSampleRateAndBitDepth(fileBuffer, mime);

    expect(result).toEqual({
      sampleRate: 9216,
      bitDepth: 5,
      numberOfChannels: 2,
      bitRate: 92160,
    });
  });
});
