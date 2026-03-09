// Components
import { Flex, Text } from "theme-ui";
import { StyledInfoTag } from "./styles";
import FlickeringGreenDot from "@/components/styled/info/FlickeringGreenDot";
import FlickeringOrangeDot from "@/components/styled/info/FlickeringOrangeDot";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";

type AuctionInfoProps = {
  reservePrice: string;
  countdown: string;
  auctionEndingSoon: boolean;
};

const getHighlightColor = (
  countdown: string,
  auctionEndingSoon: boolean,
): string =>
  countdown ? (auctionEndingSoon ? "primary" : "green") : "border2";

const AuctionInfo = ({
  reservePrice,
  countdown,
  auctionEndingSoon,
}: AuctionInfoProps) => {
  const highlightColor = getHighlightColor(countdown, auctionEndingSoon);
  return (
    <StyledInfoTag>
      {countdown ? (
        <Flex sx={{ alignItems: "center" }}>
          {auctionEndingSoon ? <FlickeringOrangeDot /> : <FlickeringGreenDot />}
          <SkeletonTheme highlightColor="#585858">
            <Text
              as="div"
              sx={{
                fontSize: 0,
                fontVariationSettings: `'wght' 450`,
                color: highlightColor,
              }}
            >
              {countdown || <Skeleton width={52} duration={1} />}
            </Text>
          </SkeletonTheme>
        </Flex>
      ) : (
        <Text
          as="div"
          sx={{ fontSize: 0, fontVariationSettings: `'wght' 450` }}
        >
          <span sx={{ color: "text3", mr: 1 }}>Bid</span>
          &nbsp;{reservePrice}
        </Text>
      )}
    </StyledInfoTag>
  );
};

export default AuctionInfo;
