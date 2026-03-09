// Components
import Avatar from "@/components/Avatar";
import { Divider, Flex, Text } from "theme-ui";
import StyledCloseButton from "@/components/styled/buttons/CloseButton";

// Hooks
import { useEffect, useState } from "react";

// Utils
import { formatAddressWithTrailingChars } from "@/utils/address";
import PercentAllocationInput from "./PercentAllocationInput";

// Types
import type { Recipients } from "@/types/splits";
interface RecipientItemProps {
  recipient: Recipients;
  removeFromRecipientsList: (address: string) => void;
  changePercentageAllocation: (address: string, value: number) => void;
}

const RecipientItem = ({
  recipient,
  removeFromRecipientsList,
  changePercentageAllocation,
}: RecipientItemProps) => {
  const {
    address,
    handle,
    isController,
    name,
    avatar,
    type,
    percentAllocation,
  } = recipient;
  const [value, setValue] = useState<string | null>("");

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    const regex = /^\d{1,2}(\.\d{0,2})?$/;

    if (
      inputValue === "" ||
      (regex.test(inputValue) &&
        Number(inputValue) >= 0 &&
        Number(inputValue) < 100)
    ) {
      setValue(inputValue);
      changePercentageAllocation(address, Number.parseFloat(inputValue || "0"));
    }
  };

  const handleBlur = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    if (inputValue === "%") {
      setValue("");
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === ",") {
      event.preventDefault();
    }
  };

  useEffect(() => {
    setValue(percentAllocation > 0 ? percentAllocation.toString() : "");
    return () => {
      setValue("");
    };
  }, [percentAllocation]);

  return (
    <>
      <Flex
        sx={{
          alignItems: "center",
          flexShrink: 0,
          height: 100,
          justifyContent: "space-between",
          px: 5,
        }}
      >
        <Flex sx={{ alignItems: "center" }}>
          {type === "ens" && avatar ? (
            <img
              src={avatar}
              alt="avatar"
              sx={{
                width: 44,
                height: 44,
                maxHeight: 44,
                maxWidth: 44,
                borderRadius: "50%",
                border: "1px solid",
                borderColor: "border1",
              }}
            />
          ) : (
            <Avatar size={44} src={avatar} userId={address} />
          )}
          <Flex
            sx={{
              flexDirection: "column",
              alignItems: "flex-start",
              textAlign: "left",
              ml: 3,
            }}
          >
            <Text sx={{ color: "text", fontWeight: "thin", fontSize: 3 }}>
              {type === "catalog" || type === "ens"
                ? name
                : formatAddressWithTrailingChars(address)}
            </Text>
            {type === "catalog" && (
              <Text sx={{ fontSize: 2, color: "text3" }}>@{handle}</Text>
            )}
          </Flex>
        </Flex>
        <Flex sx={{ alignItems: "center", gap: 5 }}>
          <PercentAllocationInput
            value={value}
            handleChange={handleChange}
            handleKeyPress={handleKeyPress}
            handleBlur={handleBlur}
          />
          {!isController ? (
            <StyledCloseButton
              onClick={() => removeFromRecipientsList(address)}
            />
          ) : (
            <div sx={{ size: 24 }} />
          )}
        </Flex>
      </Flex>
      <Divider sx={{ my: 0 }} />
    </>
  );
};

export default RecipientItem;
