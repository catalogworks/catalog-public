import { Tracks } from "@/types/__generated__/hasura/types";
import { ModalDispatch, RecursivePartial } from "./misc";

export type AddToPlaylistModalProps = {
  track: RecursivePartial<Tracks>;
  userId: string;
  dispatch?: ModalDispatch;
  resetModalFromPlayer?: () => void;
};
