import { IconBase, type IconProps } from "./icon-base";

/** Edit: a soft pencil writing on a line. */
export function EditIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M14.6 5.4 18.6 9.4" />
      <path d="M16.3 3.7a2.4 2.4 0 0 1 3.4 0l.6.6a2.4 2.4 0 0 1 0 3.4L9.6 18.4 4.8 19.2l.8-4.8z" />
      <path d="M13.5 20h6" />
    </IconBase>
  );
}
