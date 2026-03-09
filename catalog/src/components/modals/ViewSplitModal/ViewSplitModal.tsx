// Components
import SplitsDetailItem from "@/components/Pages/Splits/components/ViewSplits/SplitsDetailItem";
import { Link, Text, Flex, Image } from "theme-ui";

// Hooks
import { useEffect } from "react";

// Constants
import { ACTIONS } from "@/constants/modals";

// Types
import type { ViewSplitModalProps } from "@/types/modals";

const ViewSplitModal = ({
  recipients,
  splitId,
  dispatch,
}: ViewSplitModalProps) => {
  const splitURL = `https://app.0xsplits.xyz/accounts/${splitId}`;

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Splits" },
    });
  }, [dispatch]);

  return (
    <>
      <Flex sx={{ flexDirection: "column" }}>
        {recipients.map((recipient) => {
          const { address, percentAllocation } = recipient;
          return (
            <SplitsDetailItem
              key={address}
              address={address}
              percentAllocation={percentAllocation}
            />
          );
        })}
      </Flex>
      <Link href={splitURL} target="_blank" sx={{ display: "inline-block" }}>
        <Text
          as="div"
          sx={{
            color: "text3",
            fontSize: 2,
            display: "flex",
            mt: 4,
          }}
        >
          View split
          <Image
            src="/assets/icons/misc/link-arrow-gray.svg"
            alt="external link icon"
          />
        </Text>
      </Link>
    </>
  );
};

export default ViewSplitModal;
