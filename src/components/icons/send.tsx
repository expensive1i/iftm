import { IconBase, type IconProps } from "./icon-base";

/** Send: a soft arrow pointing up. */
export function SendIcon(props: IconProps) {
  return (
    <IconBase {...props} strokeWidth={2}>
      <path d="M12 18.5v-13M6.8 10.4l4.5-4.5c.4-.4 1-.4 1.4 0l4.5 4.5" />
    </IconBase>
  );
}
