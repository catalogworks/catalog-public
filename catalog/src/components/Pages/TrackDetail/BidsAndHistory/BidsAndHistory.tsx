// Components
import { Box, Flex, Heading } from "theme-ui";
import SwitchTransition from "@/components/transitions/SwitchTransition";
import Offers from "@/components/Pages/TrackDetail/Offers";
import History from "@/components/Pages/TrackDetail/History";
import Bids from "../Bids";

// Hooks
import { useAuctions } from "@/hooks/useAuctions";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";

// Constants
import { RECORD_HISTORY, RECORD_OFFERS, RECORD_BIDS } from "@/constants/nav";
import { OFFER_CREATED } from "@/constants/squidward";
import { ACTIVE_V3_AUCTION } from "@/constants/zora";

// Types
import {
  Squidward_Token,
  Squidward_V1_Offer,
} from "@/types/__generated__/hasura/types";

type BidsAndHistoryProps = {
  token: Partial<Squidward_Token>;
  actionButtonDisabled: boolean;
  getUri: (address: string) => string;
  getHandle: (address: string) => string;
  fetchUserInfoByAddresses: (addresses: string[]) => void;
  openAcceptOfferModal: (
    offer: Squidward_V1_Offer,
    offererHandle: string,
  ) => void;
};

const BidsAndHistory = ({
  token,
  actionButtonDisabled,
  getUri,
  getHandle,
  fetchUserInfoByAddresses,
  openAcceptOfferModal,
}: BidsAndHistoryProps) => {
  const { address } = useAccount();
  const [subnav, setSubnav] = useState<string>(RECORD_HISTORY);
  const { auction } = useAuctions(token);
  const { v1offers } = token || {};
  const activeV1Offers = v1offers?.filter(
    (offer) => offer.status === OFFER_CREATED,
  );
  const enableBidsTab = auction?.status === ACTIVE_V3_AUCTION;
  const enableOffersTab = !!activeV1Offers?.length;
  const enableAcceptOffers = token && token?.owner === address;

  useEffect(() => {
    // only show bids tab when auction is 'ACTIVE'
    if (!enableBidsTab) {
      setSubnav(RECORD_HISTORY);
    } else if (token) {
      setSubnav(RECORD_BIDS);
    }
  }, [token, enableBidsTab, setSubnav]);

  return (
    <Box sx={{ width: "100%" }}>
      <Flex sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Flex>
          {enableBidsTab && (
            <Heading
              onClick={() => setSubnav(RECORD_BIDS)}
              variant={subnav === RECORD_BIDS ? "text.navOn" : "text.navOff"}
              mr={4}
            >
              Bids
            </Heading>
          )}
          <Heading
            onClick={() => setSubnav(RECORD_HISTORY)}
            variant={subnav === RECORD_HISTORY ? "text.navOn" : "text.navOff"}
            mr={4}
          >
            History
          </Heading>
          {enableOffersTab && (
            <Heading
              onClick={() => setSubnav(RECORD_OFFERS)}
              variant={subnav === RECORD_OFFERS ? "text.navOn" : "text.navOff"}
            >
              Offers ({activeV1Offers.length})
            </Heading>
          )}
        </Flex>
      </Flex>

      <Box
        sx={{
          maxHeight: 1002,
          minHeight: 100,
          overflow: "auto",
          mt: 2,
          bg: "surface1",
          border: "2px solid",
          borderColor: "border1",
          borderRadius: "md",
          boxShadow:
            "rgba(12, 12, 12, 0.55) 0px 3px 6px -1px, rgba(0, 0, 0, 0.85) 0px 2px 3px -1px",
        }}
      >
        <SwitchTransition tKey={subnav} speed={200}>
          {subnav === RECORD_BIDS && (
            <Bids
              token={token}
              fetchUserInfoByAddresses={fetchUserInfoByAddresses}
              getHandle={getHandle}
              getUri={getUri}
            />
          )}
          {subnav === RECORD_OFFERS && (
            <Offers
              offers={activeV1Offers}
              enableAcceptOffers={enableAcceptOffers}
              actionButtonDisabled={actionButtonDisabled}
              openAcceptOfferModal={openAcceptOfferModal}
              fetchUserInfoByAddresses={fetchUserInfoByAddresses}
              getHandle={getHandle}
            />
          )}
          {subnav === RECORD_HISTORY && (
            <History
              token={token}
              fetchUserInfoByAddresses={fetchUserInfoByAddresses}
              getHandle={getHandle}
              getUri={getUri}
            />
          )}
        </SwitchTransition>
      </Box>
    </Box>
  );
};

export default BidsAndHistory;
