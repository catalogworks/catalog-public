// Components
import { Grid, Link, Text } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";

type ApproveContractProps = {
  bodyText: string;
  buttonText: string;
  awaitingText: string;
  loadingText: string;
  awaitingSignature: boolean;
  approving: boolean;
  handleApprove: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
};

const ApproveContract = ({
  bodyText,
  buttonText,
  awaitingText,
  loadingText,
  awaitingSignature,
  approving,
  handleApprove,
}: ApproveContractProps) => {
  return (
    <Grid sx={{ width: "100%" }}>
      <Text as="div">{bodyText}</Text>
      <Text as="div" sx={{ color: "text3", mb: 3 }}>
        Learn more about approvals{" "}
        <Link
          variant="secondary"
          sx={{ color: "text3" }}
          href="https://www.notion.so/catalogworks/What-does-it-mean-to-approve-a-token-contract-bfd388b69e644fb2931d40a618f0d552"
          target="_blank"
        >
          here
        </Link>
        .
      </Text>
      <StyledActionButton
        autoFocus={true}
        defaultText={buttonText}
        loadingText={awaitingSignature ? awaitingText : loadingText}
        actionLoading={approving || awaitingSignature}
        disabled={approving}
        onClick={handleApprove}
      />
    </Grid>
  );
};

export default ApproveContract;
