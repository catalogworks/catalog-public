// Components
import { Flex, Button } from "theme-ui";

// Constants
import { EDIT_SPLIT } from "@/constants/nav";

interface ActionButtonsProps {
  disabled: boolean;
  splitView?: string;
  handleCancelSplit?: () => void;
  handleCreateSplit?: () => void;
  handleUpdateSplit?: () => void;
  handleCancelEditSplit?: () => void;
  primaryTitle: string;
  secondaryTitle: string;
  setError: (error: string) => void;
}

const ActionButtons = ({
  splitView,
  disabled,
  handleCreateSplit,
  handleCancelSplit,
  handleUpdateSplit,
  handleCancelEditSplit,
  primaryTitle,
  secondaryTitle,
  setError,
}: ActionButtonsProps) => {
  const handleSecondaryAction = () => {
    setError(null);
    if (splitView === EDIT_SPLIT) {
      handleCancelEditSplit();
    } else {
      handleCancelSplit();
    }
  };

  const handleMainAction = () => {
    if (splitView === EDIT_SPLIT) {
      handleUpdateSplit();
    } else {
      handleCreateSplit();
    }
  };
  return (
    <Flex
      sx={{ alignItems: "center", justifyContent: "center", gap: 2, mb: 5 }}
    >
      <Button variant="secondary" onClick={handleSecondaryAction}>
        {secondaryTitle}
      </Button>
      <Button variant="primary" disabled={disabled} onClick={handleMainAction}>
        {primaryTitle}
      </Button>
    </Flex>
  );
};

export default ActionButtons;
