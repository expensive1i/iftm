import { IconBase, type IconProps } from "./icon-base";

/** Download / export: a soft arrow into a tray. */
export function DownloadIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4.5v10M8 10.8l4 3.9 4-3.9" />
      <path d="M4.5 15v1.5c0 1.7 1.3 3 3 3h9c1.7 0 3-1.3 3-3V15" />
    </IconBase>
  );
}
