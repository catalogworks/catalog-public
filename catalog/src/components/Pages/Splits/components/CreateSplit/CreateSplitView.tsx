// Components
import { Box } from "theme-ui";
import CreateSplitForm from "./CreateSplitForm";
import Header from "../Shared/Header";

// Hooks
import { useCallback, useEffect, useState, useContext } from "react";

// Context
import { UserContext } from "@/store";

// Types
import type { Recipients } from "@/types/splits";

type CreateSplitViewProps = {
  setSplitView: (splitView: string) => void;
  getUserSplits: () => Promise<void>;
};

const CreateSplitView = ({
  setSplitView,
  getUserSplits,
}: CreateSplitViewProps) => {
  const [{ user }] = useContext(UserContext);
  const [recipientsList, setRecipientsList] = useState<Recipients[]>([]);

  const initFormAndRecipientsWithUser = useCallback(async () => {
    setRecipientsList([
      ...recipientsList,
      {
        isController: true,
        address: user.id as `0x${string}`,
        percentAllocation: 0,
        handle: user.handle,
        name: user.name,
        avatar: user.picture_uri,
        type: "catalog",
      },
    ]);
  }, [recipientsList, user]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: including initFormAndRecipientsWithUser() causes an infinite loop
  useEffect(() => {
    if (user.id) {
      initFormAndRecipientsWithUser();
    }
    return () => setRecipientsList([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <Box variant="layouts.xs" sx={{ mt: 8, pb: 1 }}>
      <Header
        title="Create a split"
        description="Add each split recipient and their share. Ownership must total 100%."
      />
      <CreateSplitForm
        recipientsList={recipientsList}
        setRecipientsList={setRecipientsList}
        setSplitView={setSplitView}
        getUserSplits={getUserSplits}
      />
    </Box>
  );
};

export default CreateSplitView;
