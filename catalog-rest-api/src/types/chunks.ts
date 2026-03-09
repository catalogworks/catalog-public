export interface FileChunksStore {
  [fileName: string]: Buffer[] | undefined;
}
