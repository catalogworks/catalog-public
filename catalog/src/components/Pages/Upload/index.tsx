import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import dynamic from "next/dynamic";

const Loading = () => (
  <Grid variant="fullscreen">
    <Spinner />
  </Grid>
);

const UploadInner = dynamic(() => import("./Upload"), {
  ssr: true,
  loading: Loading,
});

const Upload = (props) => <UploadInner {...props} />;

export default Upload;
