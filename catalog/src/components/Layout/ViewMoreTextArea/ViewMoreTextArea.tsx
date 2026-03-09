import { Flex, Text } from "theme-ui";
import ViewMoreButton from "@/components/buttons/ViewMore/ViewMoreButton";
import { MutableRefObject, useEffect, useRef, useState } from "react";

type ViewMoreTextAreaProps = {
  text: string;
  linesThreshold?: number;
  styles?: object;
};

const lineHeight = 27; // fontSize * 'body' (theme.js)
const maskImage = `linear-gradient(to bottom, black 55% , transparent 98%)`;

const countLines = (textRef: MutableRefObject<any>) => {
  if (!textRef?.current) return null;
  const divHeight = textRef.current.offsetHeight;
  const numLines = divHeight / lineHeight;
  return numLines;
};

const ViewMoreTextArea = ({
  text,
  linesThreshold = 3,
  styles = null,
}: ViewMoreTextAreaProps) => {
  const [viewingMore, setViewingMore] = useState<boolean>(false);
  const [numLines, setNumLines] = useState<number>(null);
  const toggle = () => setViewingMore(!viewingMore);
  const oversized = numLines > linesThreshold;
  const clamp = oversized && !viewingMore;
  const textRef = useRef(null);

  useEffect(() => {
    if (textRef?.current) {
      setNumLines(countLines(textRef));
    }
  }, [textRef]);

  return (
    <Flex
      sx={{
        flexDirection: "column",
        ...styles,
      }}
    >
      <Text
        ref={textRef}
        as="div"
        sx={{
          display: clamp && "-webkit-box",
          WebkitLineClamp: clamp && linesThreshold,
          WebkitBoxOrient: clamp && "vertical",
          overflow: clamp && "hidden",
          webkitMaskImage: clamp && maskImage,
          maskImage: clamp && maskImage,
          overflowWrap: "break-word",
          fontSize: [2, 3],
        }}
      >
        {text}
      </Text>
      {oversized && (
        <ViewMoreButton viewingMore={viewingMore} toggle={toggle} />
      )}
    </Flex>
  );
};

export default ViewMoreTextArea;
