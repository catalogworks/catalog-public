// Components
import { Box } from "theme-ui";
import StyledInfoItem from "@/components/styled/info/InfoItem";

const TimeLeft = ({ countdown }: { countdown: string }) => (
  <Box sx={{ ml: 4 }}>
    <StyledInfoItem
      property="Time remaining"
      value={countdown || "⏳"}
      color="text2"
    />
  </Box>
);

export default TimeLeft;
