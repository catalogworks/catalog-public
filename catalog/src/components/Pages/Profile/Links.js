import { Flex, IconButton, Image, Link } from "theme-ui";
import { getIconForLink, ensureProtocol } from "@/utils/links";

const Links = ({ links = [] }) => {
  return (
    <Flex
      sx={{
        justifyContent: "flex-end",
        flexWrap: "wrap",
        alignSelf: "center",
        order: [2, 3],
        flex: [1, "none"],
      }}
    >
      {links?.map((link) => {
        const linkUrl = ensureProtocol(link.url);
        return (
          <Link
            href={linkUrl}
            variant="profileLink"
            draggable="false"
            target="_blank"
            key={linkUrl}
            sx={{ mx: ["2px", 1] }}
          >
            <IconButton sx={{ cursor: "pointer" }}>
              <Image
                alt={`A link to ${link.type}`}
                sx={{ width: [24, 30], height: [24, 30] }}
                draggable="false"
                src={getIconForLink(link.type)}
              />
            </IconButton>
          </Link>
        );
      })}
    </Flex>
  );
};

export default Links;
