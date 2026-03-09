import { Flex } from "theme-ui";

interface SplitListItemWrapperProps {
  handleClickOnListItem?: (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
  ) => void;
  hover?: true;
  pointer?: true;
  gap?: number;
  children: React.ReactNode;
}
const SplitListItemWrapper = ({
  handleClickOnListItem,
  hover,
  pointer,
  gap,
  children,
}: SplitListItemWrapperProps) => {
  return (
    <Flex
      sx={{
        height: "100px",
        gap: gap ? gap : 0,
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid",
        borderBottomColor: "#333333",
        position: "relative",
        px: 6,
        cursor: pointer ? "pointer" : "default",
        "&:hover": hover ? { color: "text", bg: "surface1" } : {},
      }}
      onClick={handleClickOnListItem}
    >
      {children}
    </Flex>
  );
};

export default SplitListItemWrapper;
