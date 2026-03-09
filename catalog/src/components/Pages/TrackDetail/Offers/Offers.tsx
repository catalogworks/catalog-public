// Components
import { Box, Text } from "theme-ui";
import { Tooltip } from "@/components/Tooltips/tooltips";
import OfferItem from "./OfferItem";

// Constants
import { SLICE } from "@/constants/tooltips";

// Hooks
import { useEffect } from "react";

// Types
import { Squidward_V1_Offer } from "@/types/__generated__/hasura/types";

type OffersProps = {
  offers: Squidward_V1_Offer[];
  enableAcceptOffers: boolean;
  actionButtonDisabled: boolean;
  openAcceptOfferModal: (
    offer: Squidward_V1_Offer,
    offererHandle: string,
  ) => void;
  fetchUserInfoByAddresses: (addresses: string[]) => void;
  getHandle: (address: string) => string;
};

const Offers = ({
  offers,
  enableAcceptOffers,
  actionButtonDisabled,
  openAcceptOfferModal,
  fetchUserInfoByAddresses,
  getHandle,
}: OffersProps) => {
  useEffect(() => {
    if (offers?.length) {
      const addresses = offers.map((offer) => offer.offerer.toLowerCase());
      const uniqueAddresses = Array.from(new Set(addresses));
      fetchUserInfoByAddresses(uniqueAddresses);
    }
  }, [offers, fetchUserInfoByAddresses]);

  return (
    <Box sx={{ py: 4, pr: 5, pl: 6 }}>
      <table sx={{ width: "widthFull", textAlign: "left" }}>
        <thead>
          <tr sx={{ height: "40px" }}>
            <th>
              <Text as="div" variant="headingThree">
                Price
              </Text>
            </th>
            <th>
              <Text as="div" variant="headingThree">
                Slice
                <Tooltip
                  info={{
                    id: SLICE.id,
                    message: SLICE.message,
                    title: SLICE.title,
                  }}
                />
              </Text>
            </th>
            <th>
              <Text as="div" variant="headingThree">
                From
              </Text>
            </th>
            <th>
              <Text as="div" variant="headingThree">
                Age
              </Text>
            </th>
            {enableAcceptOffers && <th></th>}
          </tr>
        </thead>
        <tbody>
          {offers?.map((offer) => (
            <OfferItem
              key={offer.id}
              offer={offer}
              offererHandle={getHandle(offer.offerer)}
              enableAcceptOffers={enableAcceptOffers}
              actionButtonDisabled={actionButtonDisabled}
              openAcceptOfferModal={openAcceptOfferModal}
            />
          ))}
        </tbody>
      </table>
    </Box>
  );
};

export default Offers;
