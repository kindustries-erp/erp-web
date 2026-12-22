import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2FloatingCalculatorStore } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { openFx570Calculator } from "@/v2/shared/utils/fx570Launcher";
import {
  clampNumber,
  formatNumberValue,
  normalizeCalculatedValue,
  parseNumberText,
  sanitizeNumberText,
  toEditableText,
} from "./V2NumberInput.helper";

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
}: UseV2NumberInputOptions) {
  const { t } = useV2Translation();
  const targetId = React.useId();
  const [focused, setFocused] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const formatOptions = { decimals, allowNegative };
  const shown = focused ? draft : formatNumberValue(value, decimals, locale);

  const isLinkedToCalculator = useV2FloatingCalculatorStore(
    (s) => s.activeTarget?.id === targetId,
  );

  const latestRef = React.useRef({
    onValueChange,
    decimals,
    allowNegative,
    min,
    max,
    focused,
  });
  latestRef.current = {
    onValueChange,
    decimals,
    allowNegative,
    min,
    max,
    focused,
  };

  React.useEffect(() => {
    if (!canShowCalculator) {
      useV2FloatingCalculatorStore.getState().clearTargetIfMatch(targetId);
    }
    return () => {
      useV2FloatingCalculatorStore.getState().clearTargetIfMatch(targetId);
    };
  }, [canShowCalculator, targetId]);

  const handleOpenCalculator = () => {
    const initialExpr =
      value !== null && Number.isFinite(value) && value !== 0
        ? String(value)
        : undefined;

    openFx570Calculator(initialExpr, {
      title: t("v2.fx570Calculator.title", "CASIO fx-570ES"),
      target: {
        id: targetId,
        label: calculatorLabel,
        onInsert: (rawVal) => {
          const cur = latestRef.current;
          const nextVal = normalizeCalculatedValue(rawVal, {
            decimals: cur.decimals,
            allowNegative: cur.allowNegative,
            min: cur.min,
            max: cur.max,
          });
          if (cur.focused) {
            setDraft(toEditableText(nextVal));
          }
          cur.onValueChange(nextVal);
        },
      },
    });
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
    shown,
    isLinkedToCalculator,
    handleOpenCalculator,
    handleFocus,
    handleChange,
    handleBlur,
  };
}
