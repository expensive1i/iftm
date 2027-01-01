import { IconBase, type IconProps } from "./icon-base";

/** Can look / show: a soft open eye. */
export function EyeIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M2.8 12c1.2-3.2 4.6-6.8 9.2-6.8s8 3.6 9.2 6.8c-1.2 3.2-4.6 6.8-9.2 6.8S4 15.2 2.8 12Z" />
      <circle cx="12" cy="12" r="2.7" />
    </IconBase>
  );
}
