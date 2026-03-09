// Components
import { Flex, Text } from "theme-ui";
import FlickeringDot from "@/components/styled/info/FlickeringDot";

const AuctionStatus = ({ auctionEndingSoon }) => {
  const color = auctionEndingSoon ? "orange" : "green";
  return (
    <Flex sx={{ alignItems: "center", ml: 4 }}>
      <FlickeringDot color={color} />
      <Text
        as="div"
        sx={{
          fontSize: 1,
          color: auctionEndingSoon ? "primary" : "green",
        }}
      >
        {auctionEndingSoon ? "Ending soon" : "Live"}
      </Text>
    </Flex>
  );
};

export default AuctionStatus;
