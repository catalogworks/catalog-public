import { Grid } from "theme-ui";
import Spinner from "components/Spinner";
import dynamic from "next/dynamic";

const Loading = () => (
  <Grid variant="fullscreen">
    <Spinner mt={8} />
  </Grid>
);

const SettingsInner = dynamic(() => import("./Settings"), {
  loading: Loading,
  ssr: false,
});

const Settings = (props) => {
  return (
    <Grid sx={{ placeItems: "center" }}>
      {/* <Flex sx={{ justifyContent: 'flex-start', maxWidth: 400, width: '100%' }}>
            </Flex> */}
      <SettingsInner {...props} />
    </Grid>
  );
};

export default Settings;
