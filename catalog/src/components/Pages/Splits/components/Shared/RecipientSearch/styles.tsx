import { Flex } from "theme-ui";

export const StyledResultItem = ({ onClick, children }) => (
  <Flex
    onClick={onClick}
    variant={"boxes.dropdownItem"}
    sx={{
      borderBottom: "2px solid",
      borderColor: "surface3",
      cursor: "pointer",
      minHeight: "100px",
      "&:lastChild": {
        borderBottom: "none",
        borderBottomLeftRadius: "md",
        borderBottomRightRadius: "md",
      },
    }}
  >
    {children}
  </Flex>
);
export const StyledResults = ({ children }) => (
  <Flex
    sx={{
      variant: "boxes.dropdown",
      borderRadius: "md",
      "&:firstChild": {
        paddingTop: "0.8em",
      },
      maxHeight: "500px",
      width: "100%",
      overflow: "auto",
      position: "absolute",
      zIndex: 100,
      top: "90px",
    }}
  >
    {children}
  </Flex>
);
