// Components
import { Flex, Image, Link, Text } from "theme-ui";
import { StyledProperty, TrackInfoSection } from "./styles";
import { Tooltip } from "@/components/Tooltips/tooltips";

// Constants
import { LEGACY_CATALOG_RECORDS, RESALE_ROYALTY } from "@/constants/tooltips";
import { zoraAddresses } from "@catalogworks/cdk-viem";

// Utils
import { formatDate } from "@/utils/date";
import { getEtherscanUrlForNft } from "@/utils/misc";
import { getFormatFromMimeType } from "@/utils/upload";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";

const Property = ({ property, value, tooltip = null }) => (
  <StyledProperty>
    <Text as="div" variant="headingThree">
      {property}
    </Text>
    <Text as="div" sx={{ fontSize: [2, 3] }}>
      {value}
      {tooltip}
    </Text>
  </StyledProperty>
);

type TokenInfoProps = {
  track: Tracks;
  resaleRoyalty: number;
};

const TokenInfo = ({ track, resaleRoyalty }: TokenInfoProps) => {
  return (
    <TrackInfoSection headerText={"Token Info"}>
      <Flex
        sx={{
          justifyContent: "flex-start",
          alignItems: ["space-between", "space-between", "flex-start"],
          width: "100%",
          flexDirection: "column",
          pb: 7,
          gap: 4,
        }}
      >
        <Property
          property="Date Pressed"
          value={formatDate(track.created_at)}
        />
        <Property
          property="Resale royalty"
          value={`${resaleRoyalty}%`}
          tooltip={<Tooltip info={RESALE_ROYALTY} />}
        />
        {track.contract_address === zoraAddresses.mainnet.Media && (
          <Property
            property="Version"
            value="Zora"
            tooltip={<Tooltip info={LEGACY_CATALOG_RECORDS} />}
          />
        )}
        <StyledProperty>
          <Text as="div" variant="headingThree">
            Token ID
          </Text>
          <Link
            sx={{
              display: "flex",
              fontSize: [2, 3],
              color: "text",
              textDecoration: "underline",
            }}
            href={getEtherscanUrlForNft(track.contract_address, track.nft_id)}
            target="_blank"
          >
            {track.nft_id}
            <Image src="/assets/icons/misc/link-arrow-white.svg" alt="link" />
          </Link>
        </StyledProperty>
        <Property
          property="Format"
          value={getFormatFromMimeType(track.mime_type)}
        />
      </Flex>
    </TrackInfoSection>
  );
};

export default TokenInfo;
