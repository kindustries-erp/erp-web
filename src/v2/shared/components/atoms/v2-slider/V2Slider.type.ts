export interface V2SliderMark {
  value: number;
  label?: string;
}

export interface V2SliderProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number) => void;
  disabled?: boolean;
  marks?: readonly V2SliderMark[];
  valueText?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "data-testid"?: string;
  className?: string;
}
