// Components
import { Box, Image, Grid, Text, Link } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";

// Context
import { ModalContext } from "@/store";
import { useContext } from "react";

// Constants
import { ACTIONS } from "@/constants/modals";

// Utils
import { etherscanLink } from "@/utils/links";

// Types
import { ModalDispatch } from "@/types/misc";

type TransactionSuccessProps = {
  message: string;
  dispatch: ModalDispatch;
  txHash?: string;
};

const TransactionSuccess = ({
  message,
  dispatch,
  txHash,
}: TransactionSuccessProps) => {
  const { closeModal } = useContext(ModalContext);
  const handleClose = () => {
    dispatch({ type: ACTIONS.RESET_INDEX });
    closeModal();
  };

  return (
    <Grid sx={{ width: "100%", placeItems: "center" }}>
      <Box sx={{ textAlign: "center", my: 0 }}>
        <Image
          width="100"
          height="100"
          src="/assets/icons/misc/success.svg"
          alt="Green check"
        />
        <Text as="div" sx={{ mb: 3 }}>
          {message}
        </Text>

        {txHash && (
          <Box
            sx={{
              mb: 14,
              textAlign: "center",
            }}
          >
            <Link
              sx={{
                color: "text3",
                textDecoration: "underline",
              }}
              href={etherscanLink(txHash)}
              target="_blank"
            >
              View transaction
              <Image
                src="/assets/icons/misc/link-arrow-gray.svg"
                alt="Link arrow"
                sx={{ verticalAlign: "bottom" }}
              />
            </Link>
          </Box>
        )}
      </Box>
      <StyledActionButton
        autoFocus={true}
        disabled={false}
        actionLoading={false}
        onClick={() => handleClose()}
        defaultText="Close"
      />
    </Grid>
  );
};

export default TransactionSuccess;
