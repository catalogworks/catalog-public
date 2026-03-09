const AudioMimeTypeExtMap = {
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-pn-aiff": "aif",
  "audio/x-rmf": "aif",
  "sound/aiff": "aif",
  "audio/x-wav": "wav",
  "audio/flac": "flac",
  "audio/x-flac": "flac",
  "audio/x-aiff": "aiff",
  "audio/aiff": "aiff",
  "audio/x-aifc": "aifc",
  "audio/aifc": "aifc",
  "audio/mpeg": "mp3",
  "audio/ogg": "ogg",
  "audio/midi": "midi",
} as const;

const ImageMimeTypeExtMap = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/tiff": "tiff",
  "image/svg+xml": "svg",
  "image/webp": "webp",
  "image/bmp": "bmp",
  "image/vnd.microsoft.icon": "ico",
  "image/heic": "heic",
  "image/avif": "avif",
} as const;

type AudioMimeTypeToExt = keyof typeof AudioMimeTypeExtMap;
type ImageMimeTypeToExt = keyof typeof ImageMimeTypeExtMap;
type MimeTypeToExtUnion = AudioMimeTypeToExt | ImageMimeTypeToExt;

type FileTypeResult = {
  mime: AudioMimeTypeToExt | ImageMimeTypeToExt | string;
  ext: string;
} | null;

type SampleRateAndBitDepthResult = {
  sampleRate: number;
  bitDepth: number;
  numberOfChannels: number;
  bitRate: number;
} | null;

function getFileExtension(mimeType: MimeTypeToExtUnion) {
  if (AudioMimeTypeExtMap[mimeType as AudioMimeTypeToExt]) {
    return AudioMimeTypeExtMap[mimeType as AudioMimeTypeToExt];
  }
  if (ImageMimeTypeExtMap[mimeType as ImageMimeTypeToExt]) {
    return ImageMimeTypeExtMap[mimeType as ImageMimeTypeToExt];
  }
  throw new Error(`Invalid file type: ${mimeType}`);
}

const fileSignatures: { [key: string]: FileTypeResult } = {
  "89504E47": { mime: "image/png", ext: "png" },
  FFD8FFDB: { mime: "image/jpeg", ext: "jpeg" },
  FFD8FFE0: { mime: "image/jpeg", ext: "jpeg" },
  FFD8FFE1: { mime: "image/jpeg", ext: "jpeg" },
  "47494638": { mime: "image/gif", ext: "gif" },
  "25504446": { mime: "application/pdf", ext: "pdf" },
  "504B0304": { mime: "application/zip", ext: "zip" },
  FFFB: { mime: "audio/mpeg", ext: "mp3" }, // MP3 with MPEG-1 Layer III frame sync
  "494433": { mime: "audio/mpeg", ext: "mp3" }, // MP3 with ID3v2 tag
  FFF3E464: { mime: "audio/mpeg", ext: "mp3" },
  "52494646": { mime: "audio/wav", ext: "wav" }, // WAV
  "664C6143": { mime: "audio/flac", ext: "flac" }, // FLAC
  "4F676753": { mime: "audio/ogg", ext: "ogg" }, // OGG
  "4D546864": { mime: "audio/midi", ext: "midi" }, // MIDI
  "464F524D": { mime: "audio/aiff", ext: "aiff" }, // AIFF
  // x-aiff and x-rmf are not official mime types, but are used by some software
  "57415645": { mime: "audio/x-wav", ext: "wav" }, // WAVE
  "41494646": { mime: "audio/x-aiff", ext: "aif" }, // AIFF
  "41494643": { mime: "audio/aiff", ext: "aiff" }, // AIFF
  // x-wav and x-rmf are not official mime types, but are used by some software
  "464C4143": { mime: "audio/x-flac", ext: "flac" }, // FLAC
};

/**
 * Attempts to detect if the fileBuffer is an MP3 by looking for MP3 frame syncs
 * and handling ID3 tags if present.
 * @param fileBuffer - The file buffer to inspect.
 * @returns True if an MP3 is detected, false otherwise.
 */
function detectMP3(fileBuffer: Buffer) {
  let offset = 0;

  // Check for ID3v2 tag and skip over it if present
  if (fileBuffer.subarray(0, 3).toString() === "ID3") {
    // ID3v2 tag size is stored in bytes 6-9, excluding header size, but with bit 7 cleared in each byte.
    const tagSize = calculateID3v2TagSize(fileBuffer.subarray(6, 10));
    offset = 10 + tagSize; // Skip past ID3v2 header and tag
  }

  // Now search for an MP3 frame sync starting from the current offset
  while (offset < fileBuffer.length - 2) {
    if (
      fileBuffer[offset] === 0xff &&
      (fileBuffer[offset + 1] & 0xe0) === 0xe0
    ) {
      // Found an MP3 frame sync
      return true;
    }
    offset++;
  }

  return false;
}

/**
 * Calculates the size of an ID3v2 tag.
 * @param  sizeBytes - The 4 bytes from the ID3v2 tag header that represent the size.
 * @returns  - The size of the ID3v2 tag.
 */
