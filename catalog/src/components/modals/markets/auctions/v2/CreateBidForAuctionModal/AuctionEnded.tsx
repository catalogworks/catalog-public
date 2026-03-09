// Components
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import StyledActionButton from "@/components/styled/buttons/ActionButton";

// Context
import { ModalContext } from "@/store";

// Hooks
import { useContext } from "react";

// Constants
import { ACTIONS } from "@/constants/modals";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";
import { ModalDispatch, RecursivePartial } from "@/types/misc";

type AuctionEndedProps = {
  track: RecursivePartial<Tracks>;
  winner: string;
  winnerHandle: string;
  formattedWinningBid: string;
  dispatch: ModalDispatch;
};

const AuctionEnded = ({
  track,
  winner,
  winnerHandle,
  formattedWinningBid,
  dispatch,
}: AuctionEndedProps) => {
  const formattedWinner = (
    <StyledHandleLink handle={winnerHandle} userId={winner} />
  );

  const { closeModal } = useContext(ModalContext);
  const handleClose = () => {
    dispatch({ type: ACTIONS.RESET_INDEX });
    closeModal();
  };

  return (
    <>
      <StyledMiniTrackDetail track={track} />
      <StyledModalDescription text="This auction has ended" />
      <StyledInfoItemRow property="Winning bid" value={formattedWinningBid} />
      <StyledInfoItemRow
        property="Winner"
        value={formattedWinner}
        showDivider={false}
      />
      <StyledActionButton
        onClick={handleClose}
        defaultText="Close"
        autoFocus={true}
        styles={{ mt: 5 }}
      />
    </>
  );
};

export default AuctionEnded;
