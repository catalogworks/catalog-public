// Components
import { Text } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";
import { getFormattedAge } from "@/utils/offers";
import { formatEther } from "viem";

// Hooks
import { useNetworkSwitch } from "@/hooks/useNetworkSwitch";
import { useCurrency } from "@/hooks/useCurrency";

// Types
import type { Squidward_V1_Offer } from "@/types/__generated__/hasura/types";

type OfferItemProps = {
  offer: Squidward_V1_Offer;
  offererHandle: string;
  enableAcceptOffers: boolean;
  actionButtonDisabled: boolean;
  openAcceptOfferModal: (
    offer: Squidward_V1_Offer,
    offererHandle: string,
  ) => void;
};

const OfferItem = ({
  offer,
  offererHandle,
  enableAcceptOffers,
  actionButtonDisabled,
  openAcceptOfferModal,
}: OfferItemProps) => {
  const { amount, offerer, created_at_timestamp, currency_address, slice } =
    offer;
  const { currency } = useCurrency(currency_address);
  const formattedAmount = formatAmountWithSymbol(amount, currency);
  const formattedSlice = `${Number.parseFloat(
    Number(formatEther(slice)).toFixed(2),
  )}%`;
  const age = getFormattedAge(new Date(created_at_timestamp));
  const { handleClick } = useNetworkSwitch();

  return (
    <tr sx={{ height: "48px" }}>
      <td>
        <Text as="div" sx={{ fontSize: [1, 2, 3] }}>
          {formattedAmount}
        </Text>
      </td>
      <td sx={{ pr: 5 }}>
        <Text as="div" sx={{ fontSize: [1, 2, 3] }}>
          {slice ? formattedSlice : "-"}
        </Text>
      </td>
      <td>
        <StyledHandleLink handle={offererHandle} userId={offerer} />
      </td>
      <td>
        <Text as="div" sx={{ fontSize: [1, 2, 3] }}>
          {age}
        </Text>
      </td>
      {enableAcceptOffers && (
        <td>
          <StyledActionButton
            onClick={() =>
              handleClick(() => openAcceptOfferModal(offer, offererHandle))
            }
            disabled={actionButtonDisabled}
            loadingText="Accepting bid"
            defaultText="Accept"
            variant="textButton"
            color="green"
            styles={{ fontSize: 2 }}
          />
        </td>
      )}
    </tr>
  );
};

export default OfferItem;
