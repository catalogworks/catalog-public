// Components
import { Flex, Heading, IconButton, Image, Text } from "theme-ui";
import { PartialTooltip } from "@/components/Tooltips/tooltips";
import ViewMoreTextArea from "@/components/Layout/ViewMoreTextArea";
import Avatar from "@/components/Avatar";
import Links from "./Links";

// Hooks
import { useState } from "react";
import { useEnsName } from "wagmi";
import useCopyToClipboard from "@/hooks/useCopyToClipboard";

// Utils
import { CopyToClipboard } from "react-copy-to-clipboard";
import { getContractInfo } from "@/utils/records";
import { concatAddr } from "@/utils/web3Lite";

// Constants
import { COPY, COPIED } from "constants/tooltips";

const ProfileHeader = ({ profile, ghostId }) => {
  const [hoveringAddr, setHoveringAddr] = useState(null);
  const { copied, setCopied } = useCopyToClipboard();

  const {
    id: profileId,
    name,
    handle,
    description,
    picture_uri,
    links,
  } = { ...profile };
  const id = profileId ?? ghostId;

  const contract = getContractInfo(ghostId);
  const showHandle = handle || contract;

  const { data: ens, loading: ensLoading } = useEnsName({
    address: id,
  });

  const windowWidth = typeof window !== "undefined" && window.innerWidth;
  const avatarSize = windowWidth ? (windowWidth > 800 ? 120 : 160) : 120;
  const displayName = name ?? ens ?? concatAddr(id);

  const handleMouseLeave = () => {
    setCopied(false);
    setHoveringAddr(false);
  };

  return (
    <Flex
      sx={{
        flexDirection: "column",
        pt: [3, 6],
        pb: [3, 4],
      }}
    >
      <Flex
        sx={{
          width: "100%",
          flexDirection: "row",
          flexWrap: ["wrap", "nowrap"],
        }}
      >
        <Flex sx={{ flexShrink: 0 }}>
          <Avatar
            src={picture_uri}
            userId={id}
            size={avatarSize}
            priority={true}
            alt={displayName + "'s profile picture"}
          />
        </Flex>
        <Flex
          ml={[0, 5]}
          sx={{
            position: "relative",
            flexDirection: "column",
            justifyContent: "center",
            pr: 5,
            order: [3, 2],
            width: "100%",
          }}
        >
          <Heading
            sx={{
              lineHeight: "1.35",
              fontSize: [5, 6],
              pt: [4, 0],
            }}
          >
            {displayName}
          </Heading>

          <Flex
            sx={{
              alignItems: "center",
              py: 1,
              pb: [3, 0],
              width: "60vw",
            }}
          >
            {showHandle && (
              <>
                <Text
                  as="div"
                  variant="artist"
                  sx={{ fontSize: 2, color: "text3", flexShrink: 0 }}
                >
                  {handle && `@${handle}`}
                  {contract?.name}
                </Text>
                <div
                  sx={{
                    width: "2px",
                    height: "22px",
                    mx: 3,
                    bg: "border3",
                    borderRadius: "round",
                    flexShrink: 0,
                  }}
                />
              </>
            )}
            <CopyToClipboard text={id} onCopy={() => setCopied(true)}>
              <Flex
                data-tip
                data-tooltip-id={copied ? COPIED.id : COPY.id}
                onMouseEnter={() => setHoveringAddr(true)}
                onMouseLeave={handleMouseLeave}
                sx={{
                  fontSize: 2,
                  alignItems: "center",
                  color: "text3",
                  "&:hover": {
                    color: "text",
                    fill: "text",
                    cursor: "pointer",
                  },
                }}
              >
                <IconButton
                  ml={["-5px", !showHandle && "-5px"]}
                  sx={{ flexShrink: 0 }}
                >
                  <Image
                    alt={`Copy ${displayName}'s wallet address`}
                    width={20}
                    height={20}
                    src="/assets/icons/misc/copy.svg"
                    sx={{
                      mt: "1px",
                      fill: "white",
                      stroke: "white",
                      draggable: false,
                      opacity: hoveringAddr ? 1 : 0.7,
                    }}
                  />
                </IconButton>

                <Text as="div" variant="artist">
                  {ens && !ensLoading ? ens : concatAddr(id) + "..."}
                </Text>

                <PartialTooltip
                  styles={{
                    px: "12px !important",
                    py: "6px !important",
                    borderRadius: "6px !important",
                    fontSize: "10px !important",
                  }}
                  info={copied ? COPIED : COPY}
                />
              </Flex>
            </CopyToClipboard>
          </Flex>
        </Flex>
        <Links links={links} />
      </Flex>

      <ViewMoreTextArea
        text={description ?? contract?.description}
        styles={{
          fontSize: [2, 3],
          mt: [0, 4],
          width: "100%",
          whiteSpace: "pre-line",
          overflowWrap: "break-word",
          textAlign: "left",
          color: "text2",
        }}
      />
    </Flex>
  );
};

export default ProfileHeader;
