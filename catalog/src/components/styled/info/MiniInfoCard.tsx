import { Grid } from "theme-ui";

const StyledMiniInfoCard = ({ styles = null, children }) => (
  <Grid
    sx={{
      fontSize: 1,
      placeItems: "center",
      textAlign: "center",
      userSelect: "false",
      borderRadius: "sm",
      bg: "surface3",
      border: "1px solid",
      borderColor: "border2",
      height: "30px",
      px: 3,
      mb: 3,
      ...styles,
    }}
  >
    {children}
  </Grid>
);

export default StyledMiniInfoCard;
