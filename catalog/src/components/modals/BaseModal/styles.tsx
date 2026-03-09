// Components
import { Flex, Heading, IconButton, Image } from "theme-ui";
import StyledCloseButton from "@/components/styled/buttons/CloseButton";

// Constants
import { ACTIONS } from "@/constants/modals";

// Types
import { ModalDispatch } from "@/types/misc";

type ModalHeaderProps = {
  title: string;
  closeModal: () => void;
  dispatch: ModalDispatch;
  backButton: boolean;
  resetModalFromPlayer?: () => void;
};

export const StyledModalHeader = ({
  title,
  closeModal,
  dispatch,
  backButton,
  resetModalFromPlayer,
}: ModalHeaderProps) => {
  const handleClose = () => {
    dispatch({ type: ACTIONS.RESET_INDEX });
    closeModal();
    resetModalFromPlayer && resetModalFromPlayer();
  };

  return (
    <Flex
      sx={{
        width: "100%",
        justifyContent: "space-between",
        alignItems: "center",
        px: 5,
        py: 2,
      }}
    >
      <IconButton
        name="BackButton"
        onClick={() => dispatch({ type: ACTIONS.DECREMENT })}
        sx={{
          visibility: `${backButton ? "visible" : "hidden"}`,
          cursor: "pointer",
          userSelect: "none",
          variant: "hovers.hoverOne",
          opacity: 0.6,
          "&:active": {
            transform: "translateX(-1px)",
          },
        }}
      >
        <Image
          width={24}
          height={24}
          draggable="false"
          src="/assets/icons/misc/chevron-left.svg"
          alt="Back button"
          sx={{
            minWidth: 30,
            minHeight: 30,
            userSelect: "none",
          }}
        />
      </IconButton>
      <Heading variant="headingSecondary"> {title ?? null}</Heading>
      {title && <StyledCloseButton onClick={() => handleClose()} />}
    </Flex>
  );
};
