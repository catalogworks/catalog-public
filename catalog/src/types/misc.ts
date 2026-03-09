export interface Styles {
  [key: string]: string | number | object;
}

export type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends (infer U)[]
    ? RecursivePartial<U>[]
    : T[P] extends object
      ? RecursivePartial<T[P]>
      : T[P];
};

export type ModalDispatch = React.Dispatch<{
  type: string;
  payload?: { title: string };
}>;
