import { useEffect, useRef, useState } from "react";

interface UseArrowKeysControlProps {
  ref: React.RefObject<HTMLElement>;
  totalResults?: number; // useful for dynamic results
  resetFunction?: () => void;
}

const useArrowKeys = ({
  ref,
  totalResults,
  resetFunction,
}: UseArrowKeysControlProps) => {
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const navigableChildren = useRef<HTMLElement[]>([]);
  const filter = "data-skip-nav";

  useEffect(() => {
    if (ref.current) {
      navigableChildren.current = Array.from(
        ref.current.querySelectorAll(":scope > *"),
      ).flatMap((parentElement) => {
        if (parentElement instanceof HTMLElement) {
          return Array.from(parentElement.children).filter(
            (child): child is HTMLElement =>
              child instanceof HTMLElement &&
              child.getAttribute(filter) !== "true",
          );
        }
        return [];
      });
    }
  }, [ref, filter, totalResults]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!navigableChildren.current.length) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setCurrentIndex((prev) =>
            Math.min(prev + 1, navigableChildren.current.length - 1),
          );
          break;

        case "ArrowUp":
          e.preventDefault();
          setCurrentIndex((prev) => Math.max(prev - 1, 0));
          break;

        case "Enter":
          if (navigableChildren.current[currentIndex]) {
            e.preventDefault();

            const targetChildNode = navigableChildren.current[currentIndex]
              .firstElementChild as HTMLElement;

            if (targetChildNode) {
              targetChildNode.click();
            }

            resetFunction();
          }
          break;

        default:
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentIndex, ref, resetFunction]);

  return { currentIndex };
};

export default useArrowKeys;
