// Components
import { Box, Flex, Image, Text } from "theme-ui";
import React, { RefObject } from "react";
interface StyledDropdownContainerProps {
  children: React.ReactNode;
  ref: RefObject<HTMLDivElement>;
}

// eslint-disable-next-line react/display-name
export const StyledDropdownContainer = React.forwardRef<
  HTMLDivElement,
  StyledDropdownContainerProps
>(({ children }, ref) => (
  <Box
    sx={{
      position: "relative",
      cursor: "pointer",
    }}
    ref={ref}
  >
    {children}
  </Box>
));

type StyledDropdownHeaderProps = {
  contained: boolean;
  isOpen: boolean;
  disabled: boolean;
  selectedOption: string;
  onClick: () => void;
};

export const StyledDropdownHeader = ({
  contained,
  isOpen,
  disabled,
  selectedOption,
  onClick,
}: StyledDropdownHeaderProps) => (
  <Flex
    onClick={onClick}
    sx={{
      textAlignLast: "right",
      justifyContent: "flex-end",
      height: contained ? 54 : null,
      border: contained ? "1px solid green" : null,
      cursor: disabled ? "not-allowed" : "pointer",
    }}
  >
    <Text
      as="div"
      sx={{
        color: "text3",
        textAlign: "right",
        verticalAlign: "top",
        alignSelf: "flex-end",
        lineHeight: "24px",
        border: "2px solid",
        borderRadius: "sm",
        bg: "surface1",
        p: "5px 10px 5px 14px",
        borderColor: "border1",
        fontSize: 1,
        "&:hover": {
          color: disabled ? null : "text",
          bg: "surface2",
        },
      }}
    >
      {selectedOption}
      <span sx={{ pl: 1, verticalAlign: "top" }}>
        {isOpen ? (
          <Image
            sx={{ verticalAlign: "top" }}
            src="/assets/icons/misc/chevron-up-grey.svg"
            alt="Hide dropdown"
          />
        ) : (
          <Image
            sx={{ verticalAlign: "top" }}
            src="/assets/icons/misc/chevron-down-grey.svg"
            alt="Expand dropdown"
          />
        )}
      </span>
    </Text>
  </Flex>
);

type StyledDropdownListProps = {
  children: React.ReactNode;
};

export const StyledDropdownList = ({ children }: StyledDropdownListProps) => (
  <ul
    sx={{
      position: "absolute",
      width: "100%",
      cursor: "pointer",
      pl: 0,
      mt: 4,
      color: "text3",
      border: "2px solid",
      borderColor: "border1",
      bg: "surface1",
      boxShadow:
        "0 4.5px 3.6px rgba(0, 0, 0, 0.08), 0 12.5px 10px rgba(0, 0, 0, 0.18)",
      borderRadius: "sm",
      fontSize: [1, 1, 1],
      "& > :first-of-type": {
        pt: "0.6em",
        borderRadius: "3px 3px 0px 0px",
      },
      "& > :last-child": {
        pb: "0.6em",
        borderRadius: "0px 0px 3px 3px",
      },
    }}
  >
    {children}
  </ul>
);

export const StyledListItem = ({ onClick, option, children }) => (
  <li
    onClick={onClick}
    key={option}
    sx={{
      listStyle: "none",
      width: "100% !important",
      p: "6px 12px",
      color: "text3",
      "&:hover": {
        color: "text",
        bg: "surface3",
      },
    }}
  >
    {children}
  </li>
);
