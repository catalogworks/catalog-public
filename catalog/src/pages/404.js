import { Box, Grid, Link, Text } from "theme-ui";
import NextLink from "next/link";
import styles from "./404.module.css";

const NotFound = () => {
  return (
    <Grid variant="fullscreen">
      <Box sx={{ textAlign: "center" }}>
        <Text
          as="div"
          className={styles.animateText}
          sx={{ fontSize: 7, fontVariationSettings: `'wght' 700` }}
        >
          404
        </Text>
        <Text as="div" sx={{ fontSize: 3, mb: 3 }} color="text3">
          or... 808?
        </Text>
        <NextLink href="/" passHref legacyBehavior>
          <Link>Return home</Link>
        </NextLink>
      </Box>
    </Grid>
  );
};

export default NotFound;
