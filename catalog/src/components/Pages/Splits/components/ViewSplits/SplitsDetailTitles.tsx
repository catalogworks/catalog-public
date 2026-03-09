import { Grid, Text } from "theme-ui";

const SplitsDetailTitles = () => {
  return (
    <Grid
      columns={[3, 4]}
      sx={{
        px: 6,
        borderBottom: "1px solid",
        borderBottomColor: "#333333",
        backgroundColor: "surface1",
        py: 2,
      }}
    >
      <Text variant="smallCaps">RECIPIENT</Text>
      <div sx={{ display: ["none", "block"] }} />
      <Text
        variant="smallCaps"
        sx={{
          textAlign: "right",
        }}
      >
        OWNERSHIP
      </Text>
      <Text
        variant="smallCaps"
        sx={{
          textAlign: "right",
        }}
      >
        REVENUE
      </Text>
    </Grid>
  );
};

export default SplitsDetailTitles;
