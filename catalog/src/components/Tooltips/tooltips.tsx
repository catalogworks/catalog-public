// Components
import { Image, Heading, Text, Link, Flex } from "theme-ui";
import { Tooltip as ReactTooltip } from "react-tooltip";

import styled from "styled-components";
import "react-tooltip/dist/react-tooltip.css";

// Types
import { TooltipType } from "@/types/tooltips";
import { Styles } from "@/types/misc";
import { ReactNode } from "react";
import GreyDot from "@/components/styled/info/GreyDot";

interface ToolTipProps extends TooltipType {
  styles?: Styles;
  icon?: string;
}

const StyledReactTooltip = styled(ReactTooltip)`
  border-radius: 8px !important;
  max-width: 350px;
  border: 2px solid #363636 !important;
  width: auto;
  opacity: 1 !important;
  padding-bottom: 8px !important;
  background-color: #161616 !important;
  z-index: 99999;
  box-shadow: 0 4.5px 3.6px rgba(0, 0, 0, 0.08),
    0 0.5px 10px rgba(0, 0, 0, 0.18);
  &:after {
    border: 10px solid transparent;
    border-top-color: #363636;
    content: '';
    left: 50%;
    margin-left: -10px;
    position: absolute;
    bottom: -20px;
  }
`;

const StyledTrackDetailTooltip = ({ children, id }) => (
  <ReactTooltip
    id={id}
    style={{
      padding: "12px",
      borderRadius: "8px",
      border: "2px solid",
      borderColor: "#262626",
      width: "auto",
      opacity: "100%",
      backgroundColor: "#161616",
      zIndex: "99999",
      boxShadow:
        "0 4.5px 3.6px rgba(0, 0, 0, 0.08), 0 0.5px 10px rgba(0, 0, 0, 0.18)",
    }}
  >
    {children}
  </ReactTooltip>
);

export const Tooltip = ({ info }: { info: ToolTipProps }) => {
  return (
    <span
      sx={{
        ...info.styles,
        lineHeight: "125%",
      }}
    >
      <Image
        src={info.icon ?? "/assets/icons/misc/tooltip.svg"}
        data-tip
        data-tooltip-id={info.id}
        width={24}
        height={24}
        alt="Tooltip"
        id={info.learnMore?.anchorSelect}
        sx={{ verticalAlign: "middle" }}
      />
      <StyledReactTooltip
        anchorSelect={info.learnMore && `#${info.learnMore.anchorSelect}`}
        clickable={info.clickable ?? false}
        id={info.id}
      >
        {info.title && (
          <Heading variant="headingSecondary">{info.title}</Heading>
        )}
        <Text as="div" color="text2" mb={1} sx={{ fontSize: 2 }}>
          {info.message}
          {info.learnMore && (
            <Link
              href={info.learnMore.linkURL}
              target="_blank"
              sx={{
                color: "text2",
                fontSize: "16px !important",
                textDecoration: "underline",
                ml: 1,
                whiteSpace: "nowrap",
              }}
            >
              {info.learnMore.text}
            </Link>
          )}
        </Text>
      </StyledReactTooltip>
    </span>
  );
};

export const PartialTooltip = ({
  info,
  styles,
}: {
  info: ToolTipProps;
  styles: Styles;
}) => {
  return (
    <StyledReactTooltip id={info.id} sx={{ ...styles }}>
      {info.title && <Heading variant="headingSecondary">{info.title}</Heading>}
      <Text
        as="div"
        sx={{ color: "text2", mb: info.title ? 1 : 0, fontSize: 2 }}
      >
        {info.message}
      </Text>
    </StyledReactTooltip>
  );
};

export const BookmarkTooltip = (props: {
  userId: string;
  userName: string;
  userHandle: string;
  children: ReactNode;
}) => {
  const { userId, userName, userHandle, children } = props;
  return (
    <StyledTrackDetailTooltip id={userId}>
      <Flex
        sx={{
          alignItems: "center",
          gap: 2,
          fontSize: 2,
          maxWidth: "250px",
        }}
      >
        {children}
        <Flex
          sx={{
            flexDirection: "column",
          }}
        >
          <Text variant="defaultWithEllipsis">{userName}</Text>
          <Text
            variant="defaultWithEllipsis"
            sx={{
              color: "text3",
              fontSize: 2,
            }}
          >{`@${userHandle}`}</Text>
        </Flex>
      </Flex>
    </StyledTrackDetailTooltip>
  );
};

export const PlaylistTooltip = (props: {
  playlistId: string;
  playlistTitle: string;
  playlistType: string;
  trackCount: number;
  userName: string;
  children: ReactNode;
}) => {
  const {
    playlistId,
    playlistTitle,
    playlistType,
    trackCount,
    userName,
    children,
  } = props;
  return (
    <StyledTrackDetailTooltip id={playlistId}>
      <Flex
        sx={{
          alignItems: "center",
          gap: 2,
          maxWidth: "250px",
        }}
      >
        {children}
        <Flex sx={{ flexDirection: "column" }}>
          <Text
            variant="defaultWithEllipsis"
            sx={{
              color: "text",
              p: 0,
              m: 0,
            }}
          >
            {playlistTitle}
          </Text>
          <Text
            variant="defaultWithEllipsis"
            sx={{ color: "text3", mb: 1, fontSize: 2 }}
          >
            {`${userName}`}
          </Text>
          <Flex
            variant="defaultWithEllipsis"
            sx={{
              flexDirection: "row",
              fontSize: 0,
              placeItems: "center",
              color: "#ABABAB",
              fontVariationSettings: `'wght' 500`,
              letterSpacing: "1.2px",
              gap: 1,
            }}
          >
            {`${playlistType.toUpperCase()}`}
            {GreyDot(0)}
            &nbsp;{`${trackCount} TRACKS `}
          </Flex>
        </Flex>
      </Flex>
    </StyledTrackDetailTooltip>
  );
};
