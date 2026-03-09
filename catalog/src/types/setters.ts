import { Dispatch, SetStateAction } from "react";

export type Setters = {
  setAwaitingSig: Dispatch<SetStateAction<boolean>>;
  setAwaitingTx: Dispatch<SetStateAction<boolean>>;
  setTxHash: Dispatch<SetStateAction<string>>;
  setTxSuccess: Dispatch<SetStateAction<boolean>>;
  setTxError: Dispatch<SetStateAction<CustomError>>;
  refetch: () => void;
};
