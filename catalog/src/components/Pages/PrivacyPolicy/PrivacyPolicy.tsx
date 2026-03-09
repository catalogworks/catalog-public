// Components
import { Grid, Heading, Image, Link, Paragraph } from "theme-ui";
import Head from "next/head";

// Hooks
import { useRouter } from "next/router";
import { useEffect } from "react";

// Constants
import {
  MARKETPLACE_URL,
  CATALOG_OG_IMAGE,
  CATALOG_TWITTER_HANDLE,
} from "constants/links";

const title = "Catalog — Privacy Policy";
const description = "Privacy Policy for Catalog Records Inc.";
const image = CATALOG_OG_IMAGE;
const url = `${MARKETPLACE_URL}privacy`;

const html = {
  "@context": "https://schema.org/",
  "@type": "WebSite",
  name: title,
  description,
  image,
  url,
};

export const Bold = ({ text }) => (
  <strong
    sx={{
      fontVariantNumeric: "tabular-nums",
      fontVariationSettings: `'wght' 600`,
    }}
  >
    {text}
  </strong>
);

const PP_PDF_IPFS_HASH = "QmUDjzdheeBWAhA1VnzgwWyhGLXDeHMBSVCrBkKbjrMnUH";
const PP_PDF_URL = `https://catalog.myfilebase.com/ipfs/${PP_PDF_IPFS_HASH}`;

const PrivacyPolicy = () => {
  const router = useRouter();
  useEffect(() => {
    router.push(PP_PDF_URL);
  }, [router]);

  return (
    <Head>
      <title>Privacy Policy</title>
      <meta name="description" content={description} key="desc" />
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: needed for JSON-LD
        dangerouslySetInnerHTML={{ __html: JSON.stringify(html) }}
        key="privacy-jsonld"
      />
      <meta property="og:site_name" content="Catalog" key="site_name" />
      <meta property="og:title" content={title} key="title" />
      <meta property="og:description" content={description} key="description" />
      <meta property="og:image" content={image} key="image" />
      <meta property="og:url" content={url} key="url" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:site" content={CATALOG_TWITTER_HANDLE} />
    </Head>
  );
};

