import { IconBase, type IconProps } from "./icon-base";

/** Search: a soft magnifying glass. */
export function SearchIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="6.4" />
      <path d="m15.8 15.8 3.6 3.6" />
    </IconBase>
  );
}
