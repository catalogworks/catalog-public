// Components
import StyledActionButton from "@/components/styled/buttons/ActionButton";

type SmallOfferButtonProps = {
  defaultText: string;
  loadingText: string;
  variant?: string;
  actionButtonDisabled: boolean;
  actionLoading: boolean;
  onClick: () => void;
};

export const SmallOfferButton = ({
  defaultText,
  loadingText,
  variant = "secondarySmall",
  actionButtonDisabled,
  actionLoading,
  onClick,
}: SmallOfferButtonProps) => {
  return (
    <StyledActionButton
      onClick={onClick}
      actionLoading={actionLoading}
      disabled={actionButtonDisabled}
      defaultText={defaultText}
      loadingText={loadingText}
      variant={variant}
      styles={{
        width: "120px",
        height: "30px",
        bg: "transparent",
        border: "2px solid",
        cursor: "pointer",
        fontFamily: "body",
        fontSize: 1,
        opacity: 1,
        lineHeight: 0,
        py: 1,
        "&:disabled": {
          opacity: 0.5,
          cursor: "not-allowed",
        },
        "&:focus": {
          outline: "none",
        },
      }}
    />
  );
};

export default SmallOfferButton;
