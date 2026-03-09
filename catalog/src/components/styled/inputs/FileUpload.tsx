// TODO: image preview on drag + drop, w/ "x" (clear) in top-right

import { Grid } from "@theme-ui/components";

interface FileUploadProps {
  children: React.ReactNode;
  styles?: any;
}
const FileUpload = ({ children, styles }: FileUploadProps) => (
  <Grid
    sx={{
      position: "relative",
      placeItems: "center",
      bg: "surface2",
      // border: '2px solid',
      // borderColor: 'border2',
      borderRadius: "sm",
      height: "200px",
      my: 3,
      ...styles,
    }}
  >
    {children}
  </Grid>
);

export default FileUpload;
