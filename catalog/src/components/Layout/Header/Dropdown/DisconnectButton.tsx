// Components
import { Flex, Text } from "theme-ui";

// Hooks
import { useAuth } from "@/hooks/useAuth";

const DisconnectButton = ({ isMobile }) => {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout().catch((err) => {
      console.error(err);
    });
  };

  return (
    <Flex
      sx={{
        variant: isMobile ? "" : "boxes.dropdownItem",
        pl: isMobile ? 5 : 4,
        py: 3,
      }}
      onClick={handleLogout}
    >
      <Text
        sx={{
          color: "text3",
          fontSize: [4, 3],
        }}
      >
        {"Disconnect"}
      </Text>
    </Flex>
  );
};

export default DisconnectButton;
