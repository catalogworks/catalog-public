// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledApproveErc20Button from "@/components/styled/buttons/ApproveErc20Button";
import Page from "@/components/Forms/Page";

// Hooks
import { FormEvent } from "react";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

type ReviewBidProps = {
  track: RecursivePartial<Tracks>;
  seller: string;
  sellerHandle: string;
  formData: { amount: number };
  currencySymbol: string;
  invalidBid: any;
  approvedErc20: boolean;
  awaitingSignatureText: string;
  awaitingSignature: boolean;
  approvingErc20: boolean;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
};

const ReviewBid = ({
  track,
  seller,
  sellerHandle,
  formData,
  currencySymbol,
  invalidBid,
  approvedErc20,
  awaitingSignatureText,
  awaitingSignature,
  approvingErc20,
  handleSubmit,
}: ReviewBidProps) => {
  const formattedSeller = (
    <StyledHandleLink handle={sellerHandle} userId={seller} />
  );

  return (
    <Page>
      <StyledInfoItemRow
        property="Your bid"
        value={Number(formData.amount) + " " + currencySymbol}
      />
      <StyledInfoItemRow
        property="Resale royalty"
        value={track.artist_fee + "%"}
      />
      <StyledInfoItemRow
        property="Current owner"
        value={formattedSeller}
        showDivider={false}
      />

      {approvedErc20 || approvedErc20 == null ? ( // prevents flicker when checking if ERC20 is approved
        <StyledActionButton
          onClick={handleSubmit}
          disabled={invalidBid || awaitingSignature}
          actionLoading={awaitingSignature}
          loadingText={awaitingSignatureText}
          defaultText="Place bid"
          autoFocus={true}
          styles={{ mt: 5 }}
        />
      ) : (
        <StyledApproveErc20Button
          onClick={handleSubmit}
          disabled={approvingErc20}
          actionLoading={approvingErc20}
          currencySymbol={currencySymbol}
          autoFocus={true}
          styles={{ mt: 5 }}
        />
      )}
    </Page>
  );
};

export default ReviewBid;
