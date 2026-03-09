import { useEffect } from "react";

export function useTimeout(input, delay = 2000, callback) {
  useEffect(() => {
    if (input) {
      setTimeout(callback, delay);
    }
  }, [input]);
}
