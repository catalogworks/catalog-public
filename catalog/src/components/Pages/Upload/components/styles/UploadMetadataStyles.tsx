// Components
import {
  Box,
  Button,
  Field,
  Flex,
  Image,
  Input,
  Label,
  Link,
  Switch,
  Text,
  Textarea,
} from "theme-ui";
import StyledPercentInput from "@/components/styled/inputs/PercentInput";
import { Tooltip } from "@/components/Tooltips/tooltips";

// Utils
import { requiredLabel } from "@/utils/forms";

// Constants
import {
  ADD_SPLIT,
  COSIGNS,
  RESALE_ROYALTY_UPLOAD_DETAILS,
} from "@/constants/tooltips";

export const StyledTitleInput = ({ value, onChange }) => (
  <Field
    // @ts-ignore
    label={requiredLabel("Title")}
    name="title"
    required
    value={value}
    onChange={onChange}
    placeholder="Don't include your artist name here"
    autoComplete="off"
  />
);

export const StyledNotesInput = ({ value, onChange }) => (
  <Field
    label="Notes"
    name="description"
    as={Textarea}
    rows={4}
    value={value}
    onChange={onChange}
    autoComplete="off"
    sx={{ minHeight: "128px", resize: "vertical", whiteSpace: "pre-wrap" }}
  />
);

export const StyledResaleRoyaltyInput = ({ value, onChange }) => (
  <Flex
    sx={{
      justifyContent: "space-between",
      alignItems: "flex-start",
      mt: 5,
    }}
  >
    <Box sx={{ width: "100%", textAlign: "left" }}>
      <Flex sx={{ alignItems: "center" }}>
        <Label sx={{ mt: 0 }}>Resale royalty</Label>
        <Tooltip info={RESALE_ROYALTY_UPLOAD_DETAILS} />
      </Flex>
      <Text as="div" sx={{ color: "text1", fontSize: 1, pr: 7 }}>
        The % collected each time this record is resold. <br />
        We <u>highly</u> recommend setting this to 10% or lower.
      </Text>
    </Box>
    <StyledPercentInput
      name="artistFee"
      value={value}
      onChange={onChange}
      placeholder="10"
      invalidInput={Number(value) > 50}
      errorMessage="Must be <= 50%"
      styles={{ maxWidth: "140px" }}
    />
  </Flex>
);

export const StyledAddASplitStep = ({ onClick }) => (
  <Flex
    sx={{
      alignItems: "center",
      justifyContent: "space-between",
      mt: 5,
    }}
  >
    <Box sx={{ textAlign: "left" }}>
      <Flex sx={{ alignItems: "center" }}>
        <Label sx={{ mt: 0 }}>Add a split</Label>
        <Tooltip info={ADD_SPLIT} />
      </Flex>
      <Text as="div" sx={{ color: "text1", fontSize: 1 }}>
        Split revenue with collaborators on primary and secondary sales and
        cosigns
      </Text>
    </Box>
    <Button
      variant="primarySmall"
      onClick={onClick}
      sx={{ width: 110, height: 30 }}
    >
      Add a split
    </Button>
  </Flex>
);

export const StyledIsProjectSwitch = ({ value, onChange }) => (
  <Flex
    sx={{
      my: 4,
      textAlign: "left",
      alignItems: "center",
      justifyContent: "space-between",
      verticalAlign: "center",
    }}
  >
    <Box sx={{ width: "100%", textAlign: "left" }}>
      <Label mt={0}>Add project metadata</Label>
      <Text as="div" sx={{ color: "text1", fontSize: 1, pr: 7 }}>
        Is this album on an album, EP, or other project?
      </Text>
    </Box>

    <Label
      sx={{
        mt: 0,
        flexShrink: "0",
        userSelect: "none",
        "> label": { mt: 0 },
      }}
    >
      <Switch
        name="isOnProject"
        value={value}
        onChange={onChange}
        data-testid="switch-btn"
      />
    </Label>
  </Flex>
);

export const StyledOptIntoCosignsSwitch = ({ value, onChange }) => (
  <Flex
    sx={{
      my: 4,
      textAlign: "left",
      alignItems: "center",
      justifyContent: "space-between",
      verticalAlign: "center",
    }}
  >
    <Box sx={{ width: "100%", textAlign: "left" }}>
      <Flex sx={{ mt: 0, alignItems: "center" }}>
        <Label sx={{ mt: 0 }}>Enable cosigns</Label>
        <Tooltip info={COSIGNS} />
      </Flex>
      <Text as="div" sx={{ color: "text1", fontSize: 1, pr: 7 }}>
        Provide fans with an affordable way to support your music on L2
      </Text>
    </Box>

    <Label
      sx={{
        mt: 0,
        flexShrink: "0",
        userSelect: "none",
        "> label": { mt: 0 },
      }}
    >
      <Switch
        name="optIntoCosigns"
        checked={value}
        onChange={onChange}
        data-testid="switch-btn"
      />
    </Label>
  </Flex>
);

export const StyledProjectNotesInput = ({ value, onChange }) => (
  <Field
    label="Project Notes"
    name="projectNotes"
    as={Textarea}
    rows={4}
    value={value}
    onChange={onChange}
    autoComplete="off"
    sx={{ minHeight: "128px", resize: "vertical", whiteSpace: "pre-wrap" }}
  />
);

export const StyledTrackNumberInput = ({ value, onChange }) => (
  <Flex sx={{ alignItems: "center" }}>
    <Box sx={{ width: "100%", textAlign: "left" }}>
      <Label mt={0}>{requiredLabel("Track Number")}</Label>
      <Text as="div" color="text3" sx={{ fontSize: 1 }}>
        What track off the album is it?
      </Text>
    </Box>
    <Input
      name="trackNumber"
      type="text"
      value={value}
      onChange={onChange}
      required
      placeholder="1"
      autoComplete="off"
      sx={{ width: "22%" }}
    />
  </Flex>
);
