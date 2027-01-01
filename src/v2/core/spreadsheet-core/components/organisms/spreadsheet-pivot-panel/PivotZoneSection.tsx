import * as React from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type {
  PivotSource,
  SpreadsheetPivot,
  SpreadsheetPivotZone,
} from "../../../model";
import { V2Combobox, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { PivotFieldChip } from "./PivotFieldChip";
import {
  addableColumns,
  addField,
  moveField,
  PIVOT_ZONE_MAX,
  removeField,
  updateField,
  zoneFields,
  type PivotPatch,
} from "./pivotPanel.helper";

export interface PivotZoneSectionProps {
  zone: SpreadsheetPivotZone;
  config: SpreadsheetPivot;
  source: PivotSource;
  onChange: (patch: PivotPatch) => void;
}

/** Một ô (Bộ lọc, Hàng, Cột, Giá trị): các cột đã chọn và danh sách để thêm. */
export const PivotZoneSection: React.FC<PivotZoneSectionProps> = ({
  zone,
  config,
  source,
  onChange,
}) => {
  const { t } = useV2Translation();
  const fields = zoneFields(config, zone);
  const max = PIVOT_ZONE_MAX[zone];
  const ids = fields.map((_, i) => String(i));
  const title = t(`v2.spreadsheet.pivot.zone.${zone}`);
  const columns = addableColumns(config, zone, source);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id)
      onChange(moveField(config, zone, Number(active.id), Number(over.id)));
  };

  return (
    <section data-pivot-zone={zone} className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <V2Text as="h4" weight="semibold" className="text-xs">
          {title}
        </V2Text>
        <V2Text as="span" color="muted" className="text-[11px]">
          {t("v2.spreadsheet.pivot.maxFields", { count: max })}
        </V2Text>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ul className="space-y-1">
            {fields.map((field, i) => (
              <PivotFieldChip
                key={`${field.col}-${i}`}
                id={ids[i]}
                zone={zone}
                field={field}
                source={source}
                onChange={(patch) =>
                  onChange(updateField(config, zone, i, patch))
                }
                onRemove={() => onChange(removeField(config, zone, i))}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      {fields.length < max && columns.length > 0 && (
        <V2Combobox
          aria-label={t("v2.spreadsheet.pivot.addTo", { zone: title })}
          placeholder={t("v2.spreadsheet.pivot.addField")}
          value={null}
          searchable={source.columns.length > 8}
          options={columns.map((c) => ({
            value: String(c.col),
            label: c.title,
          }))}
          onValueChange={(col) =>
            col !== null &&
            onChange(addField(config, zone, Number(col), source))
          }
          className="[&_[role=combobox]]:h-8 [&_[role=combobox]]:min-h-0 [&_[role=combobox]]:border-dashed [&_[role=combobox]]:text-xs"
        />
      )}
    </section>
  );
};
PivotZoneSection.displayName = "PivotZoneSection";
