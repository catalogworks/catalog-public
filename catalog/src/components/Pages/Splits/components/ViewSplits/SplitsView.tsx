// Components
import { Box, Text, Divider, Button, Grid, Spinner } from "theme-ui";
import SplitList from "./SplitsList";
import Header from "../Shared/Header";
import BackButton from "@/components/buttons/back/BackButton";

// Hooks
import { useRouter } from "next/router";

// Constants
import { CREATE_SPLIT } from "@/constants/nav";

// Types
import type { Split } from "@0xsplits/splits-sdk/types";

interface SplitsViewProps {
  loading: boolean;
  splits: Split[];
  updatePage: (page: string) => void;
  setSplitView: (splitView: string) => void;
  setSplitToUpload: (split: Split) => void;
  setSplitToEdit: (split: Split) => void;
}

const SplitsView = ({
  loading,
  splits,
  updatePage,
  setSplitView,
  setSplitToUpload,
  setSplitToEdit,
}: SplitsViewProps) => {
  const router = useRouter();

  const handleGoBackDependingOnRoute = () => {
    if (router.asPath.includes("upload")) {
      updatePage("METADATA");
      return;
    }
    router.back();
  };

  return (
    <Box variant="layouts.sm" sx={{ mt: 8, pb: 1, maxWidth: 978 }}>
      <BackButton primaryFunction={handleGoBackDependingOnRoute} />
      <Header
        title="Your Splits"
        description="Add an existing split, or create a new one."
      >
        <Button
          variant="primarySmall"
          onClick={() => setSplitView(CREATE_SPLIT)}
          sx={{ width: "100px" }}
        >
          New split
        </Button>
      </Header>
      <Divider mt={3} mb={0} />
      {loading && (
        <Grid variant="fullscreen">
          <Spinner />
        </Grid>
      )}
      {!loading && splits.length > 0 && (
        <SplitList
          splits={splits}
          updatePage={updatePage}
          setSplitView={setSplitView}
          setSplitToUpload={setSplitToUpload}
          setSplitToEdit={setSplitToEdit}
        />
      )}
      <Text
        as="div"
        sx={{
          display: splits.length || loading ? "none" : "flex",
          flexDirection: "column",
          mt: "192px",
          width: "100%",
          justifyContent: "center",
          alignItems: "center",
          color: "text3",
          fontSize: 5,
        }}
      >
        No splits created yet
      </Text>
    </Box>
  );
};

export default SplitsView;
