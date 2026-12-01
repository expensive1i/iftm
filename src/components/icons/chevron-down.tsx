import { IconBase, type IconProps } from "./icon-base";

/** A soft chevron pointing down. */
export function ChevronDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m7.5 10 3.8 3.6c.4.4 1 .4 1.4 0l3.8-3.6" />
    </IconBase>
  );
}
