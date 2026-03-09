// Components
import { Flex, Heading, Input, IconButton, Image, Link, Text } from "theme-ui";
import NextLink from "next/link";

// Constants
import {
  CATALOG_BLOG_URL,
  CATALOG_CAREERS_URL,
} from "@/constants/links";

export const StyledContent = ({ children }) => (
  <Flex
    sx={{
      height: "100%",
      flexDirection: "column",
      alignItems: ["center", "center", "flex-start"],
      justifyContent: "center",
      ml: ["none", "none", 8],
      pb: ["none", 6],
      textAlign: ["center", "center", "left"],
      maxWidth: 1000,
    }}
  >
    {children}
  </Flex>
);

export const StyledTitle = ({ text }) => (
  <Heading
    sx={{
      fontVariationSettings: `'wght' 400`,
      color: "text",
      fontSize: [5, 6, "38px"],
      lineHeight: "1.5",
      fontFamily: "logo",
      transition: ".35s",
      "&:hover": {
        color: "text",
        fontVariationSettings: `'wght' 700`,
      },
    }}
  >
    {text}
  </Heading>
);

export const StyledFloatyLink = ({ isMobile, href, icon, text }) => (
  <Link
    href={href}
    target="_blank"
    draggable="false"
    sx={{
      mr: ["12px", "16px", "48px"],
      ml: ["12px", "16px", "auto"],
      mb: 4,
      opacity: 0.7,
      transition: "0.35s",
      "&:hover": {
        transform: "translateY(-2px)",
        opacity: 1,
      },
      "&:active": {
        transform: "scale(0.989)",
        transition: "0.035s",
        opacity: 1,
      },
    }}
  >
    <Flex>
      <Image src={`/assets/icons/social/${icon}.svg`} alt={`${icon} logo`} />
      {!isMobile && (
        <Text as="div" sx={{ ml: 2, pb: "2px", fontSize: 4 }}>
          {text}
        </Text>
      )}
    </Flex>
  </Link>
);

export const StyledEmailContainer = ({
  error,
  focused,
  onSubmit,
  children,
}) => (
  <form onSubmit={onSubmit}>
    <Flex
      sx={{
        borderRadius: "sm",
        width: "300px",
        border: "2px solid",
        height: "50px",
        alignItems: "center",
        mx: ["auto", 0],
        borderColor: error ? "red" : focused ? "purpleMuted" : "border1",
      }}
    >
      {children}
    </Flex>
  </form>
);

export const StyledEmailInput = ({ value, onChange, setFocused }) => (
  <Input
    type="email"
    value={value}
    required
    placeholder="Enter email for updates"
    onChange={onChange}
    onFocus={() => setFocused(true)}
    onBlur={() => setFocused(false)}
    sx={{ border: "none", height: "40px", my: "0" }}
  />
);

export const StyledSubmitButton = ({ onClick }) => (
  <IconButton
    onClick={onClick}
    sx={{
      cursor: "pointer",
      background: "none",
      border: "none",
      transform: "rotate(180deg)",
      mr: 3,
      borderRadius: "0px 3px 3px 0px",
      userSelect: "none",
      opacity: 0.6,
      "&:hover": {
        opacity: 1,
      },
    }}
  >
    <Image
      draggable="false"
      src="/assets/icons/misc/backArrow.svg"
      alt="submit email button"
    />
  </IconButton>
);

export const StyledKeyboardShortcutsLink = ({ openKeyboardShortcutsModal }) => (
  <Text
    as="div"
    onClick={openKeyboardShortcutsModal}
    sx={{
      color: "text3",
      fontSize: 2,
      cursor: "pointer",
      userSelect: "none",
      "&:hover": { opacity: 0.8 },
    }}
  >
    Music Controls
  </Text>
);

export const StyledPrivacyPolicyLink = () => (
  <NextLink href="/privacy" passHref legacyBehavior>
    <Link
      target="_blank"
      sx={{
        color: "text3",
        fontSize: [2, 2],
      }}
    >
      Privacy Policy
    </Link>
  </NextLink>
);

export const StyledTermsLink = () => (
  <NextLink href="/terms" passHref legacyBehavior>
    <Link
      target="_blank"
      sx={{
        color: "text3",
        fontSize: [2, 2],
      }}
    >
      Terms of Service
    </Link>
  </NextLink>
);
export const StyledCareersLink = () => (
  <NextLink href={CATALOG_CAREERS_URL} passHref legacyBehavior>
    <Link
      target="_blank"
      sx={{
        color: "text3",
        fontSize: [2, 2],
      }}
    >
      Careers
    </Link>
  </NextLink>
);
export const StyledBlogLink = () => (
  <Link
    href={CATALOG_BLOG_URL}
    target="_blank"
    sx={{
      color: "text3",
      fontSize: [2, 2],
    }}
  >
    Blog
  </Link>
);