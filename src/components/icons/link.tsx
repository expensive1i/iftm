import { IconBase, type IconProps } from "./icon-base";

/** Link: two soft chain loops. */
export function LinkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10.3 13.7a3.6 3.6 0 0 0 5.1 0l2.9-2.9a3.6 3.6 0 0 0-5.1-5.1l-1 1" />
      <path d="M13.7 10.3a3.6 3.6 0 0 0-5.1 0l-2.9 2.9a3.6 3.6 0 0 0 5.1 5.1l1-1" />
    </IconBase>
  );
}
