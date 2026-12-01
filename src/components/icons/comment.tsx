import { IconBase, type IconProps, solid } from "./icon-base";

/** Comment: a round speech bubble with a soft tail. */
export function CommentIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M12 4.2c4.5 0 8 3.2 8 7.3s-3.5 7.3-8 7.3c-1 0-2-.2-2.9-.5l-3.2 1.4c-.6.3-1.3-.3-1.1-1l.7-2.6C4.6 14.8 4 13.2 4 11.5c0-4.1 3.5-7.3 8-7.3Z"
        fill={solid(active)}
      />
    </IconBase>
  );
}
