import { IconBase, type IconProps } from "./icon-base";

/** Not interested / hide: a soft eye with a line through it. */
export function EyeOffIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9.9 5.4A9.6 9.6 0 0 1 12 5.2c4.6 0 8 3.6 9.2 6.8a11 11 0 0 1-2.4 3.6" />
      <path d="M6.3 7.3A11.4 11.4 0 0 0 2.8 12c1.2 3.2 4.6 6.8 9.2 6.8 1.7 0 3.2-.5 4.5-1.2" />
      <path d="M10 10.2a2.7 2.7 0 0 0 3.8 3.8" />
      <path d="M4 4l16 16" />
    </IconBase>
  );
}
