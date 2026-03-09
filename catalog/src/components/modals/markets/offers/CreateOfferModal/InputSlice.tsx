// Components
import { Text } from "theme-ui";
import StyledPercentInput from "@/components/styled/inputs/PercentInput";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import Page from "@/components/Forms/Page";

// Hooks
import { FormEvent } from "react";

// Types
import { CreateOfferFormData } from "./CreateOfferModal";

type InputSliceProps = {
  formData: CreateOfferFormData;
  resaleRoyalty: number;
  maxSlice: number;
  invalidOffer: any;
  handleFormChange: (e: FormChangeData) => void;
  handleContinueClick: (e: FormEvent<HTMLFormElement>) => void;
};

const InputSlice = ({
  formData,
  resaleRoyalty,
  maxSlice,
  invalidOffer,
  handleFormChange,
  handleContinueClick,
}: InputSliceProps) => {
  const sliceCaption = `The resale royalty on this record is ${resaleRoyalty}%. With no slice, you’ll receive ${maxSlice}% of the next sale.`;

  return (
    <Page>
      <Text as="div" sx={{ mt: 3, color: "text" }}>
        Include an optional slice to offer a portion of the next sale to the
        owner of this record.
      </Text>

      <StyledPercentInput
        label="Slice"
        name="slice"
        optional={true}
        value={formData.slice}
        placeholder={"0-" + maxSlice}
        caption={sliceCaption}
        invalidInput={Number(formData.slice) > maxSlice}
        errorMessage={"The maximum slice for this record is " + maxSlice + "%"}
        onChange={handleFormChange}
        disabled={false}
      />

      <StyledActionButton
        onClick={handleContinueClick}
        disabled={invalidOffer?.SLICE_TOO_HIGH_ERR} // since slice is optional no need to disable if input is empty
        defaultText="Continue"
        styles={{ mt: 5 }}
      />
    </Page>
  );
};

export default InputSlice;
