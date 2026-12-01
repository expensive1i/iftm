import { IconBase, type IconProps, solid } from "./icon-base";

/** Like: a soft, rounded heart. */
export function HeartIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M12 19.6c-.3 0-.6-.1-.9-.3C7.6 16.9 4 13.9 4 9.8 4 7.2 5.9 5.2 8.3 5.2c1.5 0 2.8.8 3.7 2 .9-1.2 2.2-2 3.7-2 2.4 0 4.3 2 4.3 4.6 0 4.1-3.6 7.1-7.1 9.5-.3.2-.6.3-.9.3Z"
        fill={solid(active)}
      />
    </IconBase>
  );
}
