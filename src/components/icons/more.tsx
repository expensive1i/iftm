import { IconBase, type IconProps } from "./icon-base";

/** More: three soft dots in a row. */
export function MoreIcon(props: IconProps) {
  return (
    <IconBase {...props} fill="currentColor" stroke="none">
      <circle cx="6" cy="12" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="18" cy="12" r="1.7" />
    </IconBase>
  );
}
