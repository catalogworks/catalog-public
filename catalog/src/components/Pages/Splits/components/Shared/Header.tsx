import React from "react";
import { Box, Flex, Text } from "theme-ui";

interface HeaderProps {
  title: string;
  description: string;
  children?: React.ReactNode;
}

const Header = ({ title, description, children }: HeaderProps) => {
  return (
    <Flex sx={{ justifyContent: "space-between", alignItems: "center" }}>
      <Box>
        <Text variant="heading">{title}</Text>
        <Text as="div">{description}</Text>
      </Box>
      {children}
    </Flex>
  );
};

export default Header;
