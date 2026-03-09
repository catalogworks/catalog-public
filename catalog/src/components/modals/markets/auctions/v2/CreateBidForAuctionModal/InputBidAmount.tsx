// Components
import { Flex, Text } from "theme-ui";
import FixedCurrencyInput from "@/components/styled/inputs/FixedCurrencyInput";
import StyledBalance from "@/components/styled/modals/Balance";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import Page from "@/components/Forms/Page";

// Types
import { FormEvent, useMemo } from "react";

type InputBidAmountProps = {
  formData: { amount: number };
  invalidBid: any;
  minBidAmount: number;
  currencySymbol: string;
  formattedBalance: string;
  awaitingSignature: boolean;
  handleFormChange: (props: FormChangeData) => void;
  handleContinue: (e: FormEvent<HTMLFormElement>) => void;
};

const InputBidAmount = ({
  formData,
  invalidBid,
  minBidAmount,
  currencySymbol,
  formattedBalance,
  awaitingSignature,
  handleFormChange,
  handleContinue,
}: InputBidAmountProps) => {
  const caption = useMemo<JSX.Element>(
    () => (
      <>
        The minimum bid is{" "}
        <Text
          onClick={() => handleFormChange({ target: { value: minBidAmount } })}
          sx={{
            cursor: "pointer",
            fontSize: 1,
            color: "text3",
            fontVariationSettings: `'wght' 600`,
            "&:hover": {
              color: "text2",
            },
          }}
        >
          {minBidAmount + " " + currencySymbol}
        </Text>
      </>
    ),
    [minBidAmount, currencySymbol, handleFormChange],
  );

  const errorMessage = useMemo<string>(() => {
    if (invalidBid?.AMOUNT_TOO_LOW_ERR) {
      return invalidBid.AMOUNT_TOO_LOW_ERR.message;
    } else if (invalidBid?.BALANCE_TOO_LOW_ERR) {
      return "You don't have enough " + currencySymbol;
    } else if (invalidBid?.AMOUNT_IS_ZERO_ERR) {
      return invalidBid.AMOUNT_IS_ZERO_ERR.message;
    } else {
      return null;
    }
  }, [invalidBid, currencySymbol]);

  return (
    <Page>
      <Flex sx={{ flexDirection: "column" }}>
        <FixedCurrencyInput
          label="Amount"
          name="amount"
          caption={caption}
          value={formData.amount}
          disabled={awaitingSignature}
          currencySymbol={currencySymbol}
          invalidInput={invalidBid && !!formData.amount}
          errorMessage={errorMessage}
          onChange={handleFormChange}
        />
        <StyledBalance formattedBalance={formattedBalance} />
      </Flex>

      <StyledActionButton
        onClick={handleContinue}
        defaultText="Continue"
        disabled={!formData.amount || invalidBid}
        styles={{ mt: 5 }}
      />
    </Page>
  );
};

export default InputBidAmount;
