import { useEffect } from "react";
import { Link, Text, Flex, Grid, Image, Box } from "theme-ui";
// components
import Spinner from "@/components/Spinner";
// actions
import { ACTIONS } from "@/constants/modals";
// Utils
import { getEtherscanUrlForTx } from "utils/web3Lite";

const UpdateSplitModalInner = ({ dispatch, txHash }) => {
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Updating split" },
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
        <Text sx={{ mt: 3 }}>Your split is being updated</Text>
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

export default UpdateSplitModalInner;
