import { IconBase, type IconProps } from "./icon-base";

/** Menu: three soft lines, the middle one shorter. */
export function MenuIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4.5 7h15M4.5 12h10M4.5 17h15" />
    </IconBase>
  );
}
