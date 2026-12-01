import { IconBase, type IconProps } from "./icon-base";

/** Plus, for "New campaign". */
export function PlusIcon(props: IconProps) {
  return (
    <IconBase {...props} strokeWidth={2}>
      <path d="M12 5.5v13M5.5 12h13" />
    </IconBase>
  );
}
