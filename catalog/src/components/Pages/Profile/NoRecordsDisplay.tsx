import { Grid, Text } from "theme-ui";

const NoRecordsDisplay = () => {
  return (
    <Grid
      gap={["6%", "3%"]}
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        mb: 8,
        mt: 8,
      }}
    >
      <Text as="div" color="text3">
        {`There's nothing here yet`}
      </Text>
    </Grid>
  );
};

export default NoRecordsDisplay;
