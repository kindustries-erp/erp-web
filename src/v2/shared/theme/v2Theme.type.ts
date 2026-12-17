export enum V2ThemeEnum {
  SYSTEM = "system",
  DEFAULT = "default",
  SHELL = "shell",
  SHELL_LIGHT = "shell-light",
  SHELL_DARK = "shell-dark",
  CLASSIC = "classic",
  CLASSIC_LIGHT = "classic-light",
  CLASSIC_DARK = "classic-dark",
  MIDNIGHT = "midnight",
  MODERN_LIGHT = "modern-light",
  MODERN_DARK = "modern-dark",
}

export enum V2ThemeGroup {
  SYSTEM = "system",
  LIGHT = "light",
  DARK = "dark",
}

export type V2Theme = V2ThemeEnum | `${V2ThemeEnum}`;

export interface V2ThemeOption {
  id: V2ThemeEnum;
  name: string;
  nameEn: string;
  isDark: boolean;
  group: V2ThemeGroup;
}
