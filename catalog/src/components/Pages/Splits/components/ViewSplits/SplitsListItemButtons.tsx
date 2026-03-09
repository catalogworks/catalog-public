// Components
import { Tooltip } from "@/components/Tooltips/tooltips";
import { Button, Grid, Link, Image, Text, Flex } from "theme-ui";

// Constants
import { NOT_CONTROLLER_OF_SPLIT } from "@/constants/tooltips";

// Types
import type { Split } from "@0xsplits/splits-sdk/types";

interface SplitsListItemButtonsProps {
  selectButtonRef: React.RefObject<HTMLButtonElement>;
  editButtonRef: React.RefObject<HTMLButtonElement>;
  linkButtonRef: React.RefObject<HTMLAnchorElement>;
  isUserTheController: boolean;
  currentRoute: string;
  setSplitToEdit: (split: Split) => void;
  split: Split;
  splitURL: string;
  isOpen: boolean;
}

const SplitsListItemButtons = ({
  selectButtonRef,
  editButtonRef,
  linkButtonRef,
  isUserTheController,
  setSplitToEdit,
  split,
  splitURL,
  isOpen,
  currentRoute,
}: SplitsListItemButtonsProps) => {
  const onSplitPage = currentRoute.includes("/splits");

  const modifiedTooltip = {
    ...NOT_CONTROLLER_OF_SPLIT,
    id: split.address,
  };
  return (
    <Grid
      gap={6}
      sx={{
        position: "absolute",
        right: 6,
        alignItems: "center",
        gridTemplateColumns:
          isUserTheController && onSplitPage
            ? "1fr auto auto"
            : !onSplitPage
              ? "1fr 1fr auto auto"
              : "auto auto",
      }}
    >
      {!isUserTheController && !onSplitPage && (
        <Flex
          sx={{
            justifyContent: "flex-end",
            alignItems: "center",
            height: 30,
            userSelect: "none",
          }}
        >
          <Tooltip info={modifiedTooltip} />
        </Flex>
      )}
      <Button
        variant="primarySmall"
        sx={{
          width: 100,
          px: 16,
          display: !onSplitPage ? "inline" : "none",
          alignItems: "center",
          justifyContent: "center",
          userSelect: "none",
        }}
        ref={selectButtonRef}
      >
        Select
      </Button>

      <Button
        variant="secondarySmall"
        sx={{
          width: 100,
          px: 16,
          display: isUserTheController ? "inline" : "none",
          alignItems: "center",
          justifyContent: "center",
          userSelect: "none",
        }}
        ref={editButtonRef}
        onClick={() => setSplitToEdit(split)}
      >
        Edit
      </Button>

      <Link href={splitURL} target="_blank" ref={linkButtonRef}>
        <Image
          alt="collapse"
          sx={{
            verticalAlign: "middle",
            size: 24,
            userSelect: "none",
          }}
          src="/assets/icons/misc/link.svg"
        />
      </Link>
      <Text as="div" sx={{ color: "text3" }}>
        <Image
          alt="collapse"
          sx={{
            verticalAlign: "middle",
            size: 24,
            userSelect: "none",
          }}
          src={`/assets/icons/misc/chev-${isOpen ? "up" : "down"}.svg`}
        />
      </Text>
    </Grid>
  );
};

export default SplitsListItemButtons;
