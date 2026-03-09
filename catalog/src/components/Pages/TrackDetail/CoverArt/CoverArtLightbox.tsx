// Components
import Overlay from "@/components/Layout/Overlay";
import { Flex } from "theme-ui";

const CoverArtLightbox = ({ children }) => {
  return (
    <Overlay>
      <Flex
        sx={{
          flexDirection: ["column", "column", "row"],
          alignItems: ["flex-start", "flex-start", "center"],
          justifyContent: "center",
        }}
      >
        {children}
      </Flex>
    </Overlay>
  );
};

export default CoverArtLightbox;
