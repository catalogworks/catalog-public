import { Flex, Image, Link, Text } from "theme-ui";

type BannerLink = {
  text: string;
  href: string;
};

type BannerProps = {
  color: string;
  text: string;
  link?: BannerLink;
  styles?: object;
};

const Banner = ({ color = "purple", text, link, styles }: BannerProps) => (
  <Flex
    sx={{
      display: "inline-flex",
      border: "1px solid",
      borderColor: color,
      borderRadius: "lg",
      backgroundColor: color + "Dark",
      py: 3,
      px: 4,
      ...styles,
    }}
  >
    <Text
      sx={{
        fontSize: 2,
        color,
        width: "100%",
        textAlign: "center",
      }}
    >
      {text}
      {link && " "}
      {link && (
        <Link
          sx={{
            display: "inline-flex",
            fontSize: "16px !important",
            color: color,
            textDecoration: "underline",
          }}
          href={link.href}
          target="_blank"
        >
          {link.text}
          <Image
            src={`/assets/icons/misc/link-arrow-${color}.svg`}
            alt="link"
          />
        </Link>
      )}
    </Text>
  </Flex>
);

export default Banner;
