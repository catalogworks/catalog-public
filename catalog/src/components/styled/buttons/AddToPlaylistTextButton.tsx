import { Button, Flex, Image } from "theme-ui";

interface StyledAddToPlaylistTextButtonProps {
  onClick: () => void;
  disabled?: boolean;
  actionLoading?: boolean;
  variant?: string;
  styles?: { [key: string]: string | number };
  autoFocus?: boolean;
}

export const StyledAddToPlaylistTextButton = ({
  onClick,
  disabled,
  actionLoading,
  variant = "tertiary",
  styles = null,
  autoFocus,
}: StyledAddToPlaylistTextButtonProps) => (
  <Button
    onClick={onClick}
    disabled={disabled || actionLoading}
    variant={variant}
    autoFocus={autoFocus}
    sx={{
      width: 48,
      height: 48,
      flexShrink: 0,
      ...styles,
    }}
  >
    <Flex sx={{ px: 3 }}>
      <Image
        alt="collapse"
        draggable="false"
        sx={{
          verticalAlign: "middle",
          size: 24,
          userSelect: "none",
        }}
        src="/assets/icons/misc/add-to-space.svg"
      />
    </Flex>
  </Button>
);

export default StyledAddToPlaylistTextButton;
