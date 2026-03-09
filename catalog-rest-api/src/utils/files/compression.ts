import { audio } from "bun-ffmpeg";
import sharp from "sharp";

export const compressImage = async (imageBuffer: Buffer) => {
  try {
    const { format } = await sharp(imageBuffer).metadata();
    console.log("format", format);

    let outputBuffer: Buffer;

    switch (format) {
      case "jpeg" || "jpg":
        outputBuffer = await sharp(imageBuffer)
          .jpeg({
            quality: 80,
            mozjpeg: true,
          })
          .toBuffer();
        break;
      case "png":
        outputBuffer = await sharp(imageBuffer)
          .png({
            quality: 80,
            compressionLevel: 6,
            palette: true,
          })
          .toBuffer();
        break;
      default:
        throw new Error("Invalid image format");
    }

    return {
      buffer: outputBuffer,
      format,
    };
  } catch (error) {
    console.error(error);
    console.error("COMPRESS IMAGE ERROR", error);
    throw error;
  }
};

export const compressAudioToMp3 = async (
  inputFilePath: string,
  outputFilePath: string,
) => {
  await audio(inputFilePath, outputFilePath, {
    codec: "mp3",
    bitrate: "192k",
    channels: 2,
    sampleRate: 44100,
  });
};
