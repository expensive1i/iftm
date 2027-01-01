import { IconBase, type IconProps, solid, knock } from "./icon-base";

/** Near me: a map pin with a rounded tip and a hollow centre. */
export function NearMeIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M12 20.9c-.4 0-.8-.2-1.1-.5C8.6 18 5.2 14.2 5.2 10a6.8 6.8 0 0 1 13.6 0c0 4.2-3.4 8-5.7 10.4-.3.3-.7.5-1.1.5Z"
        fill={solid(active)}
      />
      <circle
        cx="12"
        cy="10"
        r="2.4"
        fill={active ? "var(--icon-knock, #fff)" : "none"}
        stroke={knock(active)}
      />
    </IconBase>
  );
}