function calculateID3v2TagSize(sizeBytes: Buffer) {
  let size = 0;
  for (let i = 0; i < 4; i++) {
    size = (size << 7) | (sizeBytes[i] & 0x7f);
  }
  return size;
}

/**
 * Detects the file type of a buffer, returns the mime type and file extension
 * @param fileBuffer - Buffer of the file to detect
 * @returns {Promise<FileTypeResult>} - The mime type and file extension of the file
 */
export async function detectFileType(
  fileBuffer: Buffer,
): Promise<FileTypeResult> {
  const signature = fileBuffer.toString("hex", 0, 4).toUpperCase();

  for (const [key, value] of Object.entries(fileSignatures)) {
    if (signature.startsWith(key)) {
      // handle RIFF
      if (key === "52494646") {
        const formatIdentifier = fileBuffer
          .toString("hex", 8, 12)
          .toUpperCase();

        if (formatIdentifier === "57415645") {
          return value;
          // biome-ignore lint/style/noUselessElse: needed
        } else if (formatIdentifier === "57454250") { // WEBP (uses a RIFF container but has a different format identifier from WAV)
          return { mime: "image/webp", ext: "webp" };
        }
        continue;
      }

      // handle FORM
      if (key === "464F524D") {
        const formatIdentifier = fileBuffer
          .toString("hex", 8, 12)
          .toUpperCase();
        if (
          formatIdentifier === "41494646" || formatIdentifier === "41494643"
        ) {
          return value;
        }
        continue;
      }
      return value;
    }
  }
  // If no signature match is found, check for MP3 by looking for MP3 frame syncs
  if (detectMP3(fileBuffer)) {
    return { mime: "audio/mpeg", ext: "mp3" };
  }
  return null;
}

/**
 * Detects the file type of a file from its path, returns the mime type and file extension
 * @param filePath - Path of the file to detect
 * @returns {Promise<FileTypeResult>} - The mime type and file extension of the file
 */
export async function detectFileTypeFromPath(
  filePath: string,
): Promise<FileTypeResult> {
  try {
    const bunFile = Bun.file(filePath);
    const mime = bunFile.type;

    if (!mime) {
      throw new Error("failed to detect mime type");
    }

    const ext = getFileExtension(mime as MimeTypeToExtUnion);
    return { mime, ext };
  } catch (error) {
    console.log("error", error);
    return null;
  }
}

/**
 * Approximates the sample rate of a buffer by inspecting the first few bytes. Used for AIF due to 80-bit floating point sample rate.
 * @param bytes Input buffer
 * @returns Approximated sample rate
 */
function approximateSampleRate(bytes: Buffer): number {
  const leadingByte = bytes.readUInt8(0);
  switch (leadingByte) {
    case 0x40: {
      const secondByte = bytes.readUInt8(1);
      switch (secondByte) {
        case 0x0e:
          return 44100.0;
        case 0x0f:
          return 48000.0;
        case 0x0c:
          return 32000.0;
        case 0x0a:
          return 22050.0;
        case 0x0b:
          return 24000.0;
        case 0x08:
          return 16000.0;
        case 0x06:
          return 11025.0;
        case 0x07:
          return 12000.0;
        case 0x04:
          return 8000.0;
        default:
          return 0.0;
      }
    }
    default:
      return 0.0;
  }
}

/**
 * Detects the sample rate and bit depth of a WAV buffer (handles both little and big endian)
 * @param wavBuffer - WAV buffer to inspect
 * @returns {Promise<SampleRateAndBitDepthResult>} - The sample rate and bit depth of the WAV buffer
 */
export const detectSampleRateAndBitDepthWAV = async (
  wavBuffer: Buffer,
): Promise<SampleRateAndBitDepthResult> => {
  const isLittleEndian = wavBuffer.toString("ascii", 0, 4) === "RIFF";
  const isBigEndian = wavBuffer.toString("ascii", 0, 4) === "RIFX";
  if (!isLittleEndian && !isBigEndian) {
    console.error("Invalid WAV file: incorrect RIFF header");
    return null;
  }
  const readUInt16 = isLittleEndian
    ? wavBuffer.readUInt16LE
    : wavBuffer.readUInt16BE;
  const readUInt32 = isLittleEndian
    ? wavBuffer.readUInt32LE
    : wavBuffer.readUInt32BE;

  const fmtSubchunkId = "666d7420"; // "fmt " in hex
  const riffHeaderSize = 12; // size of the RIFF header before "fmt " subchunk
  let offset = wavBuffer.indexOf(
    Buffer.from(fmtSubchunkId, "hex"),
    riffHeaderSize,
  );
  if (offset === -1) {
    console.error("WAV file does not contain a 'fmt ' subchunk.");
    return null;
  }
  offset += 8;
  const audioFormat = readUInt16.call(wavBuffer, offset);
  if (audioFormat !== 1) {
    console.error("Unsupported WAV file format. Only PCM format is supported.");
    return null;
  }
  offset += 2;
  const numberOfChannels = readUInt16.call(wavBuffer, offset);
  offset += 2;
  const sampleRate = readUInt32.call(wavBuffer, offset);
  offset += 4;
  offset += 6;
  const bitDepth = readUInt16.call(wavBuffer, offset);
  const bitRate = sampleRate * bitDepth * numberOfChannels;

  const formattedResult = {
    sampleRate,
    bitDepth,
    numberOfChannels,
    bitRate,
  };
  return formattedResult;
};

