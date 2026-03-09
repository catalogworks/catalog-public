import { Box } from "theme-ui";

// Handles css display logic for each section.
// Cant unmount the components otherwise will lose form state for files
const UploadSection = ({ desiredNav, navState, children }) => {
  const hidden = desiredNav !== navState;

  return (
    <Box sx={{ maxWidth: 1800, display: hidden ? "none" : "block" }}>
      {children}
    </Box>
  );
};

export default UploadSection;
