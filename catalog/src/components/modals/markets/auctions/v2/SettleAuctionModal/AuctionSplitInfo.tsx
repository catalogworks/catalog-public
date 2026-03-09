// Components
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Utils
import { getResaleRoyalty } from "@/utils/records";
import { getAuctionSplitPercentageUi } from "@/utils/auctions";

// Constants
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { AUCTION_SPLIT } from "@/constants/tooltips";

// Types
import {
  Squidward_Token,
  Squidward_V2_Auction,
} from "@/types/__generated__/hasura/types";
type AuctionSplitInfoProps = {
  auction: Squidward_V2_Auction;
  curatorHandle: string;
  token: Partial<Squidward_Token>;
};

const AuctionSplitInfo = ({
  auction,
  curatorHandle,
  token,
}: AuctionSplitInfoProps) => {
  const { curator, curator_fee_percentage } = auction;
  const resaleRoyalty = getResaleRoyalty(token);
  const prevOwnerBidShare = token.media?.prev_owner_slice ?? "0";
  const formattedCurator = (
    <StyledHandleLink handle={curatorHandle} userId={curator} />
  );

  const auctionSplitPercentageUi = getAuctionSplitPercentageUi(
    curator_fee_percentage,
    resaleRoyalty,
    prevOwnerBidShare,
    token.token_contract !== zoraAddresses["mainnet"]["Media"],
  );

  return (
    <>
      <StyledInfoItemRow
        property="Auction split"
        value={auctionSplitPercentageUi}
        tooltipType={AUCTION_SPLIT}
      />
      <StyledInfoItemRow
        property="Auction split recipient"
        value={formattedCurator}
        showDivider={false}
      />
    </>
  );
};
export default AuctionSplitInfo;
