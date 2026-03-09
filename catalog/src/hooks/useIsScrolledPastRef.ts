import { RefObject, useEffect, useState } from "react";

const useIsScrollPastRef = (ref: RefObject<HTMLElement>) => {
  const [isScrolledPastRef, setScrolledPastRef] = useState(false);

  useEffect(() => {
    const getElemDistance = (elem: HTMLElement | null): number => {
      let location = 0;
      let element = elem;

      if (element) {
        do {
          location += element.offsetTop;
          element = element.offsetParent as HTMLElement | null;
        } while (element);
      }

      return location >= 0 ? location : 0;
    };

    const checkScroll = () => {
      if (window.scrollY > getElemDistance(ref.current)) {
        setScrolledPastRef(true);
      } else {
        setScrolledPastRef(false);
      }
    };

    window.addEventListener("scroll", checkScroll);

    // Check immediately in case the page is already scrolled
    checkScroll();

    // Cleanup
    return () => {
      window.removeEventListener("scroll", checkScroll);
    };
  }, [ref]);

  return isScrolledPastRef;
};

export default useIsScrollPastRef;
