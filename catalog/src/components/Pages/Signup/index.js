import { Grid } from "theme-ui";
import Spinner from "components/Spinner";
import dynamic from "next/dynamic";

const Loading = () => (
  <Grid variant="fullscreen">
    <Spinner />
  </Grid>
);

const SignupInner = dynamic(() => import("./Signup"), {
  ssr: false,
  loading: Loading,
});

const Signup = (props) => <SignupInner {...props} />;

export default Signup;
