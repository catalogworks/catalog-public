// Components
import { Flex } from "theme-ui";
import StyledSelect from "components/styled/inputs/Select";
import StyledTextArea from "components/styled/inputs/TextArea";
import StyledTextInput from "components/styled/inputs/TextInput";
import StyledInputError from "components/styled/inputs/InputError";
import StyledSwitchLarge from "components/styled/inputs/SwitchLarge";
import StyledActionButton from "components/styled/buttons/ActionButton";

// Constants
import { MAX_TITLE_LENGTH, MAX_NOTES_LENGTH } from "@/constants/playlist";

interface PlaylistInfoFormProps {
  isArtist: boolean;
  formData: {
    type: string;
    title: string;
    notes: string;
    isPrivate: boolean | null;
  };
  availableTypes: string[];
  validPlaylist: boolean;
  saving: boolean;
  saveError: any;
  goBack: () => void;
  setPrivacy: (isPrivate: boolean) => void;
  handleFormChange: (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>,
  ) => void;
  handleSubmit: (e: { preventDefault: () => void }) => Promise<boolean>;
}

const PlaylistInfoForm = ({
  isArtist,
  formData,
  availableTypes,
  validPlaylist,
  saving,
  saveError,
  goBack,
  setPrivacy,
  handleFormChange,
  handleSubmit,
}: PlaylistInfoFormProps) => {
  return (
    <Flex
      sx={{
        flexDirection: "column",
        width: "600px",
        ml: 5,
      }}
    >
      <StyledSwitchLarge
        label="Visibility"
        option1Text="Public"
        option2Text="Private"
        option1Active={!formData.isPrivate}
        setOption1Active={setPrivacy}
        styles={{ mt: 3 }}
      />
      {isArtist && (
        <StyledSelect
          label="Playlist type"
          name="type"
          options={availableTypes}
          value={formData.type}
          disabled={saving || availableTypes.length === 1}
          onChange={handleFormChange}
        />
      )}
      <StyledTextInput
        label="Title"
        name="title"
        value={formData.title}
        disabled={saving}
        maxLength={MAX_TITLE_LENGTH}
        minLength={1}
        onChange={handleFormChange}
      />

      <StyledTextArea
        label="Notes"
        name="notes"
        optional={true}
        value={formData.notes}
        disabled={saving}
        maxLength={MAX_NOTES_LENGTH}
        onChange={handleFormChange}
      />

      {saveError && <StyledInputError text={saveError.message} large={true} />}
      <Flex sx={{ mt: 3, mb: 6 }}>
        <StyledActionButton
          variant="secondary"
          defaultText="Cancel"
          onClick={goBack}
          styles={{ width: "49%", mr: "2%" }}
        />
        <StyledActionButton
          defaultText="Save"
          loadingText="Saving"
          actionLoading={saving}
          disabled={!validPlaylist || saving}
          onClick={handleSubmit}
          styles={{ width: "49%" }}
        />
      </Flex>
    </Flex>
  );
};

export default PlaylistInfoForm;
