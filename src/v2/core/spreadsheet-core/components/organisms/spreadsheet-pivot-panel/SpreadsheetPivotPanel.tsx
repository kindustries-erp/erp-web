import * as React from "react";
import {
  SpreadsheetPivotShowAs,
  SpreadsheetPivotSort,
  SpreadsheetPivotZone,
  type PivotResult,
  type SpreadsheetPivot,
  type SpreadsheetPivotOptions,
} from "../../../model";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { PivotDisplaySection } from "./PivotDisplaySection";
import { PivotNotices } from "./PivotNotices";
import {
  PivotRangeSection,
  type PivotRangeSectionProps,
} from "./PivotRangeSection";
import { PivotSelect } from "./PivotSelect";
import { PivotZoneSection } from "./PivotZoneSection";
import type { PivotPatch } from "./pivotPanel.helper";

export interface SpreadsheetPivotPanelProps {
  config: SpreadsheetPivot;
  result: PivotResult;
  range: PivotRangeSectionProps["range"];
  onChange: (patch: PivotPatch) => void;
  onHide: () => void;
  /** "Chuyển thành bảng thường": giữ số, bỏ cấu hình. */
  onDetach: () => void;
}

/** Bảng cấu hình pivot bên phải lưới; màn hẹp thì nổi lên trên lưới. */
export const SpreadsheetPivotPanel: React.FC<SpreadsheetPivotPanelProps> = ({
  config,
  result,
  range,
  onChange,
  onHide,
  onDetach,
}) => {
  const { t } = useV2Translation();
  const { options } = config;
  const setOption = (patch: Partial<SpreadsheetPivotOptions>) =>
    onChange({ options: { ...options, ...patch } });

  return (
    <aside
      data-pivot-panel="true"
      aria-label={t("v2.spreadsheet.pivot.panelTitle")}
      className="absolute inset-y-0 right-0 z-30 flex w-[300px] max-w-full shrink-0 flex-col rounded-xl border border-border bg-card shadow-lg md:static md:shadow-xs"
    >
      <header className="flex shrink-0 items-start justify-between gap-2 border-b border-border p-3">
        <V2Text as="h3" weight="semibold" className="min-w-0 text-sm">
          {t("v2.spreadsheet.pivot.panelTitle")}
        </V2Text>
        <V2Button variant="outline" size="xs" onClick={onHide}>
          {t("v2.spreadsheet.pivot.hide")}
        </V2Button>
      </header>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3">
        <PivotNotices result={result} />
        <PivotRangeSection
          range={range}
          rowCount={result.source?.records.length ?? 0}
        />
        {result.source &&
          Object.values(SpreadsheetPivotZone).map((zone) => (
            <PivotZoneSection
              key={zone}
              zone={zone}
              config={config}
              source={result.source!}
              onChange={onChange}
            />
          ))}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <V2Text as="span" className="text-xs">
              {t("v2.spreadsheet.pivot.showAsLabel")}
            </V2Text>
            <PivotSelect
              className="w-[150px]"
              label={t("v2.spreadsheet.pivot.showAsLabel")}
              value={options.showAs}
              values={Object.values(SpreadsheetPivotShowAs)}
              labelOf={(v) => t(`v2.spreadsheet.pivot.showAs.${v}`)}
              onChange={(showAs) => setOption({ showAs })}
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <V2Text as="span" className="text-xs">
              {t("v2.spreadsheet.pivot.sortLabel")}
            </V2Text>
            <PivotSelect
              className="w-[150px]"
              label={t("v2.spreadsheet.pivot.sortLabel")}
              value={options.sort}
              values={Object.values(SpreadsheetPivotSort)}
              labelOf={(v) => t(`v2.spreadsheet.pivot.sort.${v}`)}
              onChange={(sort) => setOption({ sort })}
            />
          </div>
        </section>
        <PivotDisplaySection
          options={options}
          hasGroups={config.rows.length > 1}
          onChange={setOption}
        />
        <V2Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={onDetach}
        >
          {t("v2.spreadsheet.pivot.detach")}
        </V2Button>
      </div>
    </aside>
  );
};
SpreadsheetPivotPanel.displayName = "SpreadsheetPivotPanel";
