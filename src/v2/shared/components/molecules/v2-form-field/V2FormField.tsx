import * as React from "react";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  buildOptionMap,
  resolveDisplayValue,
  resolveShouldCopy,
} from "./V2FormField.helper";
import { renderEditControl } from "./V2FormField.renderers";
import { V2FormFieldView } from "./V2FormField.view";
import { V2FormFieldType, type V2FormFieldProps } from "./V2FormField.type";

/** Universal Form Field cho ERP Web V2: ROW (DrawerRow), STACK, INLINE, BOX */
export function V2FormField<V = any>(props: V2FormFieldProps<V>) {
  const { t } = useV2Translation();
  const {
    viewing = false,
    options,
    type = V2FormFieldType.TEXT,
    value,
    emptyDisplay,
    switchLabels,
    copyable,
    inputType,
    uppercase,
    prefixSlot,
    suffixSlot,
    actionSlot,
    noWrapper = false,
    label,
    required,
    error,
    helperText,
    className,
    labelClassName,
  } = props;

  const effectiveEmpty = emptyDisplay ?? t("v2.form.empty", "—");
  const effectiveSwitchLabels = React.useMemo(
    () => ({
      on: switchLabels?.on ?? t("v2.form.active", "Hoạt động"),
      off: switchLabels?.off ?? t("v2.form.inactive", "Ngưng hoạt động"),
    }),
    [switchLabels?.off, switchLabels?.on, t],
  );

  const optionMap = React.useMemo(() => buildOptionMap(options), [options]);
  const displayValue = React.useMemo(
    () =>
      resolveDisplayValue(
        type,
        value,
        optionMap,
        effectiveEmpty,
        effectiveSwitchLabels,
      ),
    [type, value, optionMap, effectiveEmpty, effectiveSwitchLabels],
  );
  const shouldCopy = React.useMemo(
    () => resolveShouldCopy(copyable, type, inputType, uppercase),
    [copyable, type, inputType, uppercase],
  );

  if (viewing) {
    return (
      <V2FormFieldView
        props={props}
        displayValue={displayValue}
        shouldCopy={shouldCopy}
      />
    );
  }

  // --- Chế độ nhập (Editing / Create Mode) ---
  const control = renderEditControl(props);
  const hasSlots = Boolean(prefixSlot || suffixSlot || actionSlot);

  const wrappedControl = hasSlots ? (
    <div className="flex items-center gap-2 w-full">
      {prefixSlot && <div className="shrink-0">{prefixSlot}</div>}
      <div className="flex-1 min-w-0">{control}</div>
      {suffixSlot && <div className="shrink-0">{suffixSlot}</div>}
      {actionSlot && <div className="shrink-0">{actionSlot}</div>}
    </div>
  ) : (
    control
  );

  if (noWrapper) return <>{wrappedControl}</>;

  return (
    // Switch tự in nhãn cạnh công tắc, không lặp nhãn ở trên.
    <DrawerField
      label={type === V2FormFieldType.SWITCH ? undefined : label}
      required={required}
      error={error}
      helperText={helperText}
      className={className}
      labelClassName={labelClassName}
    >
      {wrappedControl}
    </DrawerField>
  );
}
