// Components
import { IconButton, Image } from "theme-ui";

// Hooks
import { useRouter } from "next/router";

// Constants
import { ZI_BACK_BUTTON } from "@/constants/zIndex";

interface BackButtonProps {
  primaryFunction?: () => void;
  updatePage?: (page: string) => void;
}

const BackButton = ({ primaryFunction, updatePage }: BackButtonProps) => {
  const router = useRouter();

  const goBack = () => {
    if (primaryFunction) {
      primaryFunction();
      return;
    }
    if (updatePage) {
      updatePage("METADATA");
      return;
    }
    window.history.length === 1 || window.history.length === 2
      ? router.push("/")
      : router.back();
  };

  return (
    <IconButton
      onClick={goBack}
      sx={{
        visibility: ["hidden", "hidden", "visible"],
        zIndex: ZI_BACK_BUTTON,
        position: "fixed",
        top: "61px",
        left: "10px",
        cursor: "pointer",
        userSelect: "none",
        variant: "hovers.hoverOne",
        opacity: 0.6,
        "&:active": {
          transform: "translateX(-1px)",
        },
      }}
    >
      <Image
        alt="back"
        width={24}
        height={24}
        draggable="false"
        src="/assets/icons/misc/back-button.svg"
        sx={{
          minWidth: 16,
          minHeight: 16,
          userSelect: "none",
        }}
      />
    </IconButton>
  );
};

export default BackButton;