/**
 * Detects the sample rate and bit depth of an AIF buffer. Approximates the sample rate due to 80-bit floating point sample rate.
 * @param aifBuffer - AIF buffer to inspect
 * @returns {Promise<SampleRateAndBitDepthResult>} - The sample rate and bit depth of the AIF buffer
 */
export const detectSampleRateAndBitDepthAIF = async (
  aifBuffer: Buffer,
): Promise<SampleRateAndBitDepthResult> => {
  const cursor = { position: 0 };
  cursor.position = 8;
  const fileType = aifBuffer.subarray(cursor.position, cursor.position + 4);
  cursor.position += 4;

  if (fileType.toString() !== "AIFF" && fileType.toString() !== "AIFC") {
    console.error("Invalid AIF file: no AIFF or AIFC header found");
    return null;
  }

  let foundComm = false;

  while (cursor.position < aifBuffer.length) {
    const chunkId = aifBuffer.readUint32BE(cursor.position);
    cursor.position += 4;
    const chunkSize = aifBuffer.readUint32BE(cursor.position);
    cursor.position += 4;

    if (chunkId === 0x434f4d4d) {
      foundComm = true;
      const channels = aifBuffer.readUint16BE(cursor.position);
      cursor.position += 2;
      cursor.position += 4; // skip number of frames
      const bitDepth = aifBuffer.readUint16BE(cursor.position);
      cursor.position += 2;

      const sampleRateBytes = aifBuffer.subarray(
        cursor.position,
        cursor.position + 10,
      );
      const sampleRate = approximateSampleRate(sampleRateBytes);

      const formattedResult = {
        sampleRate,
        bitDepth,
        numberOfChannels: channels,
        bitRate: sampleRate * bitDepth * channels,
      };

      return formattedResult;
    }
    cursor.position += chunkSize;
  }

  if (!foundComm) {
    console.error("Invalid AIF file: no COMM chunk found");
    return null;
  }

  return null;
};

/**
 * Detects the sample rate and bit depth of a FLAC buffer
 * @param flacBuffer - FLAC buffer to inspect
 * @returns {Promise<SampleRateAndBitDepthResult>} - The sample rate and bit depth of the FLAC buffer
 */
export const detectSampleRateAndBitDepthFLAC = async (
  flacBuffer: Buffer,
): Promise<SampleRateAndBitDepthResult> => {
  if (flacBuffer.toString("utf-8", 0, 4) !== "fLaC") {
    console.error("Invalid FLAC file: no fLaC header found");
    return null;
  }

  let offset = 4;

  let isLastBlock = false;
  let sampleRate: number;
  let numberOfChannels: number;
  let bitDepth: number;

  while (!isLastBlock && offset < flacBuffer.length) {
    const blockHeader = flacBuffer.readUInt32BE(offset);
    isLastBlock = (blockHeader & 0x80000000) !== 0;
    const blockType = blockHeader & 0x7f000000;
    const blockSize = blockHeader & 0x00ffffff;
    offset += 4;

    if (blockType >> 24 === 0) {
      sampleRate = flacBuffer.readUInt32BE(offset) >> 12;
      numberOfChannels = ((flacBuffer[offset + 2] & 0x0e) >> 1) + 1;
      bitDepth =
        ((flacBuffer[offset + 2] & 0x01) << 4) +
        ((flacBuffer[offset + 3] & 0xf0) >> 4) +
        1;

      const formattedResult = {
        sampleRate,
        bitDepth,
        numberOfChannels,
        bitRate: sampleRate * bitDepth * numberOfChannels,
      };
      return formattedResult;
    }

    offset += blockSize;
  }

  return null;
};

/**
 * Detects the sample rate and bit depth of a file buffer
 * @param fileBuffer - Buffer of the file to inspect
 * @param mime - Mime type of the file
 * @returns {Promise<SampleRateAndBitDepthResult>} - The sample rate and bit depth of the file
 */
export const detectSampleRateAndBitDepth = async (
  fileBuffer: Buffer,
  mime: string,
): Promise<SampleRateAndBitDepthResult> => {
  if (
    mime === "audio/aif" ||
    mime === "audio/x-aiff" ||
    mime === "audio/x-aifc" ||
    mime === "audio/aiff"
  ) {
    console.log("detectSampleRateAndBitDepthAIF");
    return await detectSampleRateAndBitDepthAIF(fileBuffer);
  }

  if (mime === "audio/wav" || mime === "audio/x-wav") {
    return await detectSampleRateAndBitDepthWAV(fileBuffer);
  }

  if (mime === "audio/flac" || mime === "audio/x-flac") {
    return await detectSampleRateAndBitDepthFLAC(fileBuffer);
  }

  return null;
};
