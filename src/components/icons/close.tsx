import { IconBase, type IconProps } from "./icon-base";

/** Close / remove: a soft ×. */
export function CloseIcon(props: IconProps) {
  return (
    <IconBase strokeWidth={2} {...props}>
      <path d="M7 7l10 10M17 7 7 17" />
    </IconBase>
  );
}
