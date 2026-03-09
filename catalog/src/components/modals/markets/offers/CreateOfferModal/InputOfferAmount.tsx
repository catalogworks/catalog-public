// Components
import { Text } from "theme-ui";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import FixedCurrencyInput from "@/components/styled/inputs/FixedCurrencyInput";
import StyledWrapEthLink from "@/components/styled/modals/WrapEthLink";
import StyledBalance from "@/components/styled/modals/Balance";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import Page from "@/components/Forms/Page";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";
import { formatEther } from "viem";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";
import { FormEvent, useMemo } from "react";

// Constants
import { WETH } from "@/constants/web3/tokens";

// Types
import { Squidward_V1_Offer } from "@/types/__generated__/hasura/types";
import { CreateOfferFormData } from "./CreateOfferModal";

type InputOfferAmountProps = {
  formData: CreateOfferFormData;
  invalidOffer: any;
  activeOffer: Squidward_V1_Offer;
  formattedBalance: string;
  handleFormChange: (e: FormChangeData) => void;
  handleContinueClick: (e: FormEvent<HTMLFormElement>) => void;
};

const InputOfferAmount = ({
  formData,
  invalidOffer,
  activeOffer,
  formattedBalance,
  handleFormChange,
  handleContinueClick,
}: InputOfferAmountProps) => {
  // ignore slice error
  const invalidAmountInput =
    invalidOffer?.AMOUNT_IS_ZERO_ERR || invalidOffer?.BALANCE_TOO_LOW_ERR;
  const errorMsg = useMemo<string>(() => {
    if (invalidOffer?.AMOUNT_IS_ZERO_ERR) {
      return invalidOffer.AMOUNT_IS_ZERO_ERR.message;
    } else if (invalidOffer?.BALANCE_TOO_LOW_ERR) {
      return "You don't have enough " + WETH.symbol;
    } else {
      return null;
    }
  }, [invalidOffer]);

  const { currency: activeOfferCurrency } = useCurrency(
    activeOffer?.currency_address,
  );
  const formattedOfferAmount = formatAmountWithSymbol(
    activeOffer?.amount,
    activeOfferCurrency,
  );

  const slice = activeOffer ? Number(formatEther(activeOffer?.slice)) : null;
  const sliceText = slice ? (
    <>
      &nbsp;with a&nbsp;
      <Text sx={{ fontVariationSettings: `'wght' 500` }}>{Number(slice)}%</Text>
      &nbsp;slice
    </>
  ) : null;
  const modalDescription = (
    <>
      Your current offer is&nbsp;
      <span sx={{ fontVariationSettings: `'wght' 500` }}>
        {formattedOfferAmount}
      </span>
      {slice ? sliceText : <></>}.
    </>
  );

  return (
    <Page>
      {activeOffer && <StyledModalDescription text={modalDescription} />}
      <FixedCurrencyInput
        label="Amount"
        name="amount"
        value={formData.amount}
        invalidInput={invalidAmountInput && formData.amount}
        currencySymbol={WETH.symbol}
        errorMessage={errorMsg}
        onChange={handleFormChange}
      />
      <StyledWrapEthLink />
      <StyledBalance formattedBalance={formattedBalance} />
      <StyledActionButton
        onClick={handleContinueClick}
        disabled={!formData.amount || !!invalidAmountInput}
        defaultText="Continue"
        styles={{ mt: 5 }}
      />
    </Page>
  );
};

export default InputOfferAmount;
