import { AspectRatio, Box, Link, Text, Flex } from "theme-ui";
import { UploadItemStyles, UploadItemTitleStyles } from "./styles";
import Spinner from "@/components/Spinner";
import NextImage from "next/legacy/image";
import NextLink from "next/link";
import { checkIfContentHashInRedis } from "@/actions/catalog";
import { getIpfsUri } from "@/utils/ipfs";
import { useEffect, useState } from "react";
import { getPendingUploadJobProgressStream } from "@/actions/tracks";
import { useQueryClient } from "@tanstack/react-query";

interface UploadJobParam {
  trackTitle: string;
  status: string;
  progress: string | number;
  contentHash: string;
  id: string;
  artistId: string;
  slug: string;
}
const PendingUploadItem = ({ uploadJob, openUploadDetail }) => {
  const [hovering, setHovering] = useState(false);
  const [jobStatus, setJobStatus] = useState(uploadJob.status);
  const [jobProgress, setJobProgress] = useState(uploadJob.progress);

  const queryClient = useQueryClient();

  useEffect(() => {
    if (jobStatus === "completed") {
      queryClient.invalidateQueries(["uploads", uploadJob.artistId]);
      queryClient.invalidateQueries(["pendingUploads", uploadJob.artistId]);
    }
  });

  useEffect(() => {
    const eventSource = getPendingUploadJobProgressStream(uploadJob.id);
    eventSource.onopen = (event) => {
      // console.log('event', event)
    };
    eventSource.onmessage = (event) => {
      // console.log('event', event)
      const data = JSON.parse(event.data);
      if (data.status) {
        setJobStatus(data.status);
      }
      if (data.progress) {
        setJobProgress(data.progress);
      }

      if (data.status && data.status === "completed") {
        eventSource.close();
      }
    };

    eventSource.onerror = (error) => {
      console.error("EventSource failed:", error);
      eventSource.close();
    };

    // Clean up event source when component unmounts
    return () => {
      eventSource.close();
    };
  }, [uploadJob.id]);

  return (
    <Box
      onClick={() => openUploadDetail(uploadJob)}
      sx={{ position: "relative", mb: [3, 3] }}
    >
      <AspectRatio
        ratio={1 / 1}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        // @ts-ignore
        sx={{ ...UploadItemStyles }}
      ></AspectRatio>
      <Flex
        sx={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box pt={3}>
          <Text
            as="div"
            onClick={() => openUploadDetail(uploadJob)}
            // @ts-ignore
            sx={UploadItemTitleStyles}
          >
            {uploadJob.trackTitle}
          </Text>
          <Text as="div" sx={{ fontSize: [3, 3], color: "text4" }}>
            {jobProgress !== 100 ? `${jobProgress}% complete` : null}
          </Text>
        </Box>
      </Flex>
    </Box>
  );
};

export default PendingUploadItem;
