import { Flex, Text } from "theme-ui";

type ViewMoreButtonProps = {
  getMoreBookmarks: () => void;
};

const ViewMoreBookmarksButton = ({ getMoreBookmarks }: ViewMoreButtonProps) => {
  return (
    <Flex
      onClick={getMoreBookmarks}
      sx={{
        mt: 3,
        alignSelf: "flex-start",
        "&:hover": { cursor: "pointer", opacity: 0.7 },
      }}
    >
      <Text sx={{ fontSize: 3, color: "text3", textDecoration: "underline" }}>
        {"View more"}
      </Text>
    </Flex>
  );
};

export default ViewMoreBookmarksButton;
