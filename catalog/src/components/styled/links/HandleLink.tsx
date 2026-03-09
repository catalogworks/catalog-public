// Components
import { Link, Text } from "theme-ui";
import NextLink from "next/link";

// Utils
import { handleFormatter, profileRouteFormatter } from "@/utils/users";

type StyledHandleLinkProps = {
  handle: string | void;
  userId: string;
  large?: boolean;
  statusBar?: boolean;
};

const StyledHandleLink = ({
  handle,
  userId,
  large = false,
  statusBar = false,
}: StyledHandleLinkProps) => (
  <NextLink
    scroll={false}
    href={profileRouteFormatter(handle, userId)}
    passHref
    legacyBehavior
  >
    <Text
      sx={{
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }}
    >
      <Link
        sx={{
          fontSize: large ? [4, 5, 5] : statusBar ? [2, 2, 2] : [2, 3, 3],
        }}
      >
        {handleFormatter(handle, userId)}
      </Link>
    </Text>
  </NextLink>
);

export default StyledHandleLink;
