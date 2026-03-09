import Head from "next/head";
import { Text, Heading, Box } from "theme-ui";

const Contributors = () => {
  return (
    <>
      <Head>
        <title>Contributors</title>
        <meta property="og:title" content="Contributors" key="title" />
      </Head>
      <Box css={{ maxWidth: 700 }} m="auto" mt={5} p={5}>
        <Heading>Contributors</Heading>
        <Text>
          Catalog is made possible thanks to contributions & effort of the
          following engineers:
        </Text>
        <ul>
          <li>Jeremy Stern</li>
          <li>Michael McKain</li>
          <li>Sharad Shekar</li>
          <li>Reef Loretto</li>
          <li>Hvdson</li>
          <li>Brett Henderson</li>
          <li>Richard Ryan Garcia</li>
          <li>Mohammed Alobadi</li>
          <li>Javier Szyfer</li>
        </ul>
      </Box>
    </>
  );
};

export default Contributors;
