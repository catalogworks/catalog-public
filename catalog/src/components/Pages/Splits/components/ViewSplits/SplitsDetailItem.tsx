// Components
import { Text, Grid, Flex } from "theme-ui";
import Avatar from "@/components/Avatar";
import NextLink from "next/link";

// Hooks
import { useState, useEffect } from "react";
import { useRouter } from "next/router";

// Utils
import { formatAddress } from "@/utils/address";
import { getCatalogUser } from "@/utils/splits";

// Constants
import { ETH } from "@/constants/web3/tokens";

interface SplitsDetailItemProps {
  address: `0x${string}`;
  percentAllocation: number;
  amountDistributed?: unknown;
  activeBalances?: boolean;
  controllerAddress?: string;
}

const SplitsDetailItem = ({
  address,
  percentAllocation,
  amountDistributed,
  controllerAddress,
}: SplitsDetailItemProps) => {
  const [recipient, setRecipient] = useState(null);
  const currentPath = useRouter().asPath;
  const isOnUploadOrSplitPage =
    currentPath.includes("upload") || currentPath.includes("splits");

  const isController =
    controllerAddress &&
    controllerAddress.toLowerCase() === address.toLowerCase();

  useEffect(() => {
    const checkRecipient = async () => {
      const catalogUser = await getCatalogUser(address);
      setRecipient(catalogUser ?? { address });
    };
    checkRecipient();
  }, [address]);

  const handleDisplayRecipient = () => {
    if (recipient) {
      const { name, avatar, handle } = recipient;
      const catalogUserCheck = name && handle;

      return (
        <Flex
          sx={{
            gap: 3,
            alignItems: "center",
          }}
        >
          {recipient.avatar && (
            <Avatar size={28} src={avatar} userId={address} />
          )}
          {!recipient.avatar && <Avatar size={28} userId={address} />}
          <Flex
            sx={{
              flexDirection: "column",
              alignItems: "flex-start",
              fontSize: 3,
              textAlign: "left",
            }}
          >
            {catalogUserCheck ? (
              <NextLink
                href={`https://beta.catalog.works/${handle}`}
                passHref
                legacyBehavior
              >
                <Text sx={{ "&:hover": { cursor: "pointer" } }}>{name}</Text>
              </NextLink>
            ) : (
              <Text>{formatAddress(address)}</Text>
            )}
          </Flex>
          {isController && (
            <Flex
              sx={{
                justifyContent: "center",
                flexDirection: "column",
                backgroundColor: "surface3",
                borderRadius: "round",
                px: 12,
                py: 2,
                maxHeight: 27,
              }}
            >
              <Text
                variant="smallCaps"
                sx={{ userSelect: "none", lineHeight: "100%" }}
              >
                CONTROLLER
              </Text>
            </Flex>
          )}
        </Flex>
      );
    }
    if (!recipient) {
      return null;
    }
  };

  const calculateRevenue = () => {
    if (amountDistributed && Object.keys(amountDistributed).length) {
      const { formattedAmount, symbol } = amountDistributed[ETH.address];
      const revenue = (Number(formattedAmount) * percentAllocation) / 100;
      return `${revenue.toFixed(4)} ${symbol}`;
    }
    return "0 ETH";
  };
  return (
    <Grid
      sx={{
        gridTemplateColumns: isOnUploadOrSplitPage ? "2fr 1fr 1fr" : "2fr 1fr ",
        height: 56,
        py: 2,
        verticalAlign: "middle",
        justifyContent: "center",
        alignItems: "center",
        px: isOnUploadOrSplitPage ? 6 : 0,
        width: "100%",
        borderBottom: "1px solid",
        borderBottomColor: "border1",
        backgroundColor: isOnUploadOrSplitPage && "surface1",
        "&:last-child": {
          borderBottom: isOnUploadOrSplitPage ? "surface1" : "none",
        },
      }}
    >
      <Text sx={{ fontSize: [2, 3] }}>{handleDisplayRecipient()}</Text>
      <Text sx={{ textAlign: "right", fontSize: [2, 3] }}>
        {percentAllocation}%
      </Text>
      {isOnUploadOrSplitPage && (
        <Text sx={{ textAlign: "right", fontSize: [2, 3] }}>
          {calculateRevenue()}
        </Text>
      )}
    </Grid>
  );
};

export default SplitsDetailItem;
