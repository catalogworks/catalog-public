import { Grid } from "theme-ui";

const StyledInfoCard = ({ text, styles = null }) => (
  <Grid
    sx={{
      placeItems: "center",
      width: "100%",
      fontVariationSettings: `'wght' 420`,
      textAlign: "center",
      bg: "surface2",
      color: "text",
      height: 56,
      px: 4,
      borderRadius: "md",
      userSelect: "none",
      ...styles,
    }}
  >
    {text}
  </Grid>
);

export default StyledInfoCard;
