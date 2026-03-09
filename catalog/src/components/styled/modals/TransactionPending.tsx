// Components
import { Box, Grid, Link, Image } from "theme-ui";
import { TitleTransition } from "@/components/TitleTransitions";
import Spinner from "@/components/Spinner";

// Utils
import { etherscanLink } from "@/utils/links";

type StyledTransactionPendingProps = {
  txPendingMessages: string[];
  txHash?: string;
};

const StyledTransactionPending = ({
  txPendingMessages,
  txHash,
}: StyledTransactionPendingProps) => (
  <Grid sx={{ width: "100%", placeItems: "center" }}>
    <Box sx={{ textAlign: "center", my: 6 }}>
      <Spinner />
      <TitleTransition titles={txPendingMessages} interval={6000} />
      {txHash && (
        <Box
          sx={{
            textAlign: "center",
            mt: 10,
          }}
        >
          <Link
            href={etherscanLink(txHash)}
            target="_blank"
            sx={{
              color: "text3",
              textDecoration: "underline",
            }}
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
  </Grid>
);

export default StyledTransactionPending;
