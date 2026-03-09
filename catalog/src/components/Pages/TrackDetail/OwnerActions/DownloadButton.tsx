// Components
import StyledActionButton from "@/components/styled/buttons/ActionButton";

// Utils
import { downloadAudioFile } from "@/utils/download";

// Hooks
import { useState } from "react";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";

const DownloadButton = ({ track }: { track: Partial<Tracks> }) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadClick = () => {
    setDownloading(true);
    downloadAudioFile(track, setDownloading);
  };

  return (
    <StyledActionButton
      onClick={handleDownloadClick}
      disabled={downloading}
      actionLoading={downloading}
      loadingText="Preparing"
      defaultText="Download"
      variant="purpleSecondarySmall"
      styles={{
        bg: "transparent",
        border: "2px solid",
        borderColor: "purple",
        cursor: "pointer",
        fontFamily: "body",
        fontSize: 1,
        opacity: 1,
        lineHeight: 0,
        py: 1,
        width: "120px",
        height: "30px",
        "&:disabled": {
          opacity: 0.5,
          cursor: "not-allowed",
        },
        "&:focus": {
          outline: "none",
        },
      }}
    />
  );
};

export default DownloadButton;
