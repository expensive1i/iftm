import { IconBase, type IconProps } from "./icon-base";

/** Delete: a bin with a lid and two soft lines. */
export function TrashIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6.5h16" />
      <path d="M9.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.5" />
      <path d="M6 6.5l.8 11.6a2.5 2.5 0 0 0 2.5 2.4h5.4a2.5 2.5 0 0 0 2.5-2.4L18 6.5" />
      <path d="M10.2 10.5v6M13.8 10.5v6" />
    </IconBase>
  );
}
