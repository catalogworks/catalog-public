import { Image } from "theme-ui";

type ConnectorLogoProps = {
  connectorName?: string;
};

const ConnectorLogo = ({ connectorName }: ConnectorLogoProps) => {
  return connectorName === "Rainbow" ? (
    <Image
      src="/assets/icons/wallets/Rainbow.png"
      alt="Rainbow"
      width={24}
      height={24}
      mr="auto"
    />
  ) : (
    <Image
      src={`/assets/icons/wallets/${connectorName}.svg`}
      alt={connectorName}
      mr="auto"
    />
  );
};

export default ConnectorLogo;
