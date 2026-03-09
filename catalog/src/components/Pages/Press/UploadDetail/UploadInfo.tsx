import { Flex, Heading } from "theme-ui";

interface UploadInfoProps {
  children: React.ReactNode;
}
const UploadInfo = ({ children }: UploadInfoProps) => {
  return (
    <Flex
      sx={{
        flexDirection: "column",
        width: "100%",
      }}
    >
      <Heading
        sx={{
          fontSize: [5, 5],
          marginBottom: 4,
        }}
      >
        Upload Info
      </Heading>
      <Flex
        sx={{
          variant: "boxes.default",
          flexDirection: "column",
          px: [4, 5],
          py: 5,
        }}
      >
        {children}
      </Flex>
    </Flex>
  );
};

export default UploadInfo;
