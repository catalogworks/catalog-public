import { useEffect, useState } from "react";
import { Box, Flex, Image, IconButton } from "theme-ui";
import { ZI_WIND_DOWN_BANNER } from "@/constants/zIndex";

const STORAGE_KEY = "wind_down_banner_dismissed";

const WindDownBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== "true") {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // localStorage may be unavailable in private browsing
    }
    setVisible(false);
  };

  return (
    <Flex
      sx={{
        position: "fixed",
        zIndex: ZI_WIND_DOWN_BANNER,
        height: "82px",
        overflow: "clip",
        borderRadius: "16px",
        border: "1px solid",
        borderColor: "border1",
        bg: "#181818",
        alignItems: "center",
        gap: "20px",
        px: "22px",
        top: "57px",
        left: ["8px", "auto"],
        right: ["8px", "18px"],
        width: ["auto", "422px"],
      }}
    >
      <Image
        src="/assets/icons/logo.svg"
        alt="Catalog logo"
        sx={{ width: 32, height: 32, flexShrink: 0 }}
      />

      <Box
        sx={{
          display: "flex",
          minWidth: 0,
          flexDirection: "column",
          fontFamily: "body",
          fontSize: 2,
        }}
      >
        <Box as="p" sx={{ color: "white", m: 0 }}>
          Catalog is winding down
        </Box>
        <a
          href="https://fin.catalog.works"
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            color: "#f6f8a9",
            textDecoration: "none",
            transition: "opacity 0.2s",
            fontSize: "inherit",
            "&:hover": {
              opacity: 0.8,
            },
          }}
        >
          <span sx={{ textDecoration: "underline" }}>
            Read the announcement
          </span>
          {"\u00A0\u2192"}
        </a>
      </Box>

      <IconButton
        onClick={dismiss}
        aria-label="Dismiss banner"
        sx={{
          position: "absolute",
          right: "16px",
          top: "50%",
          transform: "translateY(-50%)",
          borderRadius: "round",
          transition: "transform 6s ease-in",
          willChange: "transform",
          "&:hover": {
            transform: "rotate(3600deg) translateY(-50%)",
            transition: "transform 30s ease-in",
          },
          "&:focus": {
            outline: "none",
          },
        }}
      >
        <Box
          sx={{
            opacity: 0.7,
            transition: "opacity 0.2s",
            display: "flex",
            "&:hover": {
              opacity: 1,
            },
          }}
        >
          <Image
            src="/assets/icons/misc/close.svg"
            alt="Close"
            sx={{ width: 24, height: 24 }}
          />
          <Box
            as="span"
            sx={{
              position: "absolute",
              width: "1px",
              height: "1px",
              p: 0,
              m: "-1px",
              overflow: "hidden",
              clip: "rect(0, 0, 0, 0)",
              whiteSpace: "nowrap",
              border: 0,
            }}
          >
            Close
          </Box>
        </Box>
      </IconButton>
    </Flex>
  );
};

export default WindDownBanner;
