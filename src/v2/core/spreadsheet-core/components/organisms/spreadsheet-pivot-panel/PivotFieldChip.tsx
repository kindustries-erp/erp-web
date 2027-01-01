import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import {
  SpreadsheetPivotAggregate,
  SpreadsheetPivotDateGroup,
  SpreadsheetPivotZone as Zone,
  type PivotSource,
} from "../../../model";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { PivotFilterValues } from "./PivotFilterValues";
import { PivotSelect } from "./PivotSelect";
import type { PivotAnyField } from "./pivotPanel.helper";

export interface PivotFieldChipProps {
  id: string;
  zone: Zone;
  field: PivotAnyField;
  source: PivotSource;
  onChange: (patch: Partial<PivotAnyField>) => void;
  onRemove: () => void;
}

/** Một cột đã chọn: kéo để đổi thứ tự, chọn phép tính hoặc cách nhóm ngày, bỏ ra. */
export const PivotFieldChip: React.FC<PivotFieldChipProps> = ({
  id,
  zone,
  field,
  source,
  onChange,
  onRemove,
}) => {
  const { t } = useV2Translation();
  const drag = useSortable({ id });
  return (
    <li
      ref={drag.setNodeRef}
      data-pivot-field={field.title}
      style={{
        transform: CSS.Translate.toString(drag.transform),
        transition: drag.transition,
      }}
      className={cn(
        "rounded-md border border-border bg-muted",
        drag.isDragging && "relative z-10 opacity-70",
      )}
    >
      <div className="flex min-h-9 items-center gap-1 pl-0.5 pr-1">
        <V2Button
          variant="ghost"
          size="icon-xs"
          aria-label={t("v2.spreadsheet.pivot.dragField", {
            name: field.title,
          })}
          className="h-7 w-5 shrink-0 cursor-grab touch-none text-muted-foreground hover:bg-transparent"
          {...drag.attributes}
          {...drag.listeners}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </V2Button>
        <V2Text as="span" truncate className="min-w-0 flex-1 text-xs">
          {field.title}
        </V2Text>
        {zone === Zone.VALUES && field.aggregate && (
          <PivotSelect
            className="w-[124px]"
            label={t("v2.spreadsheet.pivot.aggregateOf", { name: field.title })}
            value={field.aggregate}
            values={Object.values(SpreadsheetPivotAggregate)}
            labelOf={(v) => t(`v2.spreadsheet.pivot.aggregate.${v}`)}
            onChange={(aggregate) => onChange({ aggregate })}
          />
        )}
        {field.dateGroup && (
          <PivotSelect
            className="w-[92px]"
            label={t("v2.spreadsheet.pivot.dateGroupOf", { name: field.title })}
            value={field.dateGroup}
            values={Object.values(SpreadsheetPivotDateGroup)}
            labelOf={(v) => t(`v2.spreadsheet.pivot.dateGroup.${v}`)}
            // Đổi cách nhóm ngày thì khóa lọc cũ không còn khớp.
            onChange={(dateGroup) =>
              onChange({
                dateGroup,
                ...(zone === Zone.FILTERS ? { excluded: [] } : {}),
              })
            }
          />
        )}
        <V2Button
          variant="ghost"
          size="icon-xs"
          aria-label={t("v2.spreadsheet.pivot.removeField", {
            name: field.title,
          })}
          className="h-7 w-7 shrink-0"
          onClick={onRemove}
        >
          <X className="h-3.5 w-3.5" />
        </V2Button>
      </div>
      {zone === Zone.FILTERS && (
        <PivotFilterValues
          field={field}
          source={source}
          onChange={(excluded) => onChange({ excluded })}
        />
      )}
    </li>
  );
};
PivotFieldChip.displayName = "PivotFieldChip";
