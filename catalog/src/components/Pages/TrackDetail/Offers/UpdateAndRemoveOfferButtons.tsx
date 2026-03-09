// Components
import { Divider, Flex } from "theme-ui";
import SmallOfferButton from "./SmallOfferButton";

type UpdateAndRemoeOfferButtonProps = {
  actionButtonDisabled: boolean;
  creatingOffer: boolean;
  removingOffer: boolean;
  handleCreateOfferClick: () => void;
  openRemoveOfferModal: () => void;
};

const UpdateAndRemoveOfferButtons = ({
  actionButtonDisabled,
  creatingOffer,
  removingOffer,
  handleCreateOfferClick,
  openRemoveOfferModal,
}: UpdateAndRemoeOfferButtonProps) => {
  return (
    <>
      <Divider my={4} />
      <Flex sx={{ gap: 4 }}>
        <SmallOfferButton
          defaultText="Update offer"
          loadingText="Updating offer"
          actionButtonDisabled={actionButtonDisabled}
          actionLoading={creatingOffer}
          onClick={handleCreateOfferClick}
        />
        <SmallOfferButton
          defaultText="Remove offer"
          loadingText="Removing offer"
          variant="redSecondarySmall"
          actionButtonDisabled={actionButtonDisabled}
          actionLoading={removingOffer}
          onClick={openRemoveOfferModal}
        />
      </Flex>
    </>
  );
};

export default UpdateAndRemoveOfferButtons;
