// Components
import { Button, Text, Image, Divider } from "theme-ui";
import SplitsListItemRecipientInfo from "./ViewSplits/SplitsListItemRecipientInfo";
import SplitListItemWrapper from "./ViewSplits/SplitListItemWrapper";

// Hooks
import { useEffect, useState } from "react";

// Types
import type { Avatar } from "@/components/Avatar/StackedAvatars";
import type { Split } from "@0xsplits/splits-sdk/types";
import type { Recipients } from "@/types/splits";

interface SelectedSplitDetailProps {
  splitToUpload: Split;
  recipients: Recipients[];
  recipientAvatars: Avatar[];
  changeSplit: () => void;
  deleteSplit: () => void;
  setRecipients: (recipients: Recipients[]) => void;
}

const SelectedSplitDetail = ({
  splitToUpload,
  recipients,
  recipientAvatars,
  changeSplit,
  deleteSplit,
  setRecipients,
}: SelectedSplitDetailProps) => {
  const [splitID, setSplitID] = useState("");

  useEffect(() => {
    if (splitToUpload) {
      const { controller, recipients: unformattedRecipients } = splitToUpload;
      const formattedRecipients = unformattedRecipients.map((r) => {
        return {
          ...r,
          address: r.recipient.address,
          isController: controller.address === r.recipient.address,
        };
      });
      setRecipients(formattedRecipients);
      setSplitID(splitToUpload.address);
    }
    return () => {
      setRecipients([]);
    };
  }, [splitToUpload, setRecipients]);

  if (!splitToUpload) {
    return null;
  }

  return (
    <>
      <Divider sx={{ mt: 4, py: 0, mb: 0 }} />
      <SplitListItemWrapper gap={6}>
        <SplitsListItemRecipientInfo
          recipients={recipients}
          recipientsAvatars={recipientAvatars}
          id={splitID}
        />
        <Button
          variant="secondarySmall"
          sx={{
            width: 100,
            px: 16,
            alignItems: "center",
            justifyContent: "center",
            userSelect: "none",
            cursor: "pointer",
            display: "inline-block",
          }}
          onClick={changeSplit}
        >
          Change
        </Button>
        <Text as="div" sx={{ color: "text3" }} onClick={deleteSplit}>
          <Image
            alt="remove split button"
            sx={{
              verticalAlign: "middle",
              size: 32,
              cursor: "pointer",
              userSelect: "none",
              display: "inline-block",
            }}
            src="/assets/icons/misc/close-dark.svg"
          />
        </Text>
      </SplitListItemWrapper>
    </>
  );
};

export default SelectedSplitDetail;
