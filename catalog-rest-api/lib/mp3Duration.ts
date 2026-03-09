/**
 * Modernized version of mp3-duration
 * https://github.com/ddsol/mp3-duration
 */

import { createReadStream } from "node:fs";
// Information about different MP3 versions, layers, and bitrates
const versions = ["2.5", "x", "2", "1"];
const layers = ["x", "3", "2", "1"];
const bitRates: { [key: string]: number[] } = {
  V1Lx: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  V1L1: [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
  V1L2: [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
  V1L3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  V2Lx: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  V2L1: [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
  V2L2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  V2L3: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  VxLx: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  VxL1: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  VxL2: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  VxL3: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};
const sampleRates: { [key: string]: number[] } = {
  x: [0, 0, 0],
  "1": [44100, 48000, 32000],
  "2": [22050, 24000, 16000],
  "2.5": [11025, 12000, 8000],
};
const samples: { [key: string]: { [key: string]: number } } = {
  x: {
    x: 0,
    1: 0,
    2: 0,
    3: 0,
  },
  1: {
    //MPEGv1,     Layers 1,2,3
    x: 0,
    1: 384,
    2: 1152,
    3: 1152,
  },
  2: {
    //MPEGv2/2.5, Layers 1,2,3
    x: 0,
    1: 384,
    2: 1152,
    3: 576,
  },
};

function skipId3(buffer: Uint8Array): number {
  // Check for ID3v2 header
  if (buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33) {
    const id3v2Flags = buffer[5];
    const footerSize = id3v2Flags & 0x10 ? 10 : 0;

    // ID3 size encoding (7 bits in each of 4 bytes)
    const z0 = buffer[6];
    const z1 = buffer[7];
    const z2 = buffer[8];
    const z3 = buffer[9];
    if (
      (z0 & 0x80) === 0 &&
      (z1 & 0x80) === 0 &&
      (z2 & 0x80) === 0 &&
      (z3 & 0x80) === 0
    ) {
      const tagSize =
        (z0 & 0x7f) * 2097152 +
        (z1 & 0x7f) * 16384 +
        (z2 & 0x7f) * 128 +
        (z3 & 0x7f);
      return 10 + tagSize + footerSize;
    }
  }
  return 0;
}

function parseFrameHeader(header: Uint8Array): {
  bitRate: number;
  sampleRate: number;
  frameSize: number;
  samples: number;
} {
  const b1 = header[1];
  const b2 = header[2];

  const versionBits = (b1 & 0x18) >> 3;
  const version = versions[versionBits];
  const simpleVersion = version === "2.5" ? 2 : version;

  const layerBits = (b1 & 0x06) >> 1;
  const layer = layers[layerBits];

  const bitRateKey = `V${simpleVersion}L${layer}`;
  const bitRateIndex = (b2 & 0xf0) >> 4;
  const bitRate = bitRates[bitRateKey][bitRateIndex] || 0;

  const sampleRateIdx = (b2 & 0x0c) >> 2;
  const sampleRate = sampleRates[version][sampleRateIdx] || 0;

  const sample = samples[simpleVersion][layer];

  const paddingBit = (b2 & 0x02) >> 1;
  return {
    bitRate,
    sampleRate,
    frameSize: frameSize(sample, layer, bitRate, sampleRate, paddingBit),
    samples: sample,
  };
}

function frameSize(
  samples: number,
  layer: string,
  bitRate: number,
  sampleRate: number,
  paddingBit: number,
): number {
  if (layer === "1") {
    return ((samples * bitRate * 125) / sampleRate + paddingBit * 4) | 0;
  }
  return ((samples * bitRate * 125) / sampleRate + paddingBit) | 0;
}

function round(duration: number): number {
  return Math.round(duration * 1000) / 1000; // round to nearest millisecond
}

export async function mp3Duration(filename: string | Buffer): Promise<number> {
  let duration = 0;

  if (Buffer.isBuffer(filename)) {
    const fileSize = filename.length;
    let offset = 0;
    const buffer = Buffer.alloc(10);

    // Skip ID3 tags at the beginning
    filename.copy(buffer, 0, 0, 10);
    offset += skipId3(buffer);

    // Parse MP3 frames from the buffer
    while (offset + 4 <= fileSize) {
      filename.copy(buffer, 0, offset, Math.min(offset + 10, fileSize));
      if (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) {
        const info = parseFrameHeader(buffer);
        if (
          info.frameSize > 0 &&
          info.samples > 0 &&
          offset + info.frameSize <= fileSize
        ) {
          duration += info.samples / info.sampleRate;
          offset += info.frameSize;
        } else {
          offset++; // Skip invalid frame or out-of-bounds
        }
      } else {
        offset++; // No sync pattern, skip byte
      }
    }

    return round(duration);
  }

  // Stream case for filename
  const stream = createReadStream(filename, { highWaterMark: 1024 });
  let accumulatedBuffer = Buffer.alloc(0);
  let id3Skipped = false;
  let id3BytesToSkip = 0;

  return new Promise((resolve, reject) => {
    stream.on("data", (chunk: Buffer) => {
      accumulatedBuffer = Buffer.concat([accumulatedBuffer, chunk]);

      // Skip ID3 tags at the start
      if (!id3Skipped && accumulatedBuffer.length >= 10) {
        id3BytesToSkip = skipId3(accumulatedBuffer);
        id3Skipped = true;
      }

      if (id3BytesToSkip > 0) {
        const skipNow = Math.min(id3BytesToSkip, accumulatedBuffer.length);
        accumulatedBuffer = accumulatedBuffer.subarray(skipNow);
        id3BytesToSkip -= skipNow;
        if (id3BytesToSkip > 0) return; // Wait for more data
      }

      // Parse MP3 frames from accumulated buffer
      while (accumulatedBuffer.length >= 4) {
        if (
          accumulatedBuffer[0] === 0xff &&
          (accumulatedBuffer[1] & 0xe0) === 0xe0
        ) {
          const header = accumulatedBuffer.subarray(0, 4);
          const info = parseFrameHeader(header);
          if (info.frameSize > 0 && info.samples > 0) {
            if (accumulatedBuffer.length >= info.frameSize) {
              duration += info.samples / info.sampleRate;
              accumulatedBuffer = accumulatedBuffer.subarray(info.frameSize);
            } else {
              break; // Wait for full frame
            }
          } else {
            accumulatedBuffer = accumulatedBuffer.subarray(1); // Invalid header
          }
        } else {
          accumulatedBuffer = accumulatedBuffer.subarray(1); // No sync
        }
      }
    });

    stream.on("end", () => resolve(round(duration)));
    stream.on("error", reject);
  });
}
