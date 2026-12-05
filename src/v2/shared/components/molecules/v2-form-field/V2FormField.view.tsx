import * as React from "react";
import { V2CopyButton, V2Text } from "@/v2/shared/components/atoms";
import {
  DrawerField,
  DrawerRow,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { cn } from "@/v2/shared/utils/cn";
import { renderViewControl } from "./V2FormField.renderers";
import {
  V2FieldOrientation,
  V2FormFieldType,
  V2FormFieldViewMode,
  type V2FormFieldProps,
} from "./V2FormField.type";

interface V2FormFieldViewProps<V> {
  props: V2FormFieldProps<V>;
  displayValue: string;
  shouldCopy: boolean;
}

/** Chế độ xem của V2FormField: BOX, STACK, ROW (DrawerRow) hoặc INLINE. */
export function V2FormFieldView<V = any>({
  props,
  displayValue,
  shouldCopy,
}: V2FormFieldViewProps<V>) {
  const {
    viewMode,
    orientation,
    type,
    value,
    emptyDisplay,
    noWrapper = false,
    label,
    required,
    className,
    labelClassName,
    valueClassName,
  } = props;
  if (
    type === V2FormFieldType.CUSTOM &&
    props.render &&
    !props.renderEdit &&
    !props.renderView
  ) {
    return <>{props.render(props)}</>;
  }
  const viewControl = renderViewControl(props, displayValue, shouldCopy);

  if (viewMode === V2FormFieldViewMode.BOX) {
    return (
      <DrawerField
        label={label}
        required={required}
        className={className}
        labelClassName={labelClassName}
      >
        {viewControl}
      </DrawerField>
    );
  }

  const isStack =
    viewMode === V2FormFieldViewMode.STACK ||
    orientation === V2FieldOrientation.VERTICAL;

  if (!noWrapper && label && isStack) {
    return (
      <DrawerField
        label={label}
        className={className}
        labelClassName={labelClassName}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-2 py-1",
            valueClassName,
          )}
        >
          {props.renderView ? (
            viewControl
          ) : (
            <V2Text
              variant="body-sm"
              weight="medium"
              className="text-foreground select-text"
            >
              {displayValue}
            </V2Text>
          )}
          {shouldCopy && displayValue !== emptyDisplay && (
            <V2CopyButton
              value={typeof value === "string" ? value : displayValue}
            />
          )}
        </div>
      </DrawerField>
    );
  }

  if (!noWrapper && label && viewMode !== V2FormFieldViewMode.INLINE) {
    return (
      <DrawerRow
        label={label}
        value={props.renderView ? viewControl : displayValue}
        copyable={shouldCopy}
        copyText={typeof value === "string" ? value : displayValue}
        multiline={type === V2FormFieldType.TEXTAREA ? true : undefined}
        className={className}
        labelClassName={labelClassName}
        valueClassName={valueClassName}
      />
    );
  }

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <V2Text
        variant="body-sm"
        weight="medium"
        className={cn("text-foreground select-text", valueClassName)}
      >
        {displayValue}
      </V2Text>
      {shouldCopy && displayValue !== emptyDisplay && (
        <V2CopyButton
          value={typeof value === "string" ? value : displayValue}
        />
      )}
    </div>
  );
}
