// Components
import { Box } from "theme-ui";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledApproveErc20Button from "@/components/styled/buttons/ApproveErc20Button";
import Page from "@/components/Forms/Page";

// Hooks
import { FormEvent, useMemo } from "react";

// Constants
import { WETH } from "@/constants/web3/tokens";

// Types
import { CreateOfferFormData } from "./CreateOfferModal";

type ReviewOfferProps = {
  owner: string;
  formData: CreateOfferFormData;
  invalidOffer: any;
  userHasActiveOffer: boolean;
  walletConnect: any;
  awaitingSignature: boolean;
  approvingErc20: boolean;
  approvedErc20: any;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  ownerHandle: string;
};

const ReviewOffer = ({
  owner,
  formData,
  invalidOffer,
  userHasActiveOffer,
  walletConnect,
  awaitingSignature,
  approvingErc20,
  approvedErc20,
  handleSubmit,
  ownerHandle,
}: ReviewOfferProps) => {
  const formattedCurrentOwner = useMemo<JSX.Element | "⏳">(
    () =>
      owner ? <StyledHandleLink handle={ownerHandle} userId={owner} /> : "⏳",
    [owner, ownerHandle],
  );

  return (
    <Page>
      <Box mb={5}>
        <StyledInfoItemRow
          property="Amount"
          value={Number(formData.amount) + " " + WETH.symbol}
        />
        {Number(formData.slice) ? (
          <StyledInfoItemRow property="Slice" value={formData.slice + "%"} />
        ) : (
          <></>
        )}
        <StyledInfoItemRow
          property="Current owner"
          value={formattedCurrentOwner}
          showDivider={false}
        />
      </Box>

      {approvedErc20 ? (
        <StyledActionButton
          onClick={handleSubmit}
          disabled={invalidOffer || awaitingSignature}
          actionLoading={awaitingSignature}
          loadingText={`Confirm in your${
            walletConnect ? " mobile" : ""
          } wallet`}
          defaultText={userHasActiveOffer ? "Update offer" : "Make offer"}
          autoFocus={true}
        />
      ) : (
        <StyledApproveErc20Button
          onClick={handleSubmit}
          disabled={approvingErc20}
          actionLoading={approvingErc20}
          currencySymbol={WETH.symbol}
          autoFocus={true}
        />
      )}
    </Page>
  );
};

export default ReviewOffer;
