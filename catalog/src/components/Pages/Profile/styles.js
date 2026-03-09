import { Box, Button } from "theme-ui";
import { ZI_EDIT_PROFILE_BUTTON } from "constants/zIndex";

export const StyledProfile = ({ children }) => (
  <Box variant="layouts.sm" sx={{ pb: 6, pt: 5 }}>
    {children}
  </Box>
);

export const StyledEditProfileButton = ({ onClick }) => (
  <Button
    variant="purpleSecondarySmall"
    onClick={onClick}
    sx={{
      position: "fixed",
      top: 60,
      right: 4,
      zIndex: ZI_EDIT_PROFILE_BUTTON,
    }}
  >
    Edit
  </Button>
);

export const StyledSubNav = ({ children }) => (
  <Box
    sx={{
      position: "sticky",
      top: "55px",
      pt: 3,
      mb: 6,
      bg: "background",
      maxWidth: 1250,
      mx: "auto",
    }}
  >
    {children}
  </Box>
);
