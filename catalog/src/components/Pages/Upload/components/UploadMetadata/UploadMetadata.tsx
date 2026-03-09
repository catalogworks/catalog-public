// Components
import { Box, Divider, Field, Heading, Text } from "theme-ui";
import { StyledBackContinueButtons } from "../styles/styles";
import SelectedSplitDetail from "@/components/Pages/Splits/components/SelectedSplitDetail";
import {
  StyledTitleInput,
  StyledNotesInput,
  StyledResaleRoyaltyInput,
  StyledIsProjectSwitch,
  StyledProjectNotesInput,
  StyledTrackNumberInput,
  StyledAddASplitStep,
  StyledOptIntoCosignsSwitch,
} from "../styles/UploadMetadataStyles";

// Utils
import { requiredLabel } from "@/utils/forms";

// Hooks
import { useMemo, useState } from "react";

// Constants
import { VIEW_SPLIT } from "@/constants/nav";

const UploadMetadata = ({
  formData,
  handleFormChange,
  clearProjectInfo,
  canSubmit,
  handleSubmit,
  goBack,
  addSplit,
  deleteSplit,
  setSplitView,
  splitToUpload,
  recipients,
  setRecipients,
  recipientAvatars,
}) => {
  const [isOnProject, setIsOnProject] = useState(false);

  const handleIsOnProjectChange = () => {
    if (isOnProject) {
      clearProjectInfo();
    }
    setIsOnProject(!isOnProject);
  };

  const handleAddSplitChange = () => {
    setSplitView(VIEW_SPLIT);
    addSplit();
  };

  const validProjectInfo = useMemo(() => {
    const { trackNumber, projectTitle, projectNotes } = formData;
    return isOnProject
      ? !!Number(trackNumber) && !!projectTitle
      : [projectTitle, projectNotes, trackNumber].every((s) => s === "");
  }, [isOnProject, formData]);

  return (
    <Box sx={{ mb: 6, width: "700px" }}>
      <Box sx={{ textAlign: "left", mb: 5 }}>
        <Heading>Add Details</Heading>
        <Text as="div" color="text2">
          You can&apos;t edit these details after your record is pressed
        </Text>
      </Box>
      <StyledTitleInput value={formData["title"]} onChange={handleFormChange} />
      <StyledNotesInput
        value={formData["description"]}
        onChange={handleFormChange}
      />
      {!splitToUpload && <StyledAddASplitStep onClick={handleAddSplitChange} />}
      {formData.royaltyPayoutAddress && (
        <SelectedSplitDetail
          changeSplit={handleAddSplitChange}
          deleteSplit={deleteSplit}
          splitToUpload={splitToUpload}
          recipients={recipients}
          setRecipients={setRecipients}
          recipientAvatars={recipientAvatars}
        />
      )}
      <StyledResaleRoyaltyInput
        value={formData["artistFee"]}
        onChange={handleFormChange}
      />
      <StyledOptIntoCosignsSwitch
        value={formData["optIntoCosigns"]}
        onChange={handleFormChange}
      />
      <StyledIsProjectSwitch
        value={isOnProject}
        onChange={handleIsOnProjectChange}
      />
      {isOnProject && (
        <Box>
          <Divider />
          <Field
            label={requiredLabel("Project Title") as any}
            name="projectTitle"
            type="text"
            required
            value={formData["projectTitle"]}
            onChange={handleFormChange}
            autoComplete="off"
          />
          <StyledProjectNotesInput
            value={formData["projectNotes"]}
            onChange={handleFormChange}
          />
          <StyledTrackNumberInput
            value={formData["trackNumber"]}
            onChange={handleFormChange}
          />
        </Box>
      )}
      <StyledBackContinueButtons
        goBack={goBack}
        goForward={handleSubmit}
        continueDisabled={!canSubmit || !validProjectInfo}
        continueText="Upload record"
      />
    </Box>
  );
};

export default UploadMetadata;
