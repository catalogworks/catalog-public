// Components
import { Grid, Spinner } from "theme-ui";

// Hooks
import { useRouter } from "next/router";
import { useEffect } from "react";

// Constants
import { CATALOG_RADIO_URL } from "@/constants/links";

const CosignPage = () => {
  const router = useRouter();
  const { chainId, contractAddress, tokenId } = router.query;
  const cosignUrl = `${CATALOG_RADIO_URL}chain/${chainId}/token/${contractAddress}/${tokenId}`;
  useEffect(() => {
    router.push(cosignUrl);
  }, [router, cosignUrl]);
  return (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  );
};

export default CosignPage;
