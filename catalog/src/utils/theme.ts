// eslint-disable-next-line import/no-anonymous-default-export
export default {
  breakpoints: ["650px", "1000px", "1500px"],
  layouts: {
    xs: {
      mx: "auto",
      px: [4, 6, 7, 7],
      maxWidth: "xSmall",
    },
    sm: {
      mx: "auto",
      px: [4, 6, 7, 7],
      maxWidth: "widthSmall",
    },
    lg: {
      mx: "auto",
      px: [4, 6, 7, 8],
      maxWidth: "widthLarge",
    },
  },
  sizes: {
    xSmall: 800,
    widthSmall: 1350,
    widthLarge: 1650,
    widthFull: "100%",
  },
  space: [0, 4, 8, 12, 16, 24, 32, 64, 128, 256],
  fontSizes: [12, 14, 16, 18, 20, 24, 32, 48, 64, 96],
  fonts: {
    body: "Roobert, sans-serif",
    heading: "Roobert, sans-serif",
    monospace: "attribute-mono, sans-serif",
    logo: "plantin, sans-serif",
  },
  fontWeights: {
    book: 100,
    body: 500,
    heading: 600,
    bold: 600,
  },
  lineHeights: {
    body: 1.5,
    heading: 2.0,
  },
  radii: {
    none: 0,
    xs: 2,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 24,
    round: 1000,
  },
  colors: {
    background: "#111111",
    primaryText: "#FFFFFF",
    text: "#F2F2F2",
    text2: "#CDCDCD",
    text3: "#ABABAB",
    text4: "#5A5A5A",
    surface1: "#161616",
    surface2: "#1b1b1b",
    surface3: "#242424",
    surface4: "#383838",
    border1: "#262626",
    border2: "#333333",
    border3: "#4B4B4B",
    border4: "#414141",
    primary: "#FFC061",
    red: "#FF6466",
    redMuted: "#B3494B",
    redDark: "#301D1D",
    green: "#A7FF88",
    greenDark: "#262F22",
    purple: "#A792C9",
    purpleMuted: "#6F6185",
    purpleDark: "#2D2735",
    backgroundDark: "#0c0c0c",

    iconButtonHoverBg: "#FFFFFF33",
  },
  text: {
    default: {
      color: "text",
      fontFamily: "body",
      lineHeight: "body",
      fontVariationSettings: `'wght' 300`,
      fontSize: 3,
      "&::selection": {
        color: "black",
        backgroundColor: "text",
      },
    },
    defaultWithEllipsis: {
      color: "text",
      fontFamily: "body",
      lineHeight: "body",
      fontVariationSettings: `'wght' 300`,
      fontSize: 3,
      "&::selection": {
        color: "black",
        backgroundColor: "text",
      },
      textOverflow: "ellipsis",
      overflow: "hidden",
      whiteSpace: "nowrap",
    },
    heading: {
      color: "text",
      fontFamily: "heading",
      lineHeight: "heading",
      fontVariationSettings: `'wght' 500`,
      letterSpacing: "0.025em",
      fontSize: [4, 4],
      "&::selection": {
        color: "black",
        backgroundColor: "text",
      },
    },
    headingSecondary: {
      color: "text",
      fontFamily: "heading",
      lineHeight: "heading",
      fontVariationSettings: `'wght' 500`,
      letterSpacing: "0.025em",
      fontSize: [3, 3],
      "&::selection": {
        color: "black",
        backgroundColor: "text",
      },
    },
    headingThree: {
      fontSize: [2, 3],
      fontWeight: "book",
      color: "text3",
      mb: 1,
      "&::selection": {
        color: "black",
        backgroundColor: "text",
      },
    },
    navOn: {
      variant: "text.heading",
      cursor: "pointer",
      borderColor: "text",
      fontWeight: "600",
      fontSize: [4, 4],
      "&:hover": {
        color: "text",
      },
    },
    navOff: {
      variant: "text.heading",
      cursor: "pointer",
      color: "text3",
      fontSize: [4, 4],
      fontWeight: "600",
      "&:hover": {
        color: "text",
      },
    },
    connect: {
      background: "-webkit-linear-gradient(#7EFF69, #2C8a5d)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      border: "none",
      fontSize: [1, 1],
      userSelect: "none",
    },
    logo: {
      fontFamily: "logo",
      fontSize: [3, "19px"],
    },
    termsText: {
      mt: 7,
      fontSize: 2,
    },
    termsHeading: {
      lineHeight: "150%",
      fontVariationSettings: `'wght' 500`,
      mb: 4,
    },
    smallCaps: {
      fontFamily: "heading",
      fontSize: 0,
      textAlign: "left",
      letterSpacing: "0.1em",
      verticalAlign: "top",
      lineHeight: "16px",
      fontVariationSettings: `'wght' 400`,
      color: "text2",
      "&::selection": {
        color: "black",
        backgroundColor: "text",
      },
    },
  },
  boxes: {
    default: {
      p: 6,
      bg: "surface1",
      border: "2px solid",
      borderColor: "border1",
      borderRadius: "md",
      boxShadow:
        "rgba(12, 12, 12, 0.55) 0px 3px 6px -1px, rgba(0, 0, 0, 0.85) 0px 2px 3px -1px",
    },
    dropdown: {
      bg: "surface1",
      border: "2px solid",
      borderColor: "border1",
      borderRadius: "sm",
      flexDirection: "column",
      textAlign: "left",
      // alignItems: 'flex-start',
      userSelect: "none",
      boxShadow:
        "0 4.5px 3.6px rgba(0, 0, 0, 0.08), 0 12.5px 10px rgba(0, 0, 0, 0.18)",
    },
    dropdownItem: {
      pl: 4,
      pr: 6,
      height: ["80px", "56px"],
      width: "100%",
      cursor: "pointer",
      alignItems: "center",
      fontSize: [6, 3],
      fontFamily: "body",
      fontVariationSettings: `'wght' 400`,
      color: ["text", "text2"],
      textAlign: "left",
      "&:hover": {
        color: "text",
        bg: "surface2",
      },
    },
    dropdownSearchResult: {
      px: [4, 5],
      py: 4,
      cursor: "pointer",
      width: "100%",
      alignItems: "center",
      "&:hover": {
        bg: ["transparent", "surface3"],
      },
    },
  },
  buttons: {
    primary: {
      bg: "text",
      color: "background",
      fontSize: 3,
      fontFamily: "body",
      fontVariationSettings: `'wght' 500`,
      width: "100%",
      height: "56px",
      cursor: "pointer",
      borderRadius: "md",
      transition: "0.1s",
      lineHeight: "1.8em",
      "&:hover:enabled": {
        transform: "scale(1.01)",
      },
      "&:active:enabled": {
        transform: "scale(0.99)",
      },
      "&:focus": {
        outline: "none",
      },
      "&:disabled": {
        opacity: 0.5,
        cursor: "not-allowed",
      },
    },
    secondary: {
      variant: "buttons.primary",
      bg: "transparent",
      color: "text",
      fontVariationSettings: `'wght' 400`,
      borderColor: "border3",
      border: "2px solid",
      opacity: 0.8,
      "&:disabled": {
        color: "text3",
        borderColor: "border1",
        cursor: "not-allowed",
        bg: "surface2",
      },
    },
    tertiary: {
      variant: "buttons.primary",
      bg: "surface1",
      p: 0,
      border: "1px solid",
      borderColor: "border1",
      verticalAlign: "middle",
      "&:hover:enabled": {
        borderColor: "border4",
      },
      "&:active:enabled": {
        bg: "surface2",
        borderColor: "border4",
      },
    },
    primarySmall: {
      bg: "text",
      color: "background",
      fontSize: 1,
      fontFamily: "body",
      // fontWeight: '300',
      fontVariationSettings: `'wght' 400`,
      cursor: "pointer",
      height: "30px",
      py: 0,
      borderRadius: "sm",
      userSelect: "none",
      transition: "0.1s",
      "&:hover:enabled": {
        transform: "scale(1.02)",
      },
      "&:active:enabled": {
        transform: "scale(0.98)",
      },
      "&:focus": {
        outline: "none",
      },
      "&:disabled": {
        opacity: 0.5,
        cursor: "not-allowed",
      },
    },
    secondarySmall: {
      bg: "transparent",
      color: "text",
      fontSize: 1,
      fontFamily: "body",
      fontVariationSettings: `'wght' 300`,
      cursor: "pointer",
      height: "30px",
      py: 0,
      userSelect: "none",
      border: "1px solid",
      borderRadius: "sm",
      transition: "0.1s",
      "&:hover:enabled": {
        transform: "scale(1.02)",
      },
      "&:active:enabled": {
        transform: "scale(0.98)",
      },
      "&:focus": {
        outline: "none",
      },
      "&:disabled": {
        opacity: 0.5,
        cursor: "not-allowed",
      },
    },
    redSecondarySmall: {
      variant: "buttons.secondarySmall",
      color: "red",
    },
    yellowSecondarySmall: {
      variant: "buttons.secondarySmall",
      color: "primary",
    },
    purpleSecondarySmall: {
      variant: "buttons.secondarySmall",
      color: "purple",
    },
    switchActive: {
      variant: "buttons.primary",
      bg: "border3",
      color: "text",
      fontVariationSettings: `'wght' 400`,
      // pointerEvents: 'none',
      cursor: "pointer",
      "&:hover:enabled": {
        transform: "scale(1)",
      },
      "&:active:enabled": {
        transform: "scale(1)",
      },
      "&:disabled": {
        color: "text3",
        borderColor: "border1",
        cursor: "not-allowed",
        bg: "surface2",
      },
    },
    switchInactive: {
      variant: "buttons.primary",
      bg: "surface3",
      color: "text3",
      // opacity: 0.5,
      fontVariationSettings: `'wght' 400`,
      "&:hover:enabled": {
        filter: "brightness(1.4)",
        transform: "scale(1)",
      },
      "&:active:enabled": {
        transform: "scale(1)",
      },
      "&:disabled": {
        color: "text3",
        borderColor: "border1",
        cursor: "not-allowed",
        bg: "surface2",
      },
    },
    remove: {
      variant: "buttons.secondary",
      width: "100%",
      color: "red",
      borderColor: "red",
      transition: "0.1s",
      "&:focus": {
        outline: "none",
      },
      "&:disabled": {
        borderColor: "border1",
        cursor: "not-allowed",
        bg: "surface2",
      },
    },
    textButton: {
      bg: "transparent",
      border: "none",
      cursor: "pointer",
      fontFamily: "body",
      opacity: 1,
      verticalAlign: "middle",
      p: 0,
      "&:hover:enabled": {
        filter: "brightness(1.5)",
      },
      "&:active": {
        filter: "brightness(1.5)",
        opacity: 0.8,
      },
      "&:disabled": {
        opacity: 0.5,
        cursor: "not-allowed",
      },
      "&:focus": {
        outline: "none",
      },
    },
    icon: {
      cursor: "pointer",
    },
    bigNav: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      bg: "background",
      border: "2px solid",
      borderColor: "border1",
      borderRadius: "sm",
      backgroundColor: "surface1",
      py: 6,
      width: "400px",
      fontSize: 4,
      fontWeight: "200",
      fontFamily: "body",
      cursor: "pointer",
      "&:disabled": {
        opacity: 0.5,
      },
      "&:hover:enabled": {
        borderColor: "border4",
      },
      "&:active:enabled": {
        bg: "surface2",
        borderColor: "border4",
      },
    },
  },
  shadows: {
    shadowOne: {
      boxShadow:
        "0 4.5px 3.6px rgba(0, 0, 0, 0.045), 0 12.5px 10px rgba(0, 0, 0, 0.065), 0 30.1px 24.1px rgba(0, 0, 0, 0.085), 0 100px 80px rgba(0, 0, 0, 0.13)",
    },
    shadowTwo: {
      boxShadow:
        "0 -4.5px 3.6px rgba(0, 0, 0, 0.045), 0 -12.5px 10px rgba(0, 0, 0, 0.065), 0 -30.1px 24.1px rgba(0, 0, 0, 0.085), 0 -100px 80px rgba(0, 0, 0, 0.13)",
    },
    shadowRed: {
      boxShadow: "0px 40px rgba(255, 255, 255, 0.9)",
    },
  },
  hovers: {
    hoverOne: {
      opacity: 0.65,
      "&:hover": {
        opacity: 1,
      },
    },
    hoverTwo: {
      opacity: 0.25,
      "&:hover": {
        opacity: 1,
      },
    },
  },
  links: {
    secondary: {
      color: "text",
      cursor: "pointer",
      "&:hover": {
        color: "text3",
      },
    },
    profileLink: {
      opacity: 0.8,
      transition: "0.2s",
      "&:hover": {
        opacity: 1,
        transform: "translateY(-4px)",
      },
      "&:active": {
        opacity: 0.6,
        transform: "translateY(-4px)",
      },
      "&::selection": {
        color: "black",
        backgroundColor: "text3",
      },
    },
    bigButton: {
      m: 2,
      textDecoration: "none",
      "&:hover": {
        color: "text",
      },
    },
  },
  forms: {
    label: {
      fontSize: 2,
      color: "text",
      mt: 4,
      mr: 0,
      width: "auto",
      fontVariationSettings: `'wght' 500`,
    },
    caption: {
      fontSize: 1,
      color: "text3",
    },
    checkbox: {
      mr: "0px",
      cursor: "pointer",
    },
    error: {
      fontSize: 1,
      color: "red",
    },
    input: {
      variant: "text.default",
      border: "2px solid",
      borderColor: "border1",
      borderRadius: "md",
      fontSize: 3,
      height: "56px",
      my: 2,
      pl: 4,
      "&:focus": {
        outline: "none",
        borderColor: "purpleMuted",
      },
      "&:disabled": {
        cursor: "not-allowed",
      },
    },
    search: {
      variant: "text.default",
      border: "none",
      fontSize: 3,
      fontFamily: "heading",
      fontWeight: "book",
      p: 0,
      height: "48px",
      width: "100%",
      "&:focus": {
        outline: "none",
        color: "text",
      },
    },
    select: {
      variant: "text.default",
      border: "2px solid",
      borderColor: "border1",
      cursor: "pointer",
      fontSize: 3,
      flexShrink: 1,
      height: "56px",
      width: "115px",
      ml: 2,
      pl: 3,
      borderRadius: "md",
      "&:focus": {
        outline: "none",
        borderColor: "purpleMuted",
      },
      "&:disabled": {
        cursor: "not-allowed",
        opacity: 0.8,
        backgroundColor: "surface1",
      },
      "&::after": {
        content: '""',
        position: "absolute",
        right: 4,
        width: "0.7em",
        height: "0.4em",
        backgroundColor: "white",
        clipPath: "polygon(100% 0%, 0 0%, 50% 100%)",
        alignSelf: "center",
      },
    },
    switch: {
      backgroundColor: "background",
      border: "2px solid",
      height: "32px",
      width: "56px",
      borderColor: "border3",
      mr: 0,
      "& > div": {
        backgroundColor: "border3",
        height: "24px",
        width: "24px",
      },
      "input: checked ~ &": {
        backgroundColor: "surface3",
        borderColor: "text3",
        "& > div": {
          backgroundColor: "text",
        },
      },
    },
    textarea: {
      variant: "forms.input",
      height: "auto",
    },
  },
  grids: {
    button: {
      bg: "surface2",
      color: "text",
      fontSize: 0,
      border: "1px solid",
      borderColor: "border1",
      placeItems: "center",
      cursor: "pointer",
      "&:hover": {
        bg: "surface3",
      },
    },
    fullscreen: {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",
      placeItems: "center",
    },
  },
  messages: {
    default: {
      pl: 2,
      my: 4,
      bg: "surface1",
      color: "text3",
      border: "1px solid",
      borderColor: "border2",
      borderRadius: "md",
      height: "48px",
      alignSelf: "start",
      lineHeight: "1.4",
      fontWeight: "400",
    },
    status: {
      variant: "messages.default",
      pl: 3,
      bg: "background",
      border: "2px solid",
    },
    error: {
      variant: "messages.status",
      color: "red",
      borderColor: "red",
      textOverflow: "ellipsis",
      whiteSpace: "wrap",
    },
    success: {
      variant: "messages.status",
      color: "green",
      borderColor: "green",
    },
  },
  images: {
    recordHistoryIcon: {
      borderRadius: "round",
      border: "1px solid",
      borderColor: "border1",
      minWidth: 24,
      flexShrink: 0,
      mr: [4, 5],
      mt: [1, 0],
    },
    recordHistoryIconSquid: {
      borderRadius: "round",
      border: "1px solid",
      borderColor: "border1",
      backgroundColor: "surface3",
      flexShrink: 0,
      p: "7px",
      mr: [4, 5],
      mt: [1, 0],
    },
  },
  //WIP modal (ignore for now)
  modal: {
    mobile: {
      width: "100vw",
      position: "absolute",
      bottom: 0,
      mb: 0,
      borderTopLeftRadius: "roundish",
      borderTopRightRadius: "roundish",
      border: "1px solid #D4D9E1",
      px: 3,
      py: 4,
    },
    desktop: {
      borderRadius: "8px",
      boxShadow: "0px 10px 50px hsla(0, 0%, 0%, 0.33)",
      width: "50em",
    },
  },
  //HTML styles
  styles: {
    root: {
      variant: "text.default",
      bg: "background",
    },
    h1: {
      variant: "text.heading",
      fontSize: 5,
    },
    h2: {
      variant: "text.heading",
      fontSize: 4,
    },
    h3: {
      variant: "text.heading",
      fontSize: 3,
    },
    h4: {
      variant: "text.heading",
      fontSize: 2,
    },
    p: {
      variant: "text.default",
    },
    a: {
      color: "primary",
      textDecoration: "none",
      cursor: "pointer",
      fontSize: [2, 3],
      "&:hover": {
        opacity: 0.8,
      },
      "&:active": {
        opacity: 0.6,
      },
      "&::selection": {
        color: "black",
        backgroundColor: "text3",
      },
    },
    option: {
      direction: "rlt",
    },
    table: {
      width: "100%",
      borderCollapse: "separate",
      borderSpacing: 0,
    },
    tr: {
      py: 4,
      "&:hover": {
        borderColor: "#857898",
        backgroundColor: "black",
      },
    },
    th: {
      textAlign: "left",
      borderBottomStyle: "solid",
    },
    td: {
      textAlign: "left",
      borderBottomStyle: "solid",
    },
    img: {
      maxWidth: "100%",
      // height: 'auto',
      objectFit: "cover",
    },
    hr: {
      color: "border1",
    },
    spinner: {
      color: "white",
    },
  },
};
