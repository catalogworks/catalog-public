import { Button, Flex, Text } from "@theme-ui/components";
import { Recipients } from "@/types/splits";

interface TotalAllocationProps {
  recipientsList: Recipients[];
  handleSplitEvenly(): void;
  totalAllocation: number;
}

const TotalAllocation = ({
  recipientsList,
  handleSplitEvenly,
  totalAllocation,
}: TotalAllocationProps) => {
  return (
    <Flex
      sx={{
        justifyContent: "space-between",
        gap: 5,
        alignItems: "center",
        my: 6,
      }}
    >
      <Button
        variant="secondarySmall"
        disabled={recipientsList.length < 2}
        onClick={handleSplitEvenly}
        sx={{
          "&:disabled": {
            opacity: 0.5,
          },
        }}
      >
        Split evenly
      </Button>
      <Text
        sx={{
          fontSize: 3,
          color:
            totalAllocation === 100
              ? "green"
              : totalAllocation > 100
                ? "red"
                : "text3",
        }}
      >
        {totalAllocation}% allocated
      </Text>
    </Flex>
  );
};

export default TotalAllocation;
