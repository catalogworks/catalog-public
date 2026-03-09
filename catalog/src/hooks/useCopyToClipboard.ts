import { useEffect, useState } from "react";

const useCopyToClipboard = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      setTimeout(() => {
        setCopied(false);
      }, 2222);
    }
  }, [copied]);

  return { copied, setCopied };
};

export default useCopyToClipboard;
