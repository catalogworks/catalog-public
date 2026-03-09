// Components
import { Box } from "theme-ui";
import SplitsListItem from "./SplitsListItem";

// Types
import type { Split } from "@0xsplits/splits-sdk/types";

interface SplitsListProps {
  splits: Split[];
  updatePage: (page: string) => void;
  setSplitView: (view: string) => void;
  setSplitToUpload: (split: Split) => void;
  setSplitToEdit: (split: Split) => void;
}

const SplitsList = ({
  splits,
  updatePage,
  setSplitView,
  setSplitToUpload,
  setSplitToEdit,
}: SplitsListProps) => {
  return (
    <Box sx={{ mb: 8, display: splits.length ? "block" : "none" }}>
      {splits.map((split) => {
        return (
          <SplitsListItem
            key={split.address}
            split={split}
            updatePage={updatePage}
            setSplitView={setSplitView}
            setSplitToUpload={setSplitToUpload}
            setSplitToEdit={setSplitToEdit}
          />
        );
      })}
    </Box>
  );
};

export default SplitsList;
