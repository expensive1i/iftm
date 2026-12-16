import { IconBase, type IconProps } from "./icon-base";

/**
 * A tick on its own (for inside small circles, checkboxes and menus).
 * `draw` makes the tick draw itself in (see .ftm-tick-draw).
 */
export function CheckIcon({ draw, ...props }: IconProps & { draw?: boolean }) {
  return (
    <IconBase strokeWidth={3} {...props}>
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        className={draw ? "ftm-tick-draw" : undefined}
        pathLength={draw ? 1 : undefined}
      />
    </IconBase>
  );
}
