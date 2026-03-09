// Components
import { Box, Flex } from "theme-ui";
import Header from "../Shared/Header";
import Spinner from "@/components/Spinner";
import EditSplitForm from "./EditSplitForm";

// Hooks
import { useState, useEffect } from "react";

// Utils
import { getCatalogUser } from "@/utils/splits";

// Types
import type { Recipients } from "@/types/splits";
import type { Split } from "@0xsplits/splits-sdk/types";

type EditSplitViewProps = {
  splitView: string;
  splitToEdit: Split;
  setSplitView: (splitView: string) => void;
  getUserSplits: () => Promise<void>;
  setSplitToEdit: (split: Split) => void;
};

const EditSplitView = ({
  splitView,
  splitToEdit,
  setSplitView,
  getUserSplits,
  setSplitToEdit,
}: EditSplitViewProps) => {
  const [recipientsList, setRecipientsList] = useState<Recipients[]>(null);

  const fetchRecipients = async () => {
    try {
      const controllerAddress = splitToEdit.controller.address;
      const recipients = await Promise.all(
        splitToEdit.recipients.map(async (r) => {
          const { address } = r.recipient;
          const catalogUser = await getCatalogUser(address);
          const { name, handle, avatar } = catalogUser;
          if (catalogUser) {
            return {
              ...r,
              isController: controllerAddress === address,
              address,
              name,
              handle,
              avatar,
              type: "catalog",
            };
          }
          return {
            ...r,
            address,
            isController: controllerAddress === address,
          };
        }),
      );

      if (JSON.stringify(recipients) !== JSON.stringify(recipientsList)) {
        const controllerIndex = recipients.findIndex((r) => !!r.isController);
        const controller = recipients[controllerIndex];
        recipients.splice(controllerIndex, 1);
        recipients.unshift(controller);
        setRecipientsList(recipients);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (splitToEdit) {
      fetchRecipients();
    }
  }, [splitToEdit]);

  return (
    <Box variant="layouts.xs" sx={{ mt: 8, pb: 1 }}>
      <Header
        title="Edit split"
        description="Add each split recipient and their share. Ownership must total 100%."
      />
      {recipientsList ? (
        <EditSplitForm
          splitView={splitView}
          recipientsList={recipientsList}
          setRecipientsList={setRecipientsList}
          setSplitView={setSplitView}
          getUserSplits={getUserSplits}
          splitToEdit={splitToEdit}
          setSplitToEdit={setSplitToEdit}
        />
      ) : (
        <Flex
          sx={{
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
            mt: 10,
          }}
        >
          <Spinner />
        </Flex>
      )}
    </Box>
  );
};

export default EditSplitView;
