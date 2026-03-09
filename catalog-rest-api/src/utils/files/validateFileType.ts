interface AudioMimeValidationResult {
  isValid: boolean;
  mime?: string;
}

export const validateAudioFileType = (
  audioFile: File,
): AudioMimeValidationResult => {
  const allowedLosslessMimeTypes = [
    "audio/wav",
    "audio/x-wav",
    "audio/flac",
    "audio/x-flac",
    "audio/x-aiff",
    "audio/aiff",
    "audio/x-aifc",
    "audio/aifc",
  ];

  // Check if the file is a lossless audio file
  if (!allowedLosslessMimeTypes.includes(audioFile.type)) {
    return {
      isValid: false,
    };
  }
  return {
    isValid: true,
    mime: audioFile.type,
  };
};
