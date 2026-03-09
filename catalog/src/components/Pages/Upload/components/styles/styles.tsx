import { Button, Flex, Grid, Heading, Image } from "theme-ui";

export const StyledBackContinueButtons = ({
  goBack,
  goForward,
  backDisabled = false,
  continueDisabled = false,
  continueText = "Continue",
}) => (
  <Flex sx={{ mt: 6, justifyContent: "center" }}>
    <Button onClick={goBack} disabled={backDisabled} variant="secondary" mr={4}>
      Back
    </Button>
    <Button disabled={continueDisabled} onClick={goForward}>
      {continueText}
    </Button>
  </Flex>
);

export const StyledFileInputText = ({ children }) => (
  <Flex
    sx={{
      position: "absolute",
      flexDirection: "column",
      alignItems: "center",
      color: "text2",
      cursor: "pointer",
    }}
  >
    {children}
  </Flex>
);

export const StyledFileUploadSection = ({ children }) => (
  <Grid
    sx={{
      position: "relative",
      placeItems: "center",
      bg: "surface1",
      height: "325px",
      width: "700px",
      borderRadius: "sm",
      my: 3,
    }}
  >
    {children}
  </Grid>
);

export const StyledUploadSuccessful = ({ fileName }) => (
  <Flex
    sx={{
      position: "absolute",
      flexDirection: "column",
      alignItems: "center",
      cursor: "pointer",
    }}
  >
    <Image
      pb={2}
      width={64}
      height={64}
      src={"/assets/icons/misc/success.svg"}
    />
    <Heading as="div" sx={{ px: 6, color: "green" }}>
      {fileName} imported successfully
    </Heading>
  </Flex>
);