const PrivacyPolicyOld = () => (
  <>
    <Head>
      <title>Privacy Policy</title>
      <meta name="description" content={description} key="desc" />
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: needed for JSON-LD
        dangerouslySetInnerHTML={{ __html: JSON.stringify(html) }}
        key="privacy-jsonld"
      />
      <meta property="og:site_name" content="Catalog" key="site_name" />
      <meta property="og:title" content={title} key="title" />
      <meta property="og:description" content={description} key="description" />
      <meta property="og:image" content={image} key="image" />
      <meta property="og:url" content={url} key="url" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:site" content={CATALOG_TWITTER_HANDLE} />
    </Head>
    <Grid>
      <Grid
        sx={{
          mt: 8,
          alignItems: "center",
          height: 240,
        }}
      >
        <Heading
          sx={{
            textAlign: "center",
            letterSpacing: ".1em",
            fontSize: [6, 9],
            fontFamily: "logo",
            lineHeight: "50%",
            gridRow: 1,
            gridColumn: 1,
          }}
        >
          Privacy Policy
        </Heading>
        <Image
          sx={{
            zIndex: -1,
            placeSelf: "center",
            gridRow: 1,
            gridColumn: 1,
          }}
          width={280}
          height={280}
          alt="Privacy Policy header image"
          src={"../assets/other/privacy-record-outline.png"}
        />
      </Grid>
      <Grid
        sx={{
          variant: "layouts.xs",
          py: 6,
          width: "100%",
          placeItems: "center",
        }}
      >
        <Paragraph
          sx={{ my: 6, fontSize: 1, letterSpacing: ".08em", color: "text2" }}
        >
          LAST UPDATED FEBRUARY 17, 2023
        </Paragraph>
        <Paragraph variant="termsText">
          <Heading variant="termsHeading">Welcome</Heading>
          This Privacy Policy describes how Catalog Records, Inc. handles
          personal information that we collect through our website located
          at&nbsp;
          <Link
            sx={{ fontSize: [2, 2] }}
            href="https://catalog.works/"
            target="_blank"
          >
            https://catalog.works/
          </Link>{" "}
          (the “<Bold text="Site" />
          ”) and any other sites or services that link to this Privacy Policy
          (collectively, the "
          <Bold text="Services" />
          ").
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            Personal information we collect
          </Heading>
          <Bold text="Information you provide us." /> Personal information that
          you may provide to us through the Services includes:
          <ul>
            <li>
              <Bold text="Contact information" />, you may provide us with
              certain contact information, such as your username, email address,
              social media handles, and links to your external websites.
            </li>
            <li>
              <Bold text="Web3 transaction information" />, such as your public
              wallet address, smart contract interactions, transaction amount,
              or information relating to transactions to be processed by the
              Services.
            </li>
            <li>
              <Bold text="Marketing, feedback or correspondence information" />,
              such as your email, preferences for receiving communications and
              other information that you provide when you contact us with
              questions, feedback, or otherwise correspond with us online.
            </li>
            <li>
              <Bold text="Usage information" />, such as information about how
              you use and interact with the Services.
            </li>
            <li>
              <Bold text="Other information" /> that we may collect which is not
              specifically listed here, but which we will use in accordance with
              this Privacy Policy or as otherwise disclosed at the time of
              collection.
            </li>
          </ul>
          <br />
          <Bold text="Information we obtain from third parties:" />
          <ul>
            <li>
              <Bold text="Publicly available blockchain information." /> We may
              obtain information from public blockchains, such as transaction
              information and other related information.
            </li>
            <li>
              <Bold text="Social media information." /> We may maintain pages on
              social media platforms, such as Instagram, LinkedIn, Twitter, and
              other third-party platforms. When you visit or interact with our
              pages on those platforms, the platform provider's privacy policy
              will apply to your interactions and their collection, use and
              processing of your personal information. You or the platforms may
              provide us with information such as your biographical,
              educational, and professional experience, and we will treat such
              information in accordance with this Privacy Policy.
            </li>
          </ul>
          <br />
          <Bold text="Automatic data collection." /> When you visit our Site, we
          and our service providers may automatically log information about you,
          your computer or mobile device, and your interactions over time with
          our Services, our communications and other online services, such as:
          <ul>
            <li>
              <Bold text="Device data" />, such as your computer's or mobile
              device's operating system type and version, manufacturer and
              model, browser type, screen resolution, RAM and disk size, CPU
              usage, device type (e.g., phone, tablet), IP address, language
              settings, mobile device carrier, radio/network information (e.g.,
              WiFi, LTE, 4G), and general location information such as city,
              state or geographic area.
            </li>
            <li>
              <Bold text="Online activity data" />, such as pages or screens you
              viewed, how long you spent on a page or screen, browsing history,
              navigation paths between pages or screens, information about your
              activity on a page or screen, access times, duration of access,
              and whether you have opened our marketing emails or clicked links
              within them.
            </li>
          </ul>
          <br />
          <Bold text="We may use the following tools for automatic data collection:" />
          <ul>
            <li>
              <Bold text="Cookies" />, which are text files that websites store
              on a visitor's device to uniquely identify the visitor's browser
              or to store information or settings in the browser for the purpose
              of helping you navigate between pages efficiently, remembering
              your preferences, enabling functionality, and helping us
              understand user activity and patterns.
            </li>
            <li>
              <Bold text="Local storage technologies" />, like HTML5, that
              provide cookie-equivalent functionality but can store larger
              amounts of data, including on your device outside of your browser
              in connection with specific applications.
            </li>
            <li>
              <Bold text="Web beacons" />, also known as pixel tags or clear
              GIFs, which are used to demonstrate that a webpage or email was
              accessed or opened, or that certain content was viewed or clicked.
            </li>
          </ul>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            How we use your personal information
          </Heading>
          <Bold text="To operate our Services:" />
          <ul>
            <li>
              Provide, operate, maintain, secure and improve our Services.
            </li>
            <li>
              Communicate with you about our Services, including by sending you
              announcements, updates, and support and administrative messages.
            </li>
            <li>Respond to your requests, questions and feedback.</li>
          </ul>
          <Bold text="For research and development." /> We may use your personal
          information for research and development purposes, including to
          analyze and improve our Services and our business. As part of these
          activities, we may create aggregated, de-identified, or other
          anonymous data from personal information we collect. We make personal
          information into anonymous data by removing information that makes the
          data personally identifiable to you. We may use this anonymous data
          and share it with third parties for our lawful business purposes,
          including to analyze and improve our Services and promote our
          business.
          <br />
          <br />
          <Bold text="Direct marketing." /> If you have provided us with your
          email, we may from time-to-time send you direct marketing
          communications as permitted by law, including, but not limited to,
          notifying you of new features and other information related to the
          Services. You may opt out of our marketing communications as described
          in the “<Bold text="Opt out of marketing communications" />” section
          below.
          <br />
          <br />
          <Bold text="Compliance and protection." /> We may use personal
          information to:
          <ul>
            <li>
              Comply with applicable laws, lawful requests, and legal process,
              such as to respond to subpoenas or requests from government
              authorities.
            </li>
            <li>
              Protect our, your or others' rights, privacy, safety or property
              (including by making and defending legal claims).
            </li>
            <li>
              Audit our internal processes for compliance with legal and
              contractual requirements and internal policies.
            </li>
            <li>Enforce the terms and conditions that govern our Services.</li>
            <li>
              Prevent, identify, investigate and deter fraudulent, harmful,
              unauthorized, unethical or illegal activity, including
              cyberattacks and identity theft.
            </li>
          </ul>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            How we share your personal information
          </Heading>
          <Bold text="At your direction." /> We may share your personal
          information at your direction. For example, as a purchaser of NFTs
          through our Services, you may be able to opt-in to share your email
          with the NFT creator to receive newsletters, updates, or other
          communications that may be of interest to you.
          <br />
          <br />
          <Bold text="Service providers." /> We may share your personal
          information with third party companies and individuals that provide
          services on our behalf or help us operate our Services (such as
          lawyers, bankers, auditors, insurers, and providers that assist with
          hosting, analytics, email delivery, marketing, and database
          management).
          <br />
          <br />
          <Bold text="Authorities and others." /> We may disclose your personal
          information to law enforcement and government and regulatory
          authorities, as we believe in good faith to be necessary or
          appropriate for the compliance and protection purposes described
          above.
          <br />
          <br />
          <Bold text="Business transfers." /> We may sell, transfer or otherwise
          share some or all of our business or assets, including your personal
          information, in connection with a business transaction (or potential
          business transaction) such as a corporate divestiture, merger,
          consolidation, acquisition, reorganization or sale of assets, or in
          the event of bankruptcy or dissolution. In such a case, we will make
          reasonable efforts to require the recipient to honor this Privacy
          Policy.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">Your choices</Heading>
          <Bold text="Privacy rights." /> You have the right to submit requests
          about your personal information, depending on your location and the
          nature of your interactions with our Services:
          <br />
          <ul>
            <li>
              <Bold text="Information" /> about how we have collected and used
              your personal information. We have made this information available
              to you without having to request it by including it in this
              Privacy Policy.
            </li>
            <li>
              <Bold text="Access" /> to a copy of the personal information that
              we have collected about you. Where applicable, we will provide the
              information in a portable, machine-readable, readily usable
              format.
            </li>
            <li>
              <Bold text="Correction" /> of personal information that is
              inaccurate or out of date.
            </li>
            <li>
              <Bold text="Deletion" /> of personal information that we no longer
              need to provide our services or for other lawful purposes.
            </li>
            <li>
              <Bold text="Additional" /> rights, such as to{" "}
              <Bold text="object to" /> and request that we{" "}
              <Bold text="restrict" /> our use of your personal information, and
              where applicable, to withdraw your consent.
            </li>
          </ul>
          <br />
          To make a request, please email us as provided in the “
          <Bold text="Contact Us" />” section below. We may ask for specific
          information from you to help us confirm your identity. We will require
          authorized agents to confirm their identity and authority, in
          accordance with applicable laws. You are entitled to exercise the
          rights described above free from discrimination.
          <br />
          <br />
          <Bold text="Limits on your privacy rights and choices." /> In some
          instances, your choices may be limited, such as where fulfilling your
          request would impair the rights of others, our ability to provide a
          service you have requested, or our ability to comply with our legal
          obligations and enforce our legal rights. Additionally, as data on a
          blockchain cannot be changed or deleted by design, your ability to
          exercise your personal information requests with respect to on-chain
          personal information may be affected. If you are not satisfied with
          how we address your request, you may submit a complaint by contacting
          us as provided in the “<Bold text="How to Contact Us" />” section
          below.
          <br />
          <br />
          <Bold text="Opt out of marketing communications." /> You may opt out
          of marketing-related emails by following the opt-out or unsubscribe
          instructions at the bottom of the email. You may continue to receive
          service-related and other non-marketing emails.
          <br />
          <br />
          <Bold text="Online tracking opt-out." /> There are a number of ways to
          limit online tracking, which we have summarized below:
          <ul>
            <li>
              <Bold text="Blocking cookies in your browser." /> Most browsers
              let you remove or reject cookies. To do this, follow the
              instructions in your browser settings. Many browsers accept
              cookies by default until you change your settings. For more
              information about cookies, including how to see what cookies have
              been set on your device and how to manage and delete them, visit{" "}
              <Link
                sx={{ fontSize: [2, 2] }}
                href="https://allaboutcookies.org/"
                target="_blank"
              >
                https://allaboutcookies.org
              </Link>
              .
            </li>
            <li>
              <Bold text="Using privacy plug-ins or browsers." />
              You can block our Services from setting cookies by using a browser
              with privacy features, like{" "}
              <Link
                sx={{ fontSize: [2, 2] }}
                href="https://brave.com/"
                target="_blank"
              >
                Brave
              </Link>
              , or installing browser plugins{" "}
              <Link
                sx={{ fontSize: [2, 2] }}
                href="https://privacybadger.org/"
                target="_blank"
              >
                Privacy Badger
              </Link>
              ,{" "}
              <Link
                sx={{ fontSize: [2, 2] }}
                href="https://duckduckgo.com/"
                target="_blank"
              >
                DuckDuckGo
              </Link>
              ,{" "}
              <Link
                sx={{ fontSize: [2, 2] }}
                href="https://www.ghostery.com/"
                target="_blank"
              >
                Ghostery
              </Link>{" "}
              or{" "}
              <Link
                sx={{ fontSize: [2, 2] }}
                href="https://ublock.org/"
                target="_blank"
              >
                uBlock Origin
              </Link>
              , and configuring them to block third party cookies/trackers.
            </li>
          </ul>
          Note that because these opt-out mechanisms are specific to the device
          or browser on which they are exercised, you will need to opt out on
          every browser and device that you use.
          <br />
          <br />
          <Bold text="Do Not Track." /> Some Internet browsers may be configured
          to send “Do Not Track” signals to the online services that you visit.
          We currently do not respond to “Do Not Track” or similar signals. To
          find out more about “Do Not Track,” please visit{" "}
          <Link
            sx={{ fontSize: [2, 2] }}
            href="https://allaboutdnt.com/"
            target="_blank"
          >
            https://allaboutdnt.com/
          </Link>
          .
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">Third party services</Heading>
          Our Services may contain links to other websites, mobile applications,
          and other online services operated by third parties. These links are
          not an endorsement of, or representation that we are affiliated with,
          any third party. In addition, our content may be included on web pages
          or in mobile applications or online services that are not associated
          with us. We do not control third party websites, mobile applications
          or online services, and we are not responsible for their actions.
          Other websites and services follow different rules regarding the
          collection, use and sharing of your personal information. We encourage
          you to read the privacy policies of the other websites and mobile
          applications and online services you use.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">Security</Heading>
          We employ a number of technical, organizational, and physical
          safeguards designed to protect the personal information we collect.
          However, no security measures are failsafe and we cannot guarantee the
          security of your personal information.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">Children</Heading>
          Our Services are not intended for use by individuals under 18 years of
          age. If we learn that we have collected personal information through
          the Services from an individual under 18 without the consent of the
          individual's parent or guardian as required by law, we will delete it.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            Changes to this Privacy Policy
          </Heading>
          We reserve the right to modify this Privacy Policy at any time. If we
          make material changes to this Privacy Policy, we will notify you by
          updating the date of this Privacy Policy and posting it on the
          website.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">How to contact us</Heading>
          Please direct any questions or comments about this Privacy Policy or
          our privacy practices to{" "}
          <Link sx={{ fontSize: [2, 2] }} href="mailto:privacy@catalog.works">
            privacy@catalog.works
          </Link>
          .
        </Paragraph>
      </Grid>
    </Grid>
  </>
);

export default PrivacyPolicy;
