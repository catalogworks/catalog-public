// Components
import { Box, Divider } from "theme-ui";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";

// Constants
import { AUCTION_SPLIT } from "@/constants/tooltips";

// Types
import {
  Squidward_Token,
  Squidward_V2_Auction,
  Squidward_V3_Auction,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

type AuctionSplitInfoProps = {
  token: Partial<Squidward_Token>;
  auction?: RecursivePartial<Squidward_V2_Auction | Squidward_V3_Auction>;
  auctionSplitPercentageUi?: string;
  userIsOwner: boolean;
  ownerOrSeller: string;
  ownerHandle: string;
  curatorHandle?: string;
};

const AuctionSplitInfo = ({
  auction,
  auctionSplitPercentageUi,
  ownerOrSeller, // uses seller if auction is active
  curatorHandle,
}: AuctionSplitInfoProps) => {
  // @ts-ignore
  const { approved, curator } = auction || {};
  const showCurator = curator && curator !== ownerOrSeller;

  return (
    <Box>
      {showCurator && (
        <>
          <Divider my={4} />
          <StyledInfoItemRow
            property="Auction split"
            value={auctionSplitPercentageUi}
            tooltipType={AUCTION_SPLIT}
          />
          <StyledInfoItemRow
            property={`Auction split recipient ${!approved ? "(pending)" : ""}`}
            value={<StyledHandleLink handle={curatorHandle} userId={curator} />}
            showDivider={false}
          />
        </>
      )}
    </Box>
  );
};

export default AuctionSplitInfo;
