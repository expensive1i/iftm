import { IconBase, type IconProps, knock } from "./icon-base";

/** Settings: two soft sliders, each with a round knob. */
export function SettingsIcon({ active, ...props }: IconProps) {
  const knob = active ? "currentColor" : "var(--card, #fff)";
  return (
    <IconBase active={active} {...props}>
      <path d="M4.5 7.5h15M4.5 16.5h15" />
      <circle cx="9" cy="7.5" r="2.5" fill={knob} />
      <circle cx="15" cy="16.5" r="2.5" fill={knob} />
      {active && <path d="M9 7.5h.01M15 16.5h.01" stroke={knock(active)} />}
    </IconBase>
  );
}
