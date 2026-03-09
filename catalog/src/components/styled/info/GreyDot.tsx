import Image from "next/image";
import { Flex } from "theme-ui";

const GreyDot = (px: number) => (
  <Flex
    sx={{
      px,
      placeItems: "center",
    }}
  >
    <Image
      draggable="false"
      alt="dot"
      width={5}
      height={5}
      src="/assets/other/greyDot.svg"
    />
  </Flex>
);

export default GreyDot;
