// components
import { Box, Grid, Flex, Divider, Heading, Message, Text } from "theme-ui";
import UploadItem from "./UploadItem";
import Spinner from "@/components/Spinner";
import GasPrice from "./GasPrice/GasPrice";
import BackButton from "@/components/buttons/back/BackButton";
import PendingUploadItem from "./PendingUploadItem";

const YourUploads = ({
  uploads,
  setUpload,
  pendingUploads,
  setPendingUploads,
  uploadsLoading,
  uploadsError,
  pendingUploadsLoading,
  pendingUploadsError,
}) => {
  return (
    <>
      <BackButton />
      {pendingUploads && pendingUploads.length > 0 && (
        <Box variant="layouts.sm" sx={{ mt: 7, pb: 1 }}>
          <Flex sx={{ justifyContent: "space-between", alignItems: "center" }}>
            <Heading>Pending Uploads</Heading>
          </Flex>

          <Text as="div" color="text3">
            Uploads that are currently being processed
          </Text>

          <Divider my={3} />

          <Grid mt={5} gap={["6%", "3%"]} columns={[2, 3, 3, 3]}>
            {pendingUploads.map((pendingUpload) => (
              <PendingUploadItem
                uploadJob={pendingUpload}
                openUploadDetail={() => setPendingUploads(pendingUpload)}
                key={pendingUpload.id}
              />
            ))}
          </Grid>

          {pendingUploadsLoading && (
            <Grid variant="fullscreen">
              <Spinner />
            </Grid>
          )}
          {pendingUploadsError && (
            <Message variant="error">{pendingUploadsError.message}</Message>
          )}
        </Box>
      )}

      <Box variant="layouts.sm" sx={{ mt: 7, pb: 1 }}>
        <Flex sx={{ justifyContent: "space-between", alignItems: "center" }}>
          <Heading>Your Uploads</Heading>
          <GasPrice />
        </Flex>

        <Text as="div" color="text3">
          These records have been uploaded and are ready to press
        </Text>

        <Divider my={3} />

        <Grid mt={5} gap={["6%", "3%"]} columns={[2, 3, 3, 3]}>
          {uploads.map((upload) => (
            <UploadItem
              upload={upload}
              uploads={uploads}
              openUploadDetail={() => setUpload(upload)}
              key={upload.id}
            />
          ))}
          {!uploads.length && !uploadsLoading && (
            <Text as="div">No uploads to display</Text>
          )}
        </Grid>

        {uploadsLoading && (
          <Grid variant="fullscreen">
            <Spinner />
          </Grid>
        )}
        {uploadsError && (
          <Message variant="error">{uploadsError.message}</Message>
        )}
      </Box>
    </>
  );
};
export default YourUploads;
