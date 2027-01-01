import { IconBase, type IconProps } from "./icon-base";

/** Report: a soft flag on a pole. */
export function FlagIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5.5 21V4.5" />
      <path d="M5.5 4.5c2.6-1.4 5-1.4 7 0s4.4 1.4 7 0v9c-2.6 1.4-5 1.4-7 0s-4.4-1.4-7 0" />
    </IconBase>
  );
}
