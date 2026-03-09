export const DragAndDropTextStyles = {
  color: "text3",
  position: "absolute",
  cursor: "pointer",
  textAlign: "center",
  zIndex: 50,
};

export const UploadSuccessfulStyles = {
  position: "absolute",
  flexDirection: "column",
  alignItems: "center",
  cursor: "pointer",
};

export const UploadFileGridStyles = {
  position: "relative",
  placeItems: "center",
  bg: "surface2",
  height: "180px",
  width: "520px",
  borderRadius: "sm",
};

export const UploadFileInputStyles = {
  zIndex: 100,
  position: "absolute",
  top: "0",
  left: "0",
  height: "100%",
  textIndent: "-999em",
  margin: 0,
  cursor: "pointer",
  "&:focus": {
    borderColor: "border2",
  },
};
