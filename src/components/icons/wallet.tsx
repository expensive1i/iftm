import { IconBase, type IconProps, knock, solid } from "./icon-base";

/** Budgets and spending: a soft wallet with a clasp. */
export function WalletIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M4 8.5C4 6.6 5.6 5 7.5 5h9C18.4 5 20 6.6 20 8.5v7c0 1.9-1.6 3.5-3.5 3.5h-9C5.6 19 4 17.4 4 15.5Z"
        fill={solid(active)}
      />
      <path d="M20 10h-3.5a2 2 0 0 0 0 4H20M4.5 8.5h7" stroke={knock(active)} />
    </IconBase>
  );
}
