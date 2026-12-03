import { IconBase, knock, solid, type IconProps } from "./icon-base";

/** Smart report: a page with lines and a small spark in its corner. */
export function SmartReportIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M13 3.5H8a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6"
        fill={solid(active)}
      />
      <path d="M8.8 12.5h5M8.8 16h6.4" stroke={knock(active)} />
      <path
        d="M18 2.8l.7 1.8 1.8.7-1.8.7L18 7.8l-.7-1.8-1.8-.7 1.8-.7z"
        fill="currentColor"
        strokeWidth={1.2}
      />
    </IconBase>
  );
}
