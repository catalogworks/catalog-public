// Components
import { Box, Button, Divider, Flex, Heading, Text } from "theme-ui";
import ViewMoreTextArea from "@/components/Layout/ViewMoreTextArea";
import { Tooltip } from "@/components/Tooltips/tooltips";

// Hooks
import { useModal } from "@/hooks/useModals";

// Utils
import { getFormatFromMimeType } from "@/utils/upload";

// Constants
import { RESALE_ROYALTY } from "@/constants/tooltips";

// Types
import { Uploads } from "@/types/__generated__/hasura/types";

const Property = ({ property, value, tooltip = null }) => (
  <Flex sx={{ alignItems: "flex-start" }}>
    <Text variant="headingThree" sx={{ fontSize: [2, 2] }}>
      {property}
    </Text>
    {tooltip && <Tooltip info={RESALE_ROYALTY} />}
    <Text sx={{ fontSize: [2, 2], ml: 2 }}>{value}</Text>
  </Flex>
);

const NotesContainer = ({ notes }) => {
  return (
    <Box mb={6}>
      <Heading sx={{ fontSize: [5, 5] }}>Notes</Heading>
      <Divider my={4} />
      <ViewMoreTextArea
        text={notes}
        linesThreshold={8}
        styles={{ fontSize: [2, 3], whiteSpace: "pre-wrap", color: "text3" }}
      />
    </Box>
  );
};

const TokenInfo = ({ upload }: { upload: Uploads }) => {
  const { openOptOutOfCosignsToggleModal } = useModal(true);
  const cosignsButtonText = upload.opt_out_of_cosigns
    ? "Opt in to cosigns"
    : "Opt out of cosigns";
  return (
    <Flex sx={{ flexDirection: "column", width: "100%" }}>
      {upload.description && <NotesContainer notes={upload.description} />}
      <Heading sx={{ fontSize: [5, 5] }}>Token Info</Heading>
      <Divider my={4} />
      <Flex
        sx={{
          justifyContent: "flex-start",
          alignItems: "flex-start",
          width: "100%",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <Property
          property="Resale Royalty"
          value={upload.artist_fee + "%"}
          tooltip={Tooltip}
        />
        <Property
          property="Format"
          value={getFormatFromMimeType(upload.mime_type)}
        />
        <Button
          variant="purpleSecondarySmall"
          onClick={openOptOutOfCosignsToggleModal}
        >
          {cosignsButtonText}
        </Button>
      </Flex>
    </Flex>
  );
};

export default TokenInfo;
