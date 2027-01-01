import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { openFx570Calculator } from "@/v2/shared/utils/fx570Launcher";
import { matchV2Fx570Shortcut } from "@/v2/shared/utils/matchV2Fx570Shortcut";
import {
  clampNumber,
  formatNumberValue,
  normalizeCalculatedValue,
  parseNumberText,
  sanitizeNumberText,
  toEditableText,
} from "./V2NumberInput.helper";
import { useFx570FieldTarget } from "./useFx570FieldTarget";

interface UseV2NumberInputOptions {
  value: number | null;
  onValueChange: (value: number | null) => void;
  decimals: number;
  min?: number;
  max?: number;
  allowNegative: boolean;
  locale: string;
  canShowCalculator: boolean;
  calculatorLabel?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
}

/** Quản lý state draft khi nhập số và liên kết mở nhanh máy tính fx-570ES */
export function useV2NumberInput({
  value,
  onValueChange,
  decimals,
  min,
  max,
  allowNegative,
  locale,
  canShowCalculator,
  calculatorLabel,
  onFocus,
  onBlur,
  onKeyDown,
}: UseV2NumberInputOptions) {
  const { t } = useV2Translation();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [focused, setFocused] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const formatOptions = { decimals, allowNegative };
  const shown = focused ? draft : formatNumberValue(value, decimals, locale);

  const { isLinked: isLinkedToCalculator, createTarget } = useFx570FieldTarget({
    inputRef,
    enabled: canShowCalculator,
    label: calculatorLabel,
    onInsert: (rawVal) => {
      const nextVal = normalizeCalculatedValue(rawVal, {
        decimals,
        allowNegative,
        min,
        max,
      });
      if (focused) setDraft(toEditableText(nextVal));
      onValueChange(nextVal);
    },
  });

  const handleOpenCalculator = () => {
    const initialExpr =
      value !== null && Number.isFinite(value) && value !== 0
        ? String(value)
        : undefined;

    openFx570Calculator(initialExpr, {
      title: t("v2.fx570Calculator.title", "CASIO fx-570ES"),
      target: createTarget(),
    });
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (
    event,
  ) => {
    if (canShowCalculator && matchV2Fx570Shortcut(event) === "toggle") {
      event.preventDefault();
      if (!event.repeat) handleOpenCalculator();
      return;
    }
    onKeyDown?.(event);
  };

  const handleFocus: React.FocusEventHandler<HTMLInputElement> = (event) => {
    setDraft(toEditableText(value));
    setFocused(true);
    onFocus?.(event);
  };

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
    const clean = sanitizeNumberText(event.target.value, formatOptions);
    setDraft(clean);
    onValueChange(parseNumberText(clean, formatOptions));
  };

  const handleBlur: React.FocusEventHandler<HTMLInputElement> = (event) => {
    setFocused(false);
    const parsed = parseNumberText(draft, formatOptions);
    if (parsed !== null) {
      const clamped = clampNumber(parsed, min, max);
      if (clamped !== parsed) onValueChange(clamped);
    }
    onBlur?.(event);
  };

  return {
    inputRef,
    shown,
    isLinkedToCalculator,
    handleOpenCalculator,
    handleKeyDown,
    handleFocus,
    handleChange,
    handleBlur,
  };
}
