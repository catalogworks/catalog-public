// Components
import { Button, Flex, Text } from "theme-ui";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import StackedAvatars, {
  type Avatar,
} from "@/components/Avatar/StackedAvatars";

// Types
import type { Styles } from "@/types/misc";

interface OpenSplitButtonProps {
  recipientAvatars: Avatar[];
  onClick: () => void;
  styles?: Styles;
}

const OpenSplitButton = ({
  recipientAvatars,
  onClick,
  styles,
}: OpenSplitButtonProps) => {
  return (
    <Button
      variant="tertiary"
      onClick={onClick}
      sx={{
        height: 48,
        width: "max-content",
        px: 4,
        ...styles,
      }}
    >
      <Flex
        sx={{
          maxWidth: 120,
          alignItems: "center",
          justifyContent: "space-between",
          gap: 3,
        }}
      >
        <Text sx={{ color: "text2", flexShrink: 0 }}>Splits</Text>
        <SkeletonTheme baseColor="#262626" highlightColor="#585858">
          {recipientAvatars.length ? (
            <StackedAvatars avatars={recipientAvatars} size={28} />
          ) : (
            <Skeleton width={42} duration={1} />
          )}
        </SkeletonTheme>
      </Flex>
    </Button>
  );
};

export default OpenSplitButton;
