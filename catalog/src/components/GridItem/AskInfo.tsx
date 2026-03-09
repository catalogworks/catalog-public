// Components
import { Text } from "theme-ui";
import { StyledInfoTag } from "./styles";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import {
  Squidward_V1_Ask,
  Squidward_V3_Ask,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

type AskInfoProps = {
  ask: RecursivePartial<Squidward_V1_Ask | Squidward_V3_Ask>;
};

const AskInfo = ({ ask }: AskInfoProps) => {
  const { amount, currency_address } = ask;
  const { currency } = useCurrency(currency_address);
  const formattedPrice = formatAmountWithSymbol(amount, currency);
  return (
    <StyledInfoTag>
      <Text as="div" sx={{ fontVariationSettings: `'wght' 450`, fontSize: 0 }}>
        <span sx={{ color: "text3", mr: 1 }}>Buy</span>
        &nbsp;{formattedPrice}
      </Text>
    </StyledInfoTag>
  );
};

export default AskInfo;
