// Components
import { Box, Flex, Heading, Image, Text } from "theme-ui";
import {
  StyledBlogLink,
  StyledContent,
  StyledTitle,
  StyledFloatyLink,
  StyledEmailContainer,
  StyledEmailInput,
  StyledSubmitButton,
  StyledKeyboardShortcutsLink,
  StyledTermsLink,
  StyledPrivacyPolicyLink,
  StyledCareersLink,
} from "./styles";
import SwitchTransition from "@/components/transitions/SwitchTransition";
import Head from "next/head";

// Context
import { ModalContext, UserContext } from "store";

// Hooks
import { useState, useContext } from "react";
import { useTimeout } from "@/hooks/useTimeout";

// Utils
import { validateEmail } from "@/utils/inputValidation";

// Constants
import { KEYBOARD_SHORTCUTS_MODAL } from "@/constants/modals";
import { CATALOG_ABOUT_PAGE_DESCRIPTION } from "@/constants/catalog";
import {
  CATALOG_OG_IMAGE,
  CATALOG_TWITTER_HANDLE,
  MARKETPLACE_URL,
  CATALOG_TWITTER_URL,
  CATALOG_DISCORD_URL,
} from "@/constants/links";

const About = () => {
  const [focused, setFocused] = useState(false);
  const [email, setEmail] = useState("");
  const [validEmail, setValidEmail] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { openModal } = useContext(ModalContext);
  const [userState] = useContext(UserContext);
  const { isMobile } = userState;

  useTimeout(submitted, 5000, () => setSubmitted(false));

  const handleEmailChange = ({ target: { value } }) => {
    setEmail(value);
    setValidEmail(!!value && validateEmail(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!validEmail) {
      return;
    }
    setSubmitted(true);
    const body = { email: { email } };
    fetch(process.env.SHEETY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
      .then((response) => response.json())
      .catch((error) => console.error(error));
  };

  return (
    <>
      <Head>
        <title>About</title>
        <meta property="og:title" content="About" key="title" />
        <meta
          property="og:url"
          content={MARKETPLACE_URL + "about"}
          key="url"
        />
        <meta property="og:image" content={CATALOG_OG_IMAGE} key="image" />
        <meta
          name="og:description"
          content={CATALOG_ABOUT_PAGE_DESCRIPTION}
          key="description"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="About" />
        <meta
          name="twitter:description"
          content={CATALOG_ABOUT_PAGE_DESCRIPTION}
        />
        <meta name="twitter:site" content={CATALOG_TWITTER_HANDLE} />
        <meta name="twitter:url" content={MARKETPLACE_URL + "about"} />
        <meta name="twitter:image" content={CATALOG_OG_IMAGE} />
      </Head>
      <Box
        variant="grids.fullscreen"
        sx={{ bg: "backgroundDark", pb: ["15%", 0] }}
      >
        {!isMobile && (
          <Flex
            sx={{
              top: "70px",
              right: 4,
              position: "absolute",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "10px",
            }}
          >
            <StyledKeyboardShortcutsLink
              openKeyboardShortcutsModal={() =>
                openModal(KEYBOARD_SHORTCUTS_MODAL)
              }
            />
            <StyledPrivacyPolicyLink />
            <StyledTermsLink />
            <StyledCareersLink />
            <StyledBlogLink />
          </Flex>
        )}
        <StyledContent>
          <Image
            alt="Catalog logo"
            width={80}
            height={80}
            draggable="false"
            src="/assets/icons/logo.svg"
            sx={{ userSelect: "none" }}
          />
          <StyledTitle text="A new medium for music" />
          <Text
            as="div"
            sx={{
              fontSize: [3, 4, 4],
              fontVariationSettings: `'wght' 200`,
              px: [5, 0],
            }}
          >
            One of one digital records. Owned by you. Free from platforms.{" "}
            {!isMobile && <br />}A blank canvas for a new world of music
            ownership. {!isMobile && <br />}
            Artists have earned over{" "}
            <span
              sx={{
                fontVariationSettings: `'wght' 500`,
                background: "-webkit-linear-gradient(right, #FFA800, #3CFFB9)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {`$3 million `}
            </span>
            on Catalog.
          </Text>
          <Flex sx={{ my: 5, alignItems: "center" }}>
            <StyledEmailContainer
              error={submitAttempted && !validEmail && !(!focused && !email)}
              focused={focused}
              onSubmit={handleSubmit}
            >
              <StyledEmailInput
                value={email}
                onChange={handleEmailChange}
                setFocused={setFocused}
              />
              <StyledSubmitButton onClick={handleSubmit} />
            </StyledEmailContainer>
            <SwitchTransition tKey={submitted} translateY={10}>
              {submitted && (
                <Heading ml={5} color="green">
                  Thanks!
                </Heading>
              )}
            </SwitchTransition>
          </Flex>
          <Flex
            sx={{
              flexDirection: ["row"],
              alignItems: "center",
            }}
          >
            <StyledFloatyLink
              href={CATALOG_DISCORD_URL}
              icon="discord"
              text="Discord"
              isMobile={isMobile}
            />
            <StyledFloatyLink
              href={CATALOG_TWITTER_URL}
              icon="twitter"
              text="Twitter"
              isMobile={isMobile}
            />
          </Flex>
        </StyledContent>
      </Box>
    </>
  );
};

export default About;
