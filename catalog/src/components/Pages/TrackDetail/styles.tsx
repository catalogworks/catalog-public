// Components
import React from "react";
import { Box, Flex } from "theme-ui";

export const StyledListingInfoSection = ({
  children,
}: {
  children: React.ReactNode;
}) => <Box>{children}</Box>;

export const MarketInfoContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <Flex
    sx={{
      flexDirection: ["column"],
      width: ["100%", "100%", "85%"],
      gap: [6, 6, 7],
      minWidth: [null, null, "500px"],
    }}
  >
    {children}
  </Flex>
);
