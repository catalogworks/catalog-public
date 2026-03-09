import { Flex, Image, Text } from "theme-ui";

type ViewMoreButtonProps = {
  viewingMore: boolean;
  toggle: () => void;
};

const ViewMoreButton = ({ viewingMore, toggle }: ViewMoreButtonProps) => {
  const text = `View ${viewingMore ? "less" : "more"}`;
  return (
    <Flex
      onClick={toggle}
      sx={{
        mt: 3,
        alignSelf: "flex-start",
        "&:hover": { cursor: "pointer", opacity: 0.7 },
      }}
    >
      <Text sx={{ fontSize: 2, color: "text3", textDecoration: "underline" }}>
        {text}
      </Text>
      <Image
        src={`/assets/icons/misc/chevron-${
          viewingMore ? "up" : "down"
        }-grey.svg`}
        alt={text}
      />
    </Flex>
  );
};

export default ViewMoreButton;
