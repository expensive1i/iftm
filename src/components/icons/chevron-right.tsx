import { IconBase, type IconProps } from "./icon-base";

/** A soft chevron pointing right. */
export function ChevronRightIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m10 7.5 3.6 3.8c.4.4.4 1 0 1.4L10 16.5" />
    </IconBase>
  );
}
