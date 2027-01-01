import { IconBase, type IconProps } from "./icon-base";

/** Table view: three rows, each with a small square at the start. */
export function RowsIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="5" width="3" height="3" rx="1" />
      <rect x="4" y="10.5" width="3" height="3" rx="1" />
      <rect x="4" y="16" width="3" height="3" rx="1" />
      <path d="M10 6.5h10M10 12h10M10 17.5h10" />
    </IconBase>
  );
}
