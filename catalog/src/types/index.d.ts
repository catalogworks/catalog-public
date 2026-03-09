type ContractInfo = {
  name: string;
  handle: string;
  description: string;
  id_mainnet: string;
  id_rinkeby: string;
};

type UserDetail = {
  handle: string;
  id: string;
  name: string;
  picture_uri?: string;
};

type UserDetails = {
  [id: string]: UserDetail;
};

type FormChangeData = {
  target: {
    value?: string | number;
    name?: string;
  };
};

type GenericErrorType = {
  type: string;
  message: string;
};

type Artwork = {
  info: {
    mimeType: string;
    uri: string;
  };
  isNft: boolean;
  nft: any;
};

type Project = {
  artwork: Artwork;
  notes: string;
  title: string;
};

type MetadataBody = {
  artist: string;
  artwork: Artwork;
  duration: number;
  mimeType: string;
  notes: string;
  project: Project;
  title: string;
  trackNumber: number;
  version: string;
  visualizer: any;
};

type MetadataOrigin = {
  algorithm: string;
  encoding: string;
  signature: string;
  publicKey: string;
};

type Metadata = {
  body: MetadataBody;
  origin: MetadataOrigin;
};

type Setters<T> = {
  [id: string]: Dispatch<SetStateAction<T>>;
};

type CustomError = Error & {
  code: string;
};
