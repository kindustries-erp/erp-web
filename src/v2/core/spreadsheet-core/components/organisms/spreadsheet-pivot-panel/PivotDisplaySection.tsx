import * as React from "react";
import {
  pivotDisplay,
  SpreadsheetPivotGrandTotalScope as Scope,
  SpreadsheetPivotLayout as Layout,
  SpreadsheetPivotSubtotalPosition as Position,
  type SpreadsheetPivotOptions,
} from "../../../model";
import { V2CheckboxRow, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { PivotSelect } from "./PivotSelect";

const NONE = "none";

export interface PivotDisplaySectionProps {
  options: SpreadsheetPivotOptions;
  /** Hàng có từ hai cột trở lên: mới có nhóm để đặt tổng phụ, lặp nhãn, dòng trống. */
  hasGroups: boolean;
  onChange: (patch: Partial<SpreadsheetPivotOptions>) => void;
}

/** Mục "Trình bày": kiểu bảng, vị trí tổng phụ và tổng cộng, lặp nhãn, dòng trống. */
export const PivotDisplaySection: React.FC<PivotDisplaySectionProps> = ({
  options,
  hasGroups,
  onChange,
}) => {
  const { t } = useV2Translation();
  const display = pivotDisplay(options);
  const text = (key: string) => t(`v2.spreadsheet.pivot.display.${key}`);
  const row = (key: string, select: React.ReactNode) => (
    <div className="flex items-center justify-between gap-2">
      <V2Text as="span" className="text-xs">
        {text(key)}
      </V2Text>
      {select}
    </div>
  );

  return (
    <section data-pivot-display="true" className="space-y-2">
      <V2Text as="h4" weight="semibold" className="text-xs">
        {text("title")}
      </V2Text>
      {row(
        "layout",
        <PivotSelect
          className="w-[170px]"
          label={text("layout")}
          value={display.layout}
          values={Object.values(Layout)}
          labelOf={(v) => text(`layouts.${v}`)}
          onChange={(layout) => onChange({ layout })}
        />,
      )}
      {row(
        "subtotal",
        <PivotSelect<Position | typeof NONE>
          className="w-[170px]"
          label={text("subtotal")}
          disabled={!hasGroups}
          value={display.subtotal ?? NONE}
          values={[...Object.values(Position), NONE]}
          isOff={(v) => v === Position.TOP && display.layout === Layout.TABULAR}
          labelOf={(v) => text(`subtotals.${v}`)}
          onChange={(v) =>
            onChange(
              v === NONE
                ? { subtotal: false }
                : { subtotal: true, subtotalPosition: v },
            )
          }
        />,
      )}
      {row(
        "grandTotal",
        <PivotSelect<Scope | typeof NONE>
          className="w-[170px]"
          label={text("grandTotal")}
          value={
            options.grandTotal ? (options.grandTotalScope ?? Scope.BOTH) : NONE
          }
          values={[...Object.values(Scope), NONE]}
          labelOf={(v) => text(`grandTotals.${v}`)}
          onChange={(v) =>
            onChange(
              v === NONE
                ? { grandTotal: false }
                : { grandTotal: true, grandTotalScope: v },
            )
          }
        />,
      )}
      <V2CheckboxRow
        className="-mx-2 text-xs"
        checked={display.repeatLabels}
        disabled={!hasGroups || display.layout === Layout.COMPACT}
        onToggle={() => onChange({ repeatLabels: !display.repeatLabels })}
      >
        {text("repeatLabels")}
      </V2CheckboxRow>
      <V2CheckboxRow
        className="-mx-2 text-xs"
        checked={display.blankRows}
        disabled={!hasGroups}
        onToggle={() => onChange({ blankRows: !display.blankRows })}
      >
        {text("blankRows")}
      </V2CheckboxRow>
    </section>
  );
};
PivotDisplaySection.displayName = "PivotDisplaySection";
