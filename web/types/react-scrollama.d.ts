declare module "react-scrollama" {
  import type { ReactElement, ReactNode } from "react";
  type CallbackArg<T> = { data: T; direction: "up" | "down"; entry: IntersectionObserverEntry };
  export function Scrollama<T = unknown>(props: {
    children: ReactNode;
    offset?: number | string;
    debug?: boolean;
    threshold?: number;
    onStepEnter?: (arg: CallbackArg<T>) => void;
    onStepExit?: (arg: CallbackArg<T>) => void;
    onStepProgress?: (arg: CallbackArg<T> & { progress: number }) => void;
  }): ReactElement;
  export function Step<T = unknown>(props: { data?: T; children: ReactElement }): ReactElement;
}
