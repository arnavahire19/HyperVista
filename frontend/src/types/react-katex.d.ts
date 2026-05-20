declare module "react-katex" {
  import { ReactElement } from "react";

  export function InlineMath(props: { math: string; errorColor?: string }): ReactElement;
  export function BlockMath(props: { math: string; errorColor?: string }): ReactElement;
}

