import { IconBase, type IconProps, solid } from "./icon-base";

/** Campaigns: a rounded megaphone with two sound waves. */
export function CampaignsIcon({ active, ...props }: IconProps) {
  return (
    <IconBase active={active} {...props}>
      <path
        d="M3.8 10.5c0-1 .8-1.8 1.8-1.8h1.3l5.5-3.7c.9-.6 2 0 2 1v12c0 1-1.1 1.6-2 1l-5.5-3.7H5.6c-1 0-1.8-.8-1.8-1.8Z"
        fill={solid(active)}
      />
      <path d="M7.6 15.6 8.5 19c.2.6.7 1 1.3 1" />
      <path d="M17.6 9.6a3.4 3.4 0 0 1 0 4.8" />
      <path d="M19.9 7.3a6.7 6.7 0 0 1 0 9.4" />
    </IconBase>
  );
}
