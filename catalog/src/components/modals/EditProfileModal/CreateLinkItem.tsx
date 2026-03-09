// Components
import { Flex, Image, Input, IconButton } from "theme-ui";

// Utils
import { getIconForLink } from "@/utils/links";

// Types
import { Link_Types_Enum } from "@/types/__generated__/hasura/types";

type CreateLinkItemProps = {
  index: number;
  link: {
    type: Link_Types_Enum;
    url: string;
    user_id: string;
  };
  removeLink: (index: number) => void;
  handleLinkChange: (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => void;
};

const CreateLinkItem = ({
  index,
  link,
  removeLink,
  handleLinkChange,
}: CreateLinkItemProps) => (
  <Flex sx={{ alignItems: "center", position: "relative" }}>
    <Input
      type="url"
      value={link.url}
      onChange={(e) => handleLinkChange(e, index)}
      placeholder="https://…"
      sx={{ pl: "48px" }}
    />
    <Image
      width={18}
      alt={link.type + " logo"}
      height={18}
      src={getIconForLink(link.type)}
      sx={{
        position: "absolute",
        left: 4,
        pt: "2px",
      }}
    />
    <IconButton
      onClick={() => removeLink(index)}
      sx={{
        mx: 3,
        opacity: 0.6,
        "&:hover": {
          opacity: 1,
        },
      }}
    >
      <Image src="/assets/icons/misc/close.svg" alt="Remove link" />
    </IconButton>
  </Flex>
);

export default CreateLinkItem;
