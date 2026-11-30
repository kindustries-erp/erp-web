export enum V2TopProgressBarTone {
  PRIMARY = "primary",
  CONTRAST = "contrast",
}

export interface V2TopProgressBarProps {
  visible?: boolean;
  tone?: V2TopProgressBarTone;
  className?: string;
}
