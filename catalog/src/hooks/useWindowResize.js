import { useEffect, useState } from "react";

// TODO - fix this hook
export default function useWindowSize(cb = null) {
  const [w, setW] = useState(null);
  const [h, setH] = useState(null);

  useEffect(() => {
    function updateSizeWithCallback() {
      if (cb) {
        cb(window.innerWidth, window.innerHeight);
      }
      setW(window.innerWidth);
      setH(window.innerHeight);
    }
    window.addEventListener("resize", updateSizeWithCallback);
    return () => window.removeEventListener("resize", updateSizeWithCallback);
  }, []);

  return [w, h];
}
