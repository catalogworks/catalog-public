// Components
import { Link, Text } from "theme-ui";
import { Tooltip } from "@/components/Tooltips/tooltips";

// Constants
import { WETH } from "@/constants/tooltips";
import { UNISWAP_WETH_WRAPPER } from "@/constants/links";

const StyledWrapEthLink = () => (
  <>
    <Link
      href={UNISWAP_WETH_WRAPPER}
      target="_blank"
      sx={{
        width: "40%",
        fontSize: [0, 0],
        color: "text3",
      }}
    >
      <Text sx={{ color: "text3", fontSize: 1, "&:hover": { color: "text" } }}>
        Convert ETH to WETH
      </Text>
    </Link>

    <Tooltip info={WETH} />
  </>
);

export default StyledWrapEthLink;
