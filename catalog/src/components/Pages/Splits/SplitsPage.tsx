// Components
import Splits from "./components/Splits";

// Hooks
import { useState } from "react";

// Constants
import { VIEW_SPLIT } from "@/constants/nav";

const SplitsPage = () => {
  const [splitView, setSplitView] = useState(VIEW_SPLIT);
  return <Splits splitView={splitView} setSplitView={setSplitView} />;
};

export default SplitsPage;
