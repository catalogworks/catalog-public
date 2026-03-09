// Components
import { Grid, Heading, Image, Link, Paragraph } from "theme-ui";
import Head from "next/head";

// Hooks
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Constants
import {
  MARKETPLACE_URL,
  CATALOG_OG_IMAGE,
  CATALOG_TWITTER_HANDLE,
} from "@/constants/links";

const title = "Catalog — Terms of Service";
const description =
  "Terms of Service for https://catalog.works and https://catalog.radio";
const image = CATALOG_OG_IMAGE;
const url = `${MARKETPLACE_URL}terms`;

const html = {
  "@context": "https://schema.org/",
  "@type": "WebSite",
  name: title,
  description,
  image,
  url,
};

const TOS_PDF_IPFS_HASH = "QmerUgDMoFm5p62NRgcJ3umv5yMFhvhXicat4nJndzkU1j";
const TOS_PDF_URL = `https://catalog.myfilebase.com/ipfs/${TOS_PDF_IPFS_HASH}`;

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

export const EmailLink = ({ email }) => (
  <Link sx={{ fontSize: [2, 2] }} href={`mailto:${email}`}>
    {email}
  </Link>
);

const Terms = () => {
  const router = useRouter();
  useEffect(() => router.push(TOS_PDF_URL), [router]);

  return (
    <Head>
      <title>Terms of Service</title>
      <meta name="description" content={description} key="desc" />
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: needed for JSON-LD
        dangerouslySetInnerHTML={{ __html: JSON.stringify(html) }}
        key="terms-jsonld"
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

const TermsOld = () => (
  <>
    <Head>
      <title>Terms of Use</title>
      <meta name="description" content={description} key="desc" />
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: needed for JSON-LD
        dangerouslySetInnerHTML={{ __html: JSON.stringify(html) }}
        key="terms-jsonld"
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
          placeItems: "center",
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
          Terms of Use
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
          alt="Terms of Use header image"
          src={"../assets/other/terms-record-outline.png"}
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
          LAST UPDATED MAY 2, 2023
        </Paragraph>
        <Paragraph variant="termsText">
          <Heading variant="termsHeading">Welcome</Heading>
          Thank you for your interest in Catalog Records Inc. (“
          <Bold text="Catalog" />
          ,” “<Bold text="we" />
          ,” or “<Bold text="us" />
          ”) and our website at{" "}
          <Link
            href="https://catalog.works"
            target="_blank"
            sx={{ fontSize: [2, 2] }}
          >
            www.catalog.works
          </Link>
          , along with our related websites and other services provided by us
          (collectively, the “
          <Bold text="Service" />
          "). These Terms of Service are a legally binding contract between you
          and Catalog regarding your use of the Service.
        </Paragraph>

        <Paragraph
          sx={{ mt: 7, fontSize: 1, letterSpacing: ".08em", color: "text2" }}
        >
          PLEASE READ THE FOLLOWING TERMS CAREFULLY
        </Paragraph>

        <Paragraph variant="termsText">
          <Bold
            text="BY CLICKING “I ACCEPT” OR BY OTHERWISE INDICATING YOUR ACCEPTANCE, OR
          BY ACCESSING OR USING THE SERVICE"
          />
          , YOU AGREE THAT YOU HAVE READ AND UNDERSTOOD, AND, AS A CONDITION TO
          YOUR USE OF THE SERVICE, YOU AGREE TO BE BOUND BY, THE FOLLOWING TERMS
          AND CONDITIONS, INCLUDING CATALOG'S PRIVACY POLICY [
          <Link
            href="https://catalog.works/privacy"
            target="_blank"
            sx={{ fontSize: [2, 2] }}
          >
            https://catalog.works/privacy
          </Link>
          ] (TOGETHER, THESE “<Bold text="TERMS" />
          ”). IF YOU ARE NOT ELIGIBLE, OR DO NOT AGREE TO THE TERMS, THEN YOU DO
          NOT HAVE OUR PERMISSION TO USE THE SERVICE. YOUR USE OF THE SERVICE,
          AND CATALOG'S PROVISION OF THE SERVICE TO YOU, CONSTITUTES AN
          AGREEMENT BY CATALOG AND BY YOU TO BE BOUND BY THESE TERMS
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">ARBITRATION NOTICE</Heading>
          Except for certain kinds of disputes described in Section 19 (
          <i>Dispute Resolution and Arbitration</i>), you agree that disputes
          arising under these Terms will be resolved by binding, individual
          arbitration, and BY ACCEPTING THESE TERMS, YOU AND CATALOG ARE EACH
          WAIVING THE RIGHT TO A TRIAL BY JURY OR TO PARTICIPATE IN ANY CLASS
          ACTION OR REPRESENTATIVE PROCEEDING.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">1. Catalog Service Overview</Heading>
          Catalog is a digital record shop and music community for fans (“
          <Bold text="Fans" />
          ”) to listen to, discover, and directly support the artists and music
          they love, and for artists, Artist Entities (as defined below) or
          Represented Artists (as defined below) (each, an “
          <Bold text="Artist" />
          ”) to mint and sell their music, which is linked via decentralized
          file storage networks, on and through the Service on Ethereum as a
          one-of-one non-fungible token (“
          <Bold text="NFT" />
          ”) or in such other manner as an Artist may determine.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">2. Eligibility</Heading>
          You must be at least 18 years of age to use the Services. If you are
          under 18 but at least 13 years old, you may only use the Services
          through a parent or guardian's account and with their approval and
          oversight. By agreeing to these Terms, you represent and warrant to us
          that: (a) you are at least 18 years old; (b) you have not previously
          been suspended or removed from the Services; (c) your registration and
          your use of the Services is in compliance with any and all applicable
          laws and regulations; and (d) if you are the parent or guardian of a
          user under the age of 18 (a “<Bold text="Minor" />
          ”), that you are accepting these Terms on behalf of such Minor,
          authorizing such Minor to use the Services pursuant to the account
          you've established on the Services, and remain liable for all
          activities of the Minor arising out of the Minor's use of the
          Services. If you are using or opening an account on behalf of a band
          or other musical group (including, but not limited to, a management
          representative or company to which an artist is signed), whether such
          entity is a company or other form of legal organization (each an “
          <Bold text="Artist Entity" />
          ”), then you represent and warrant that you: (x) are an authorized
          representative of that Artist Entity and any recording artists that
          are members of such Artist Entity (a “
          <Bold text="Represented Artist" />
          ”) with the authority to bind such Artist Entity and all Represented
          Artists to these Terms; and (y) agree to be bound by these Terms on
          behalf of such Artist Entity and each Represented Artist
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">3. Account and Registration</Heading>
          To access certain features of the Service, you must register for an
          account. When you register for an account, you will be required to
          connect your cryptocurrency wallet and provide us with some
          information about yourself, such as your Ethereum wallet address and
          account handle or other contact information. You agree that the
          information you provide to us is accurate, authorized, complete, and
          not misleading, and that you will keep it accurate and up to date at
          all times. When you register for an account, you will be asked to
          verify ownership of your Ethereum wallet by following instructions
          from Catalog. You are solely responsible for maintaining the
          confidentiality of your account and password, and you accept
          responsibility for all activities that occur under your account. If
          you believe that your account is no longer secure, then you should
          immediately notify us at <EmailLink email="support@catalog.works" />.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">4. General Payment Terms</Heading>
          The Service allows Fans to purchase content, such as music, art, and
          NFTs, and certain services and utilities (“
          <Bold text="Artist Content" />
          ”) from Artists. By buying or selling Artist Content through the
          Service, you agree to these payment terms.
          <ol>
            <li>
              <Bold text="Pricing" />. Artists determine pricing for their
              Artist Content and you understand that Catalog has no control over
              such pricing. Artists are solely responsible for keeping pricing
              information published on the Service up to date. You understand
              that Catalog does not process payments for the Artist Content and,
              therefore, all payments are non-refundable unless otherwise agreed
              to by the Artist. All pricing will be expressed in ETH or other
              ERC20 tokens. Transaction fees associated with a purchase are
              subject to market pricing and are not paid to Catalog.
            </li>
            <br />
            <li>
              <Bold text="Issues with Purchases" />. You understand and agree
              that Catalog is a platform that Artists use to facilitate sales of
              their Artist Content, and the Artist Content is derived solely
              from files provided by the relevant Artist. Each Artist, when
              acting as a seller of Artist Content, is solely responsible for
              such Artist Content. The Service links to the applicable platform
              through which the transactions will be processed, but Catalog is
              in no way involved in the processing of these transactions and
              disclaims any liability associated with the purchase or sale of
              any Artist Content. Catalog is not responsible for failed
              transactions resulting in lost transaction (i.e., gas fees) and
              will not refund any transaction fees. Catalog will use reasonable
              efforts to assist users in resolving any issues in a timely
              manner. However, Catalog has no responsibility for resolving any
              issues that may arise from your purchase or use of the Artist
              Content.
            </li>
            <br />
            <li>
              <Bold text="Restrictions; Access Not Guaranteed" />. You
              understand that the purchase of NFTs does not give you any
              intellectual property rights in any music embodied in such NFTs.
              The Service only facilitates the purchase of the Artist Content
              for your personal, non-commercial use unless otherwise specified,
              and Catalog in no way guarantees or assumes any liability for any
              Artist Content. Catalog does not guarantee you perpetual access on
              the Service to any Artist Content. Catalog retains the right, but
              does not have the obligation, to immediately halt the offering or
              sale of any goods or services through the Service, prevent or
              restrict access to Artist Content, or take any other action in
              case of technical problems, objectionable material, inaccurate
              listings, third-party claims of infringement, or actions otherwise
              prohibited by the procedures and guidelines contained on the
              Service, or for any other reason in the sole and absolute
              discretion of Catalog, and to correct any inaccurate listing or
              technical problems on the Service. Catalog may immediately halt
              the offering or facilitating the sale of any goods or services
              through the Service upon receipt of notifications of claimed
              infringement, upon acquiring knowledge of actual infringement, or
              becoming aware of facts or circumstances from which infringing
              material is apparent with respect to any goods or services. You
              agree to waive, and do waive, any legal or equitable right or
              remedy you have or may have against Catalog with respect to Artist
              Content.
            </li>
            <br />
            <li>
              <Bold text="License Restrictions" />. If you purchase any Artist
              Content, Artist hereby grants you a non-exclusive license to
              access such Artist Content through the Service and to perform and
              display such Artist Content solely for your personal,
              non-commercial use. The license grant from the Artist to you does
              not include the right to produce the Artist Content in time
              relation to visual images (i.e., you are not granted any
              synchronization rights) and there are no implied licenses from the
              Artist to you or any third party.
            </li>
            <br />
            <li>
              <Bold text="Terms for Artists" />. If you sell your Artist Content
              through the Service, you will set the prices for your Artist
              Content at your sole discretion. Pricing for all NFTs must be
              listed in Ethereum or certain supported ERC20 tokens. Catalog is
              not responsible for any issues that may arise during minting of
              NFTs, or any transaction fees that may be lost as a result of
              erroneous transactions or failures in the minting process. You are
              prohibited from incorporating any royalty fee structure, revenue
              share or other payment stream to purchasers of your NFTs in the
              NFTs that are created or sold on or through the Service. You also
              agree not to create or sell NFTs in any way that would violate
              applicable laws, including US securities laws.
            </li>
            <br />
            <li>
              <Bold text="Taxes" />. All users are responsible for determining
              and meeting their tax liabilities, if any, arising from the
              purchase or sale of NFTs or other Artist Content. You should
              consult your own tax advisors about the implications of purchasing
              or selling NFTs or Artist Content. Catalog shall have no
              responsibility or liability for any fees and taxes associated with
              processing any transactions unless required by law or by an
              agreement with any third party facilitating such transactions.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">5. Licenses</Heading>
          <ol>
            <li>
              <Bold text="Limited License" />. Subject to your complete and
              ongoing compliance with these Terms, Catalog grants you, solely
              for your personal, non-commercial use (except with respect to
              Artists), a limited, non-exclusive, non-transferable,
              non-sublicensable, revocable license to access and use the
              Service.
            </li>
            <br />
            <li>
              <Bold text="License Restrictions" />. Except and solely to the
              extent such a restriction is impermissible under applicable law,
              you may not: (a) reproduce, distribute, publicly display, publicly
              perform, or create derivative works of the Service; (b) make
              modifications to the Service; or (c) interfere with or circumvent
              any feature of the Service, including any security or access
              control mechanism. If you are prohibited under applicable law from
              using the Service, then you may not use it.
            </li>
            <br />
            <li>
              <Bold text="Feedback" />. We respect and appreciate the thoughts
              and comments from our users If you choose to provide input and
              suggestions regarding existing functionalities, problems with or
              proposed modifications or improvements to the Service (“
              <Bold text="Feedback" />
              ”), then you hereby grant Catalog an unrestricted, perpetual,
              irrevocable, non-exclusive, fully-paid, royalty-free right and
              license to use the Feedback in any manner and for any purpose,
              including to improve the Service and create other products and
              services. We will have no obligation to provide you with
              attribution for any Feedback you provide to us.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            6. Ownership; Proprietary Rights
          </Heading>
          The Service is owned and operated by Catalog. The visual interfaces,
          graphics, design, compilation, information, data, computer code
          (including source code or object code), products, software, services,
          and all other elements of the Service provided by Catalog (“
          <Bold text="Materials" />
          ”) are protected by intellectual property and other laws. All
          Materials included in the Service are the property of Catalog or its
          third-party licensors. Except as expressly authorized by Catalog, you
          may not make use of the Materials. There are no implied licenses in
          these Terms and Catalog reserves all rights to the Materials not
          granted expressly in these Terms.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">7. Third-Party Terms</Heading>
          <ol>
            <li>
              <Bold text="Third-Party Services and Linked Websites" />. Catalog
              may provide tools through the Service that enable you to export
              information, including User Content (as defined below), to
              third-party services. By using one of these tools, you hereby
              authorize Catalog to transfer that information to the applicable
              third-party service. Third-party services are not under Catalog's
              control, and, to the fullest extent permitted by law, Catalog is
              not responsible for any third-party service's use of your exported
              information. The Service may also contain links to third-party
              websites. Linked websites are not under Catalog's control, and
              Catalog is not responsible for their content. Please be sure to
              review the terms of use and privacy policy of any third-party
              services before you share any User Content or information with
              such third-party services. Once sharing occurs, Catalog will have
              no control over the information that has been shared.
            </li>
            <br />
            <li>
              <Bold text="Third-Party Software" />. The Service may include or
              incorporate third-party software components that are generally
              available free of charge under licenses granting recipients broad
              rights to copy, modify, and distribute those components (“
              <Bold text="Third-Party Components" />
              ”). Although the Service is provided to you subject to these
              Terms, nothing in these Terms prevents, restricts, or is intended
              to prevent or restrict you from obtaining Third-Party Components
              under the applicable third-party licenses or to limit your use of
              Third-Party Components under those third-party licenses.
            </li>
            <br />
            <li>
              <Bold text="Smart Contracts" />. Each NFT may be subject to
              contractual terms embodied in a so-called smart contract. By
              minting, purchasing or selling an NFT, you do so subject to the
              provisions of the applicable smart contract. You are solely
              responsible for understanding the provisions of each smart
              contract governing any transaction to which you are a party.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">8. User Content</Heading>
          <ol>
            <li>
              <Bold text="User Content Generally" />. Certain features of the
              Service may permit users to submit, upload, link to, distribute,
              re-distribute, broadcast, transmit, re-transmit, or otherwise
              publish (collectively, “<Bold text="Post" />
              ”) content to the Service, including sound recordings (“
              <Bold text="Sound Recordings" />
              ”), and the musical works embodied within Sound Recordings (the
              Artist's “<Bold text="Music" />
              ”), NFTs, messages, reviews, images, photographs, artwork,
              folders, data, text, and any other works of authorship,
              trademarks, or other works protected by proprietary rights
              (collectively, “
              <Bold text="User Content" />
              ”). User Content includes Artist Content that may be for sale on
              or through the Service. You retain any copyright and other
              proprietary rights that you may hold in the User Content that you
              Post to the Service, subject to the licenses and rights granted in
              these Terms.
            </li>
            <br />
            <li>
              <Bold text="License to User Content" />. By Posting User Content,
              you hereby grant Catalog a worldwide, non-exclusive, royalty-free,
              fully paid, sublicensable, and transferable license to use, edit,
              modify, reproduce, distribute, prepare derivative works of,
              publicly display, publicly perform (including on a
              through-to-the-audience basis and by means of a digital audio
              transmission), communicate to the public, synchronize, and
              otherwise use the User Content to provide the Service and
              Catalog's (and its successors and assigns) business, including,
              without limitation, for promoting and redistributing all or part
              of the Service or the availability of User Content in any media
              formats and through any media channels (including, without
              limitation, third party websites), whether now known or hereafter
              developed. To the extent that we create any marketing collateral
              based upon your User Content, our right to the User Content in
              such marketing collateral will be perpetual and irrevocable,
              provided that no new marketing materials can be created after
              termination of these Terms. You also hereby do and shall grant
              each user of the Service a non-exclusive license to access your
              User Content through the Service, and to perform, and display such
              User Content solely for personal, non-commercial use. For clarity,
              the foregoing license grant to Catalog does not affect your other
              ownership or license rights in your User Content, including the
              right to grant additional licenses to the material in your User
              Content, unless otherwise agreed in writing.
            </li>
            <br />
            <li>
              <Bold text="Specific Rules for Photographs and Images" />. If any
              term, clause, or provision of these Terms of Use is held invalid
              or unenforceable, then that term, clause, or provision shall be
              severable from these Terms of Use and will not affect the validity
              or enforceability of any remaining part of that term, cause, or
              provision, or any other terms, clause, or provision of these Terms
              of Use.
            </li>
            <br />
            <li>
              <Bold
                text="You Must Have Rights to the Content You Post; User Content
            Representations and Warranties"
              />
              . You must not Post User Content if you are not the owner of or
              are not fully authorized to grant rights in all of the elements of
              that User Content. Catalog disclaims any and all liability in
              connection with User Content. You are solely responsible for your
              User Content and the consequences of providing User Content via
              the Service. By providing User Content via the Service, you
              affirm, represent, and warrant to us that:
              <br />
              <br />
              <ol type="a">
                <li>
                  you are the creator and owner of the User Content, or have the
                  necessary licenses, rights, consents, and permissions to
                  authorize Catalog and users of the Service to use and
                  distribute your User Content as necessary to exercise the
                  licenses granted by you in this Section, in the manner
                  contemplated by Catalog, the Service, and these Terms;
                </li>
                <br />
                <li>
                  you agree to pay all royalties and other amounts owed to any
                  and all persons or entities (including, but not limited to,
                  performing rights organizations (“
                  <Bold text="PROs" />
                  ”), music publishers, vocalists, musicians, engineers,
                  producers, and labels), due to your Posting of any User
                  Content to the Service;
                </li>
                <br />
                <li>
                  your User Content, and the Posting or other use of your User
                  Content as contemplated by these Terms, does not and will not:
                  (i) infringe, violate, misappropriate, or otherwise breach any
                  third-party right, including any copyright, trademark, patent,
                  trade secret, moral right, privacy right, right of publicity,
                  or any other intellectual property, contract, or proprietary
                  right; (ii) slander, defame, libel, or invade the right of
                  privacy, publicity or other property rights of any other
                  person; or (iii) cause Catalog to violate any law or
                  regulation or require us to obtain any further licenses from
                  or pay any royalties, fees, compensation or other amounts or
                  provide any attribution to any third parties; and
                </li>
                <br />
                <li>
                  your User Content could not be deemed by a reasonable person
                  to be objectionable, pornographic, harassing, threatening,
                  hateful, or otherwise inappropriate.
                </li>
              </ol>
            </li>
            <br />
            <li>
              <Bold text="Monitoring Content" />. Catalog does not control and
              does not have any obligation to monitor: (a) User Content; (b) any
              content made available by third parties; or (c) the use of the
              Service by its users. You acknowledge and agree that Catalog
              reserves the right to, and may from time to time, monitor any and
              all information transmitted or received through the Service for
              operational and other purposes. If at any time Catalog chooses to
              monitor the content, then Catalog still assumes no responsibility
              or liability for content or any loss or damage incurred as a
              result of the use of content. During monitoring, information may
              be examined, recorded, copied, and used in accordance with our
              Privacy Policy (defined below). Catalog may block, filter, mute,
              remove, or disable access to any User Content uploaded to or
              transmitted through the Service without any liability to the user
              who Posted such User Content to the Service or to any other users
              of the Service.
            </li>
            <br />
            <li>
              <Bold text="Removal of User Content" />. You can request removal
              of your User Content from the Catalog systems and servers by
              emailing <EmailLink email="support@catalog.works" /> or sending a
              request through the support Discord servers and Catalog will use
              reasonable efforts to honor such requests. However,
              notwithstanding the foregoing, you hereby acknowledge and agree
              that once you User Content is minted, Catalog is not obligated to
              ensure the deletion of your User Content from any servers or
              systems or to require that any user of the Service deletes any
              item of your User Content. If Catalog determines that any User
              Content does not conform to these Terms, we may investigate the
              allegation and determine in our sole discretion whether to remove
              the User Content, which we reserve the right to do at any time and
              without notice. Catalog has no control over and cannot delete your
              User Content from the blockchain.
            </li>
            <br />
            <li>
              <Bold text="Music" />. Catalog will not have any ownership rights
              in any elements of an Artist's Music, however, in order to operate
              the service, you hereby grant Catalog the licenses set forth in
              these Terms. If you are an Artist uploading Music to the Service,
              you hereby grant Catalog a worldwide, non-exclusive, royalty-free,
              right and license to: (a) reproduce, distribute through the
              Service, publicly perform (including on a through-to-the-audience
              basis and by means of a digital audio transmission), publicly
              display, create derivative works of, communicate to the public,
              synchronize on the Service and otherwise use (collectively, “
              <Bold text="Use" />
              ”) (1) the Artist's Music and perform the Service on the Artist's
              behalf (e.g., reproduce, transcode, copy and store the Artist's
              Music on computers or servers owned and/or operated by or on
              behalf of Catalog, and publicly perform, transmit, synchronize,
              stream, distribute, and playback the Artist's Music) using any
              technologies or methodologies now known or hereafter developed,
              and (2) Use all associated copyrightable works or metadata,
              including, without limitation, song lyrics and musical notations,
              album cover artwork, photographs, graphics, and descriptive text
              (“
              <Bold text="Artworks" />
              ”) in connection with the Service; (b) allow users of the Service
              to receive public performances and public displays of the Artist's
              Music and Artworks and to reproduce the Artist's Music and
              Artworks on any and all devices owned or controlled by the user
              for non-commercial purposes and receive performances and displays
              of same; and (c) reproduce, use, and publish, and to permit others
              to reproduce, use and publish, the name(s), trademarks,
              likenesses, and personal and biographical materials of the Artist,
              in connection with the provision of the Service.
            </li>
            <br />
            <li>
              <Bold text="Marketing" />. If you are an Artist, you hereby grant
              to Catalog the worldwide, non-exclusive, royalty-free,
              sublicensable, and transferable right to use, distribute,
              reproduce, copy, and display your trademarks, service marks,
              slogans, logos or similar proprietary rights solely in connection
              with the Service or in the marketing, promotion or advertising of
              the Service, including in all forms of marketing, promotion, and
              advertising materials now known or hereafter created. You agree
              that we may use or modify images from the User Content that you
              create for marketing or promotional purposes. You also agree that
              we can use your biography and other public information about you
              to promote the User Content that you create.
            </li>
            <br />
            <li>
              <Bold text="Additional Warranties" />. By uploading any Music or
              Artworks to the Service:
              <br />
              <br />
              <ol type="a">
                <li>
                  you represent and warrant, and can demonstrate to Catalog's
                  full satisfaction upon request, that (a) you own or otherwise
                  control all rights to your Music and Artworks (or that such
                  Music and Artworks are in the public domain or have otherwise
                  been directly licensed to the Artist in writing with a grant
                  of rights sufficient to permit the Artist to enter into these
                  Terms and to grant all of the rights with respect to the
                  Artist's Music or Artworks as set forth in these Terms); (b)
                  you have full authority to act on behalf of any and all owners
                  of any right, title or interest in and to any Music you upload
                  to the Service and to the Artworks; (c) you have permission to
                  use the name and likeness of each identifiable individual
                  person whose name or likeness is contained or used within the
                  Music and/or Artworks, and to use such individual's
                  identifying or personal information (to the extent such
                  information is used or contained in the Music and/or Artworks)
                  as contemplated by these Terms of Use, and (d) you are
                  authorized to grant all of the aforementioned rights to the
                  Music and/or Artworks to Catalog and all users of the Service;
                </li>
                <br />
                <li>
                  you represent and warrant that the Use of your Music and/or
                  Artworks by Catalog and/or by users of the Service as
                  contemplated by these Terms will not infringe or violate the
                  rights of any third party, including, without limitation, any
                  privacy rights, publicity rights, copyrights, contract rights,
                  or any other intellectual property or proprietary rights;
                </li>
                <br />
                <li>
                  you represent and warrant that no fees of any kind shall be
                  due by Catalog to any third party, including, but not limited
                  to, any PRO, record label, music publisher, third-party
                  administrator, union, guild, non-featured vocalist or
                  musician, engineer, producer or other record royalty
                  participant, for the Use of your Music as authorized under
                  these Terms; and
                </li>
                <br />
                <li>
                  you represent and warrant that you are fully aware of,
                  acknowledge, and accept that by uploading your User Content to
                  the Ethereum blockchain through the Service, your User Content
                  can be accessed and indexed by any third-party due to the
                  nature of the blockchain, even in the event your User Content
                  is removed from the Service, and that Catalog will have no
                  right or ability to control the availability of your User
                  Content to any third party with access to the Ethereum
                  blockchain.
                </li>
              </ol>
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            9. Performing Rights Organizations, Music Publishers and Record
            Labels
          </Heading>
          If you are a composer or author of a musical work and have granted
          non-exclusive rights to a PRO, then you must notify your PRO of the
          royalty-free license you grant through these Terms to Catalog. You are
          solely responsible for ensuring your compliance with the relevant
          PRO's reporting obligations. If you have assigned your rights to a
          music publisher or a PRO, then you must obtain the consent of that
          music publisher or PRO to grant the royalty-free license(s) set forth
          in these Terms or have that music publisher or PRO enter into these
          Terms with Catalog. Just because you authored a musical work (e.g.,
          wrote a song) does not mean you have the right to grant Catalog the
          licenses in these Terms. If you are a recording artist under contract
          governing your rights to use the User Content, then you are solely
          responsible for ensuring that your use of the Service is in compliance
          with any contractual obligations you have, including if you create any
          new recordings through the Service that may be claimed by a third
          party. Finally, if you wish to perform a cover song and Post it to the
          Service, you are responsible for securing all rights in and to the
          underlying musical work before Posting your recording or performance
          of that musical work to the Service.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">10. Communications</Heading>
          We may send you emails concerning our products and services, as well
          as those of third parties. You may opt out of promotional emails by
          following the unsubscribe instructions in the promotional email
          itself.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">11. Prohibited Conduct</Heading>
          BY USING THE SERVICE, YOU AGREE NOT TO:
          <ol>
            <li>
              use the Service for any illegal purpose or in violation of any
              local, state, national, or international law;
            </li>
            <br />
            <li>
              harass, threaten, demean, embarrass, bully, or otherwise harm any
              other user of the Service;
            </li>
            <br />
            <li>interfere with any listings on the Service;</li>
            <br />
            <li>
              violate, encourage others to violate, or provide instructions on
              how to violate, any right of a third party, including by
              infringing or misappropriating any third-party intellectual
              property right;
            </li>
            <br />
            <li>
              interfere with security-related features of the Service, including
              by: (a) disabling or circumventing features that prevent or limit
              use, printing or copying of any content; or (b) reverse
              engineering or otherwise attempting to discover the source code of
              any portion of the Service except to the extent that the activity
              is expressly permitted by applicable law;
            </li>
            <br />
            <li>
              interfere with the operation of the Service or any user's
              enjoyment of the Service, including by: (a) uploading or otherwise
              disseminating any virus, adware, spyware, worm, or other malicious
              code; (b) making any unsolicited offer or advertisement to another
              user of the Service; (c) collecting personal information about
              another user or third party without consent; or (d) interfering
              with or disrupting any network, equipment, or server connected to
              or used to provide the Service;
            </li>
            <br />
            <li>
              perform any fraudulent activity including impersonating any person
              or entity, claiming a false affiliation or identity, accessing any
              other Service account without permission;
            </li>
            <br />
            <li>
              sell or otherwise transfer the access granted under these Terms or
              any Materials or any right or ability to view, access, or use any
              Materials; or
            </li>
            <br />
            <li>
              attempt to do or assist any other person to do any of the acts
              described in this Section 11 (<i>Prohibited Conduct</i>).
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            12. Intellectual Property Rights Protection
          </Heading>
          <ol>
            <li>
              <Bold text="Respect of Third-Party Rights" />. Catalog respects
              the intellectual property rights of others, takes the protection
              of intellectual property rights very seriously, and asks users of
              the Service to do the same. Infringing activity will not be
              tolerated on or through the Service.
            </li>
            <br />
            <li>
              <Bold text="DMCA Notification" />. We comply with the provisions
              of the Digital Millennium Copyright Act applicable to Internet
              service providers (17 U.S.C. § 512, as amended). If you have an
              intellectual property rights-related complaint about any material
              on the Service, you may contact our Designated Agent at the
              following address:
              <br />
              <br />
              Catalog Records Inc.
              <br />
              Attn: Copyright Agent
              <br />
              249 Smith St PMB 2040,
              <br />
              Brooklyn, NY 11231
              <br />
              Email: <EmailLink email="copyright@catalog.works" />
            </li>
            <br />
            <li>
              <Bold text="Procedure for Reporting Claimed Infringement" />. If
              you believe that any content made available on or through the
              Service has been used or exploited in a manner that infringes an
              intellectual property right you own or control, then please
              promptly send a written “
              <Bold text="Notification of Claimed Infringement" />” to the
              Designated Agent identified above containing the following
              information:
              <br />
              <br />
              <ol type="a">
                <li>
                  an electronic or physical signature of the person authorized
                  to act on behalf of the owner of the copyright or other right
                  being infringed;
                </li>
                <br />
                <li>
                  a description of the copyrighted work or other intellectual
                  property right that you claim has been infringed;
                </li>
                <br />
                <li>
                  a description of the material that you claim is infringing and
                  where it is located on the Service;
                </li>
                <br />
                <li>your address, telephone number, and email address;</li>
                <br />
                <li>
                  a statement by you that you have a good faith belief that the
                  use of the materials on the Service of which you are
                  complaining is not authorized by the copyright or other
                  intellectual property right owner, its agent, or the law; and
                </li>
                <br />
                <li>
                  a statement by you that the above information in your notice
                  is accurate and that, under penalty of perjury, you are the
                  copyright or other intellectual property right owner or
                  authorized to act on the copyright or intellectual property
                  owner's behalf.
                </li>
              </ol>
              <br />
              Your Notification of Claimed Infringement may be shared by Catalog
              with the user alleged to have infringed a right you own or control
              as well as with the operators of publicly available databases that
              track notifications of claimed infringement, and you consent to
              Catalog making such disclosures. You should consult with your own
              lawyer or see 17 U.S.C. § 512 to confirm your obligations to
              provide a valid notice of claimed infringement.
            </li>
            <br />
            <li>
              <Bold text="Repeat Infringers" />. Catalog's policy is to: (a)
              remove or disable access to material that Catalog believes in good
              faith, upon notice from an intellectual property rights owner or
              authorized agent, is infringing the intellectual property rights
              of a third party by being made available through the Service; and
              (b) in appropriate circumstances, to terminate the accounts of and
              block access to the Service by any user who repeatedly or
              egregiously infringes other people's copyright or other
              intellectual property rights. Catalog will terminate the accounts
              of users that are determined by Catalog to be repeat infringers.
              Catalog reserves the right, however, to suspend or terminate
              accounts of users in our sole discretion.
            </li>
            <br />
            <li>
              <Bold text="Counter Notification" />. If you receive a
              notification from Catalog that material made available by you on
              or through the Service has been the subject of a Notification of
              Claimed Infringement, then you will have the right to provide
              Catalog with what is called a “
              <Bold text="Counter Notification" />
              ”. To be effective, a Counter Notification must be in writing,
              provided to Catalog's Designated Agent through one of the methods
              identified in Section 12.2 (<i>DMCA Notification</i>), and include
              substantially the following information:
              <br />
              <br />
              <ol type="a">
                <li>your physical or electronic signature;</li>
                <br />
                <li>
                  identification of the material that has been removed or to
                  which access has been disabled and the location at which the
                  material appeared before it was removed or access to it was
                  disabled;
                </li>
                <br />
                <li>
                  a statement under penalty of perjury that you have a good
                  faith belief that the material was removed or disabled as a
                  result of mistake or misidentification of the material to be
                  removed or disabled; and
                </li>
                <br />
                <li>
                  your name, address, and telephone number, and a statement that
                  you consent to the jurisdiction of Federal District Court for
                  the judicial district in which the address is located, or if
                  you are residing outside of the United States, then for any
                  judicial district in which Catalog may be found, and that you
                  will accept service of process from the person who provided
                  notification under Section 12.2 (<i>DMCA Notification</i>)
                  above or an agent of that person.
                </li>
              </ol>
              <br />A party submitting a Counter Notification should consult a
              lawyer or see 17 U.S.C. § 512 to confirm the party's obligations
              to provide a valid counter notification under the Copyright Act.
            </li>
            <br />
            <li>
              <Bold text="Reposting of Content Subject to a Counter Notification" />
              . If you submit a Counter Notification to Catalog in response to a
              Notification of Claimed Infringement, then Catalog will promptly
              provide the person who provided the Notification of Claimed
              Infringement with a copy of your Counter Notification and inform
              that person that Catalog will replace the removed User Content or
              cease disabling access to it in 10 business days, and Catalog will
              replace the removed User Content and cease disabling access to it
              not less than 10, nor more than 14, business days following
              receipt of the Counter Notification, unless Catalog's Designated
              Agent receives notice from the party that submitted the
              Notification of Claimed Infringement that such person has filed an
              action seeking a court order to restrain the user from engaging in
              infringing activity relating to the material on Catalog's system
              or network.
            </li>
            <br />
            <li>
              <Bold
                text="False Notifications of Claimed Infringement or Counter
            Notifications"
              />
              . The Copyright Act provides at 17 U.S.C. § 512(f) that: “[a]ny
              person who knowingly materially misrepresents under [Section 512
              of the Copyright Act (17 U.S.C. § 512)] (1) that material or
              activity is infringing, or (2) that material or activity was
              removed or disabled by mistake or misidentification, will be
              liable for any damages, including costs and attorneys' fees,
              incurred by the alleged infringer, by any copyright owner or
              copyright owner's authorized licensee, or by a service provider,
              who is injured by such misrepresentation, as the result of
              [Catalog] relying upon such misrepresentation in removing or
              disabling access to the material or activity claimed to be
              infringing, or in replacing the removed material or ceasing to
              disable access to it.” Catalog reserves the right to seek damages
              from any party that submits a Notification of Claimed Infringement
              or Counter Notification in violation of the law.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">13. Modification of Terms</Heading>
          We may, from time to time, change these Terms. We may also require
          that you accept modified Terms in order to continue to use the
          Service. Please check these Terms periodically for changes. Revisions
          will be effective immediately except that, for existing users,
          material revisions will be effective 30 days after posting or notice
          to you of the revisions unless otherwise stated; provided, however,
          that if we require you to accept modified Terms to continue using the
          Service and you agree to such modified Terms, such modified terms will
          be effective immediately. If you do not agree to the modified Terms,
          then you are no longer authorized to use the Service. Except as
          expressly permitted in this Section 13 (<i>Modification of Terms</i>),
          these Terms may be amended only by a written agreement signed by
          authorized representatives of the parties to these Terms.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            14. Term, Termination, and Modification of the Service
          </Heading>
          <ol>
            <li>
              <Bold text="Term" />. These Terms are effective when you accept
              the Terms or first access or use the Service, and end when
              terminated as described in Section 14.2 (<i>Termination</i>).
            </li>
            <br />
            <li>
              <Bold text="Termination" />. If you violate any provision of these
              Terms, then your authorization to access the Service and these
              Terms automatically terminates. In addition, Catalog may, at its
              sole discretion, terminate these Terms or your account on the
              Service, or suspend or terminate your access to the Service, at
              any time for any reason or no reason, with or without notice, and
              without any liability to you arising from such termination. You
              may terminate your account and these Terms at any time by
              contacting us at support@catalog.works, or requesting account
              termination in the following channels of our Discord server:
              #member-support or #support.
            </li>
            <br />
            <li>
              <Bold text="Effect of Termination" />. Upon termination of these
              Terms: (a) your license rights will terminate and you must
              immediately cease all use of the Service; (b) you will no longer
              be authorized to access your account or the Service; and (c)
              Sections 4 (<i>General Payment Terms</i>), 5.3 (<i>Feedback</i>),
              6 (<i>Ownership; Proprietary Rights</i>), 8 (<i>User Content</i>),
              14.3 (<i>Effect of Termination</i>), 15 (<i>Indemnity</i>), 17 (
              <i>Disclaimers; No Warranties by Catalog</i>), 18 (
              <i>Limitation of Liability</i>), 19 (
              <i>Dispute Resolution and Arbitration</i>), and 20 (
              <i>Miscellaneous</i>) will survive. You are solely responsible for
              retaining copies of any User Content you Post to the Service since
              upon termination of your account, you may lose access rights to
              any User Content you Posted to the Service. If your account has
              been terminated for a breach of these Terms, then you are
              prohibited from creating a new account on the Service using a
              different name, email address or other forms of account
              verification.
            </li>
            <br />
            <li>
              <Bold text="Modification of the Service" />. Catalog reserves the
              right to modify or discontinue all or any portion of the Service
              at any time (including by limiting or discontinuing certain
              features of the Service), temporarily or permanently, without
              notice to you. Catalog will have no liability for any change to
              the Service, including any paid-for functionalities of the
              Service, or any suspension or termination of your access to or use
              of the Service. You should retain copies of any User Content you
              Post to the Service so that you have permanent copies in the event
              the Service is modified in such a way that you lose access to User
              Content you Posted to the Service.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">15. Indemnity</Heading>
          To the fullest extent permitted by law, you are responsible for your
          use of the Service, and you will defend and indemnify Catalog, its
          affiliates and their respective shareholders, directors, managers,
          members, officers, employees, consultants, and agents (together, the “
          <Bold text="Catalog Entities" />
          ”) from and against every claim brought by a third party, and any
          related liability, damage, loss, and expense, including attorneys'
          fees and costs, arising out of or connected with: (1) your
          unauthorized use of, or misuse of, the Service; (2) your violation of
          any portion of these Terms, any representation, warranty, or agreement
          referenced in these Terms, or any applicable law or regulation; (3)
          your violation of any third-party right, including any intellectual
          property right or publicity, confidentiality, other property, or
          privacy right; (4) any dispute or issue between you and any third
          party; or (5) your User Content. For the avoidance of doubt, you
          hereby agree to defend, indemnify, and hold harmless Catalog from any
          and all claims by a third party owning, controlling or claiming any
          right in or to your Music, including claims for performance royalties,
          synchronization royalties, mechanical royalties, and use or re-use
          fees. We reserve the right, at our own expense, to assume the
          exclusive defense and control of any matter otherwise subject to
          indemnification by you (without limiting your indemnification
          obligations with respect to that matter), and in that case, you agree
          to cooperate with our defense of those claims.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">16. Risks</Heading>
          Please note the following risks in accessing or using Catalog: the
          price and liquidity of blockchain assets, including Artist Content,
          are extremely volatile and may be subject to large fluctuations;
          fluctuations in the price of other digital assets could materially and
          adversely affect Artist Content, which may also be subject to
          significant price volatility; legislative and regulatory changes or
          actions at the state, federal, or international level may adversely
          affect the use, transfer, exchange, and value of Artist Content;
          Artist Content are not legal tender and are not backed by the
          government; transactions facilitated through the Service may be
          irreversible, and, accordingly, losses due to fraudulent or accidental
          transactions may not be recoverable; some transactions facilitated
          through the service shall be deemed to be made when recorded on a
          public ledger, which is not necessarily the date or time that you
          initiated the transaction; the value of Artist Content may be derived
          from the continued willingness of market participants to exchange
          digital assets on the Service, which may result in the potential for
          permanent and total loss of value of a particular Artist Content
          should the market for that Artist Content disappear; the nature of
          Artist Content may lead to an increased risk of fraud or cyber-attack,
          and may mean that technological difficulties experienced by the
          Service may prevent the access to or use of your Artist Content;
          access to your Artist Content or User Content may be limited to those
          having access to your cryptographic wallet and your failure to provide
          your heirs, administrators or others with access to your wallet
          credentials may result in the permanent loss of your Artist Content in
          the event of death, disability or incapacity; and changes to
          third-party services and Third-Party Components may create a risk that
          your access to and use of the Service will suffer. You agree and
          understand that you are solely responsible for determining the nature,
          potential value, suitability, and appropriateness of these risks for
          yourself, and that Catalog does not give advice or recommendations
          regarding Artist Content, including the suitability and
          appropriateness of Artist Content. You agree and understand that you
          access and use the Service at your own risk; however, this Section 16
          does not disclose all of the risks associated with Artist Content and
          other digital assets. You agree and understand that Catalog will not
          be responsible for any communication failures, disruptions, errors,
          distortions or delays you may experience when using the Service,
          however caused. By using the Service, you represent that (a) you are
          sophisticated, experienced and knowledgeable in the minting and buying
          of any NFTs, (b) you have conducted an independent investigation of
          the Service and the matters contemplated by these Terms, and have
          formed your own independent judgment regarding the benefits and risks
          of and necessary and desirable practices regarding the foregoing, and,
          (c) in making the determination to mint, list, buy, or sell any NFTs
          using the Service, you have relied solely on the results of such
          investigation and such independent judgement and not on any
          statements, representations or warranties of Catalog unless expressly
          set forth in these Terms.
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            17. Disclaimers; No Warranties by Catalog
          </Heading>
          <ol>
            <li>
              THE SERVICE AND ALL MATERIALS AND CONTENT AVAILABLE THROUGH THE
              SERVICE ARE PROVIDED “AS IS” AND ON AN “AS AVAILABLE” BASIS.
              CATALOG DISCLAIMS ALL WARRANTIES OF ANY KIND, WHETHER EXPRESS OR
              IMPLIED, RELATING TO THE SERVICE AND ALL MATERIALS AND CONTENT
              AVAILABLE THROUGH THE SERVICE, INCLUDING: (A) ANY IMPLIED WARRANTY
              OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, QUIET
              ENJOYMENT, OR NON-INFRINGEMENT; AND (B) ANY WARRANTY ARISING OUT
              OF COURSE OF DEALING, USAGE, OR TRADE. CATALOG DOES NOT WARRANT
              THAT THE SERVICE OR ANY PORTION OF THE SERVICE, OR ANY MATERIALS
              OR CONTENT OFFERED THROUGH THE SERVICE, WILL BE UNINTERRUPTED,
              SECURE, OR FREE OF ERRORS, VIRUSES, OR OTHER HARMFUL COMPONENTS,
              AND CATALOG DOES NOT WARRANT THAT ANY OF THOSE ISSUES WILL BE
              CORRECTED.
            </li>
            <br />
            <li>
              NO ADVICE OR INFORMATION, WHETHER ORAL OR WRITTEN, OBTAINED BY YOU
              FROM THE SERVICE OR CATALOG ENTITIES OR ANY MATERIALS OR CONTENT
              AVAILABLE THROUGH THE SERVICE WILL CREATE ANY WARRANTY REGARDING
              ANY OF THE CATALOG ENTITIES OR THE SERVICE THAT IS NOT EXPRESSLY
              STATED IN THESE TERMS. WE ARE NOT RESPONSIBLE FOR ANY DAMAGE THAT
              MAY RESULT FROM THE SERVICE AND YOUR DEALING WITH ANY OTHER
              SERVICE USER. YOU UNDERSTAND AND AGREE THAT YOU USE ANY PORTION OF
              THE SERVICE AT YOUR OWN DISCRETION AND RISK, AND THAT WE ARE NOT
              RESPONSIBLE FOR ANY DAMAGE TO YOUR PROPERTY (INCLUDING YOUR
              COMPUTER SYSTEM OR MOBILE DEVICE USED IN CONNECTION WITH THE
              SERVICE) OR ANY LOSS OF DATA, INCLUDING USER CONTENT.
            </li>
            <br />
            <li>
              CATALOG IS NOT A BROKER, FINANCIAL INSTITUTION, OR CREDITOR. YOU
              BEAR FULL RESPONSIBILITY FOR VERIFYING THE IDENTITY, LEGITIMACY,
              AND AUTHENTICITY OF NFTS YOU PURCHASE THROUGH OR IN CONNECTION
              WITH THE SERVICE. CATALOG MAKES NO CLAIMS ABOUT THE IDENTITY,
              LEGITIMACY, OR AUTHENTICITY OF NFTS OFFERED FOR SALE ON OR THROUGH
              THE SERVICE.
            </li>
            <br />
            <li>
              THE LIMITATIONS, EXCLUSIONS AND DISCLAIMERS IN THIS SECTION 17 (
              <i>DISCLAIMERS; NO WARRANTIES BY CATALOG</i>) APPLY TO THE FULLEST
              EXTENT PERMITTED BY LAW. Catalog does not disclaim any warranty or
              other right that Catalog is prohibited from disclaiming under
              applicable law.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">18. Limitation of Liability</Heading>
          <ol>
            <li>
              TO THE FULLEST EXTENT PERMITTED BY LAW, IN NO EVENT WILL THE
              CATALOG ENTITIES BE LIABLE TO YOU FOR ANY INDIRECT, INCIDENTAL,
              SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES (INCLUDING DAMAGES FOR
              LOSS OF PROFITS, GOODWILL, OR ANY OTHER INTANGIBLE LOSS) ARISING
              OUT OF OR RELATING TO YOUR ACCESS TO OR USE OF, OR YOUR INABILITY
              TO ACCESS OR USE, THE SERVICE OR ANY MATERIALS OR CONTENT ON THE
              SERVICE, WHETHER BASED ON WARRANTY, CONTRACT, TORT (INCLUDING
              NEGLIGENCE), STATUTE, OR ANY OTHER LEGAL THEORY, AND WHETHER OR
              NOT ANY CATALOG ENTITY HAS BEEN INFORMED OF THE POSSIBILITY OF
              DAMAGE.
            </li>
            <br />
            <li>
              EXCEPT AS PROVIDED IN SECTIONS 19.5 (<i>COMMENCING ARBITRATION</i>
              ) AND 19.7 (<i>ARBITRATION RELIEF</i>) AND TO THE FULLEST EXTENT
              PERMITTED BY LAW, THE AGGREGATE LIABILITY OF THE CATALOG ENTITIES
              TO YOU FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THE USE OF OR
              ANY INABILITY TO USE ANY PORTION OF THE SERVICE OR OTHERWISE UNDER
              THESE TERMS, WHETHER IN CONTRACT, TORT, OR OTHERWISE, IS LIMITED
              TO US$100.
            </li>
            <br />
            <li>
              EACH PROVISION OF THESE TERMS THAT PROVIDES FOR A LIMITATION OF
              LIABILITY, DISCLAIMER OF WARRANTIES, OR EXCLUSION OF DAMAGES IS
              INTENDED TO AND DOES ALLOCATE THE RISKS BETWEEN THE PARTIES UNDER
              THESE TERMS. THIS ALLOCATION IS AN ESSENTIAL ELEMENT OF THE BASIS
              OF THE BARGAIN BETWEEN THE PARTIES. EACH OF THESE PROVISIONS IS
              SEVERABLE AND INDEPENDENT OF ALL OTHER PROVISIONS OF THESE TERMS.
              THE LIMITATIONS IN THIS SECTION 18 (<i>LIMITATION OF LIABILITY</i>
              ) WILL APPLY EVEN IF ANY LIMITED REMEDY FAILS OF ITS ESSENTIAL
              PURPOSE.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">
            19. Dispute Resolution and Arbitration
          </Heading>
          <ol>
            <li>
              <Bold text="Generally" />. Except as described in Section 19.2 (
              <i>Exceptions</i>) and 19.3 (<i>Opt-Out</i>), you and Catalog
              agree that every dispute arising in connection with these Terms,
              the Service, or communications from us will be resolved through
              binding arbitration. Arbitration uses a neutral arbitrator instead
              of a judge or jury, is less formal than a court proceeding, may
              allow for more limited discovery than in court, and is subject to
              very limited review by courts. This agreement to arbitrate
              disputes includes all claims whether based in contract, tort,
              statute, fraud, misrepresentation, or any other legal theory, and
              regardless of whether a claim arises during or after the
              termination of these Terms. Any dispute relating to the
              interpretation, applicability, or enforceability of this binding
              arbitration agreement will be resolved by the arbitrator.
              <br />
              <br />
              YOU UNDERSTAND AND AGREE THAT, BY ENTERING INTO THESE TERMS, YOU
              AND CATALOG ARE EACH WAIVING THE RIGHT TO A TRIAL BY JURY OR TO
              PARTICIPATE IN A CLASS ACTION.
            </li>
            <br />
            <li>
              <Bold text="Exceptions" />. Although we are agreeing to arbitrate
              most disputes between us, nothing in these Terms will be deemed to
              waive, preclude, or otherwise limit the right of either party to:
              (a) bring an individual action in small claims court; (b) pursue
              an enforcement action through the applicable federal, state, or
              local agency if that action is available; (c) seek injunctive
              relief in a court of law in aid of arbitration; or (d) to file
              suit in a court of law to address an intellectual property
              infringement claim.
            </li>
            <br />
            <li>
              <Bold text="Opt-Out" />. If you do not wish to resolve disputes by
              binding arbitration, you may opt out of the provisions of this
              Section 19 (<i>Dispute Resolution and Arbitration</i>) within 30
              days after the date that you agree to these Terms by sending a
              letter to Catalog Records Inc., Attention: Legal Department –
              Arbitration Opt-Out, Catalog Records Inc., 249 Smith St PMB 2040,
              Brooklyn, NY 11231 that specifies: your full legal name, Ethereum
              wallet address associated with their account, and the email
              address associated with your account on the Service (if
              applicable), and a statement that you wish to opt out of
              arbitration (“
              <Bold text="Opt-Out Notice" />
              ”). Once Catalog receives your Opt-Out Notice, this Section 19 (
              <i>Dispute Resolution and Arbitration</i>) will be void and any
              action arising out of these Terms will be resolved as set forth in
              Section 20.2 (<i>Governing Law</i>). The remaining provisions of
              these Terms will not be affected by your Opt-Out Notice.
            </li>
            <br />
            <li>
              <Bold text="Arbitrator" />. This arbitration agreement, and any
              arbitration between us, is subject the Federal Arbitration Act and
              will be administered by the American Arbitration Association (“
              <Bold text="AAA" />
              ") under its Consumer Arbitration Rules (collectively, “
              <Bold text="AAA Rules" />
              ”) as modified by these Terms. The AAA Rules and filing forms are
              available online at{" "}
              <Link
                href="https://www.adr.org"
                target="_blank"
                sx={{ fontSize: [2, 2] }}
              >
                www.adr.org
              </Link>
              , by calling the AAA at +1-800-778-7879, or by contacting Catalog.
            </li>
            <br />
            <li>
              <Bold text="Commencing Arbitration" />. Before initiating
              arbitration, a party must first send a written notice of the
              dispute to the other party by certified U.S. Mail or by Federal
              Express (signature required) or, only if that other party has not
              provided a current physical address, then by electronic mail (“
              <Bold text="Notice of Arbitration" />
              ”). Catalog's address for Notice is: Catalog Records Inc., Catalog
              Records Inc., 249 Smith St PMB 2040, Brooklyn, NY 11231. The
              Notice of Arbitration must: (a) identify the name or account
              number of the party making the claim; (b) describe the nature and
              basis of the claim or dispute; and (c) set forth the specific
              relief sought (“
              <Bold text="Demand" />
              ”). The parties will make good faith efforts to resolve the claim
              directly, but if the parties do not reach an agreement to do so
              within 30 days after the Notice of Arbitration is received, you or
              Catalog may commence an arbitration proceeding. If you commence
              arbitration in accordance with these Terms, Catalog will reimburse
              you for your payment of the filing fee, unless your claim is for
              more than US$10,000 or if the Catalog has received 25 or more
              similar demands for arbitration, in which case the payment of any
              fees will be decided by the AAA Rules. If the arbitrator finds
              that either the substance of the claim or the relief sought in the
              Demand is frivolous or brought for an improper purpose (as
              measured by the standards set forth in Federal Rule of Civil
              Procedure 11(b)), then the payment of all fees will be governed by
              the AAA Rules and the other party may seek reimbursement for any
              fees paid to AAA.
            </li>
            <br />
            <li>
              <Bold text="Arbitration Proceedings" />. Any arbitration hearing
              will take place in the county and state of your residence unless
              we agree otherwise or, if the claim is for US$10,000 or less (and
              does not seek injunctive relief), you may choose whether the
              arbitration will be conducted: (a) solely on the basis of
              documents submitted to the arbitrator; (b) through a telephonic or
              video hearing; or (c) by an in-person hearing as established by
              the AAA Rules in the county (or parish) of your residence. During
              the arbitration, the amount of any settlement offer made by you or
              Catalog must not be disclosed to the arbitrator until after the
              arbitrator makes a final decision and award, if any. Regardless of
              the manner in which the arbitration is conducted, the arbitrator
              must issue a reasoned written decision sufficient to explain the
              essential findings and conclusions on which the decision and
              award, if any, are based.
            </li>
            <br />
            <li>
              <Bold text="Arbitration Relief" />. Except as provided in Section
              19.8 (No Class Actions), the arbitrator can award any relief that
              would be available if the claims had been brought in a court of
              competent jurisdiction. If the arbitrator awards you an amount
              higher than the last written settlement amount offered by Catalog
              before an arbitrator was selected, Catalog will pay to you the
              higher of: (a) the amount awarded by the arbitrator and
              (b) US$10,000. The arbitrator’s award shall be final and binding
              on all parties, except (1) for judicial review expressly permitted
              by law or (2) if the arbitrator's award includes an award of
              injunctive relief against a party, in which case that party shall
              have the right to seek judicial review of the injunctive relief in
              a court of competent jurisdiction that shall not be bound by the
              arbitrator's application or conclusions of law. Judgment on the
              award may be entered in any court having jurisdiction.
            </li>
            <br />
            <li>
              <Bold text="No Class Actions" />. YOU AND CATALOG AGREE THAT EACH
              MAY BRING CLAIMS AGAINST THE OTHER ONLY IN YOUR OR ITS INDIVIDUAL
              CAPACITY AND NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED
              CLASS OR REPRESENTATIVE PROCEEDING. Further, unless both you and
              Catalog agree otherwise, the arbitrator may not consolidate more
              than one person’s claims and may not otherwise preside over any
              form of a representative or class proceeding.
            </li>
            <br />
            <li>
              <Bold text="Modifications to this Arbitration Provision" />. If
              Catalog makes any substantive change to this arbitration
              provision, you may reject the change by sending us written notice
              within 30 days of the change to Catalog’s address for Notice of
              Arbitration, in which case your account with Catalog will be
              immediately terminated and this arbitration provision, as in
              effect immediately prior to the changes you rejected will survive.
            </li>
            <br />
            <li>
              <Bold text="Enforceability" />. If Section 19.8 (
              <i>No Class Actions</i>) or the entirety of this Section 19 (
              <i>Dispute Resolution and Arbitration</i>) is found to be
              unenforceable, or if Catalog receives an Opt-Out Notice from you,
              then the entirety of this Section 19 (
              <i>Dispute Resolution and Arbitration</i>) will be null and void
              and, in that case, the exclusive jurisdiction and venue described
              in Section 20.2 (<i>Governing Law</i>) will govern any action
              arising out of or related to these Terms.
            </li>
          </ol>
        </Paragraph>

        <Paragraph variant="termsText">
          <Heading variant="termsHeading">20. Miscellaneous</Heading>
          <ol>
            <li>
              <Bold text="General Terms" />. These Terms, including the Privacy
              Policy and any other agreements expressly incorporated by
              reference into these Terms, are the entire and exclusive
              understanding and agreement between you and Catalog regarding your
              use of the Service. You may not assign or transfer these Terms or
              your rights under these Terms, in whole or in part, by operation
              of law or otherwise, without our prior written consent. We may
              assign these Terms and all rights granted under these Terms,
              including with respect to your User Content, at any time without
              notice or consent. The failure to require performance of any
              provision will not affect our right to require performance at any
              other time after that, nor will a waiver by us of any breach or
              default of these Terms, or any provision of these Terms, be a
              waiver of any subsequent breach or default or a waiver of the
              provision itself. Use of Section headers in these Terms is for
              convenience only and will not have any impact on the
              interpretation of any provision. Throughout these Terms the use of
              the word “including” means “including but not limited to.” If any
              part of these Terms is held to be invalid or unenforceable, then
              the unenforceable part will be given effect to the greatest extent
              possible, and the remaining parts will remain in full force and
              effect.
            </li>
            <br />
            <li>
              <Bold text="Governing Law" />. These Terms are governed by the
              laws of the State of New York without regard to conflict of law
              principles. You and Catalog submit to the personal and exclusive
              jurisdiction of the state courts and federal courts located within
              New York, New York for resolution of any lawsuit or court
              proceeding permitted under these Terms. We operate the Service
              from our offices in New York, and we make no representation that
              Materials included in the Service are appropriate or available for
              use in other locations.
            </li>
            <br />
            <li>
              <Bold text="Privacy Policy" />. Please read the Catalog Privacy
              Policy [
              <Link
                href="https://catalog.works/privacy"
                target="_blank"
                sx={{ fontSize: [2, 2] }}
              >
                https://catalog.works/privacy
              </Link>
              ] (the “
              <Bold text="Privacy Policy" />
              ") carefully for information relating to our collection, use,
              storage, and disclosure of your personal information. The Catalog
              Privacy Policy is incorporated by this reference into, and made a
              part of, these Terms.
            </li>
            <br />
            <li>
              <Bold text="Additional Terms" />. Your use of the Service is
              subject to all additional terms, policies, rules, or guidelines
              applicable to the Service or certain features of the Service that
              we may post on or link to from the Service (the “
              <Bold text="Additional Terms" />
              "). All Additional Terms are incorporated by this reference into,
              and made a part of, these Terms.
            </li>
            <br />
            <li>
              <Bold text="Consent to Electronic Communications" />. By using the
              Service, you consent to receiving certain electronic
              communications from us as further described in our Privacy Policy.
              Please read our Privacy Policy to learn more about our electronic
              communications practices. You agree that any notices, agreements,
              disclosures, or other communications that we send to you
              electronically will satisfy any legal communication requirements,
              including that those communications be in writing.
            </li>
            <br />
            <li>
              <Bold text="Contact Information" />. The Service is offered by
              Catalog Records Inc., located at Catalog Records Inc., 249 Smith
              St PMB 2040, Brooklyn, NY 11231. You may contact us by sending
              correspondence to that address or by emailing us at{" "}
              <EmailLink email="yo@catalog.works" /> for general inquiries or at{" "}
              <EmailLink email="support@catalog.works" /> for support requests.
            </li>
            <br />
            <li>
              <Bold text="Notice to California Residents" />. If you are a
              California resident, then under California Civil Code
              Section 1789.3, you may contact the Complaint Assistance Unit of
              the Division of Consumer Services of the California Department of
              Consumer Affairs in writing at 1625 N. Market Blvd., Suite S-202,
              Sacramento, California 95834, or by telephone at +1-800-952-5210
              in order to resolve a complaint regarding the Service or to
              receive further information regarding use of the Service.
            </li>
            <br />
            <li>
              <Bold text="No Support" />. We are under no obligation to provide
              support for the Service. In instances where we may offer support,
              the support will be subject to published policies.
            </li>
            <br />
            <li>
              <Bold text="International Use" />. The Service is intended for
              visitors located within the United States. We make no
              representation that the Service is appropriate or available for
              use outside of the United States. Access to the Service from
              countries or territories or by individuals where such access is
              illegal is prohibited.
            </li>
          </ol>
        </Paragraph>
      </Grid>
    </Grid>
  </>
);

export default Terms;
