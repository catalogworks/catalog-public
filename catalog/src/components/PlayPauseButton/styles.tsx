import { Box } from "theme-ui";

// Types
import { Styles } from "@/types/misc";
type StyledPlayPauseButtonProps = {
  isOnTrackInfo: boolean;
  loading: boolean;
  styles: Styles;
  children: React.ReactNode;
};

export const StyledPlayPauseButton = ({
  isOnTrackInfo,
  loading,
  styles,
  children,
}: StyledPlayPauseButtonProps) => (
  <Box
    sx={{
      width: isOnTrackInfo ? 70 : [60, 80],
      height: isOnTrackInfo ? 70 : [60, 80],
      opacity: loading ? 1 : 0.75,
      cursor: "pointer",
      borderRadius: "round",
      "&:hover": {
        opacity: 1,
      },
      "&:active": {
        transform: "scale(.995)",
      },
      backdropFilter: "blur(4px)", // doesn't look right
      ...styles,
    }}
  >
    {children}
  </Box>
);

export const StyledPlayPauseButtonRefresh = ({
  loading,
  styles,
  children,
}: StyledPlayPauseButtonProps) => (
  <Box
    sx={{
      width: [60, 80],
      height: [60, 80],
      opacity: loading ? 0.75 : 1,
      cursor: "pointer",
      borderRadius: "round",
      "&:hover": {
        opacity: 0.75,
      },
      "&:active": {
        transform: "scale(.995)",
      },
      backdropFilter: "blur(4px)", // doesn't look right
      ...styles,
    }}
  >
    {children}
  </Box>
);
