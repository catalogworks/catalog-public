// Components
import { Link, Text, Image, Grid, Box, Flex } from "theme-ui";
import Spinner from "@/components/Spinner";

// Hooks
import { useEffect } from "react";

// Constants
import { ACTIONS } from "@/constants/modals";

// Utils
import { getEtherscanUrlForTx } from "@/utils/web3Lite";

// Types
import { ModalDispatch } from "@/types/misc";

type CreateSplitModalInnerProps = {
  dispatch?: ModalDispatch;
  txHash: string;
};

const CreateSplitModalInner = ({
  dispatch,
  txHash,
}: CreateSplitModalInnerProps) => {
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Creating split" },
    });
  }, [dispatch]);

  return (
    <Grid sx={{ width: "100%", placeItems: "center" }}>
      <Flex
        sx={{
          my: 6,
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Spinner />
        <Text sx={{ mt: 3 }}>Your split is being created</Text>
        {txHash && (
          <Box
            sx={{
              textAlign: "center",
              mt: 10,
            }}
          >
            <Link
              href={getEtherscanUrlForTx(txHash)}
              target="_blank"
              sx={{ textDecoration: "underline", color: "text3" }}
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
      </Flex>
    </Grid>
  );
};

export default CreateSplitModalInner;
