import axios from "axios";
import fileDownload from "js-file-download";
import { getFormatFromMimeType } from "./upload";
import { getIpfsUri } from "./ipfs";

const downloadBlob = (url, filename, setDownloading) => {
  axios
    .get(url, {
      responseType: "blob",
    })
    .then((res) => {
      fileDownload(res.data, filename);
      setDownloading(false);
    });
};

export const downloadAudioFile = async (track, setDownloading) => {
  const metadata = await downloadJSON(getIpfsUri(track.ipfs_hash_metadata));
  const data = metadata.body || metadata;
  const fileExt = getFormatFromMimeType(data.mimeType);
  const fileURI = getIpfsUri(track.ipfs_hash_audio);
  const fileName = `${data.artist} - ${data.title}${fileExt}`;
  return downloadBlob(fileURI, fileName, setDownloading);
};

const downloadJSON = async (url) => {
  const { data } = await axios.get(url, {
    // @ts-ignore
    responseType: "application/json",
  });
  return data;
};
