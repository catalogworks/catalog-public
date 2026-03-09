// Components
import { Box } from "theme-ui";
import CreateSplitView from "./CreateSplit/CreateSplitView";
import EditSplitView from "./EditSplit/EditSplitView";
import SplitsView from "./ViewSplits/SplitsView";

// Hooks
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAccount, usePublicClient } from "wagmi";

// Actions
import { getRelatedSplits } from "@/actions/splits";

// Constants
import { CREATE_SPLIT, EDIT_SPLIT, VIEW_SPLIT } from "@/constants/nav";

// Types
import type { Split } from "@0xsplits/splits-sdk/types";
interface SplitsPageProps {
  splitView: string;
  setSplitView: (splitView: string) => void;
  updatePage?: (page: string) => void;
  setSplitToUpload?: (split: Split) => void;
}

const SplitsPage = ({
  splitView,
  setSplitView,
  updatePage,
  setSplitToUpload,
}: SplitsPageProps) => {
  const currentRoute = useRouter();
  const onSplitsPage = currentRoute.asPath.includes("splits");

  const [splits, setSplits] = useState<Split[]>([]);
  const [splitToEdit, setSplitToEdit] = useState<Split | null>(null);
  const [loading, setLoading] = useState(false);
  const { address, chain } = useAccount();
  const publicClient = usePublicClient();

  const getUserSplits = useCallback(async () => {
    const sortByLastBlockFirst = (sp: Split[]) => {
      return sp.sort(
        (a: { createdBlock: number }, b: { createdBlock: number }) => {
          return b.createdBlock - a.createdBlock;
        },
      );
    };

    setLoading(true);
    const { receivingFrom } = await getRelatedSplits(
      chain,
      publicClient,
      address,
    );
    const sortedByLastBlockFirst = sortByLastBlockFirst(receivingFrom);
    const mutableSplits = sortedByLastBlockFirst.filter(
      (split) => split.controller,
    );
    setSplits(mutableSplits);
    setLoading(false);
  }, [chain, publicClient, address]);

  useEffect(() => {
    if (address) {
      getUserSplits();
    }
  }, [address, getUserSplits]);

  return (
    <Box sx={{ mt: !onSplitsPage ? -128 : 0 }}>
      {splitView === VIEW_SPLIT && (
        <SplitsView
          setSplitView={setSplitView}
          updatePage={updatePage}
          loading={loading}
          splits={splits}
          setSplitToUpload={setSplitToUpload}
          setSplitToEdit={setSplitToEdit}
        />
      )}
      {splitView === CREATE_SPLIT && (
        <CreateSplitView
          setSplitView={setSplitView}
          getUserSplits={getUserSplits}
        />
      )}
      {splitView === EDIT_SPLIT && (
        <EditSplitView
          splitView={splitView}
          setSplitView={setSplitView}
          getUserSplits={getUserSplits}
          splitToEdit={splitToEdit}
          setSplitToEdit={setSplitToEdit}
        />
      )}
    </Box>
  );
};

export default SplitsPage;
