import { IconBase, type IconProps } from "./icon-base";

/** All read: a soft double tick. */
export function DoubleCheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m3.5 12.6 3.3 3.3c.3.3.7.3 1 0l7.4-7.6" />
      <path d="m12.2 15.4.5.5c.3.3.7.3 1 0l7.4-7.6" />
    </IconBase>
  );
}
