import { Plus, Trash2 } from "lucide-react";
import { V2Button, V2Combobox, V2Input, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  CARE_TEMPLATE_SOURCES,
  type CareTemplateSource,
} from "../../../domain/customerCare";
import type { CareParamRow } from "../../../domain/customerCareRules";
import { careKey } from "../care-tables/careColumns.shared";

export interface CareParamMapEditorProps {
  value: CareParamRow[];
  onChange: (rows: CareParamRow[]) => void;
  disabled?: boolean;
}

/** Bảng nhỏ ánh xạ tên tham số template ZBS → dữ liệu điền vào. */
export function CareParamMapEditor({
  value,
  onChange,
  disabled,
}: CareParamMapEditorProps) {
  const { t } = useV2Translation();
  const s = (key: string, fallback: string) =>
    t(careKey(`settings.${key}`), fallback);
  const sourceOptions = CARE_TEMPLATE_SOURCES.map((source) => ({
    value: source,
    label: t(careKey(`templateSources.${source}`), source),
  }));
  const setRow = (index: number, row: Partial<CareParamRow>) =>
    onChange(value.map((r, i) => (i === index ? { ...r, ...row } : r)));

  return (
    <div className="flex flex-col gap-2">
      <V2Text as="span" className="text-sm font-medium">
        {s("params", "Tham số template")}
      </V2Text>
      <V2Text as="span" className="text-xs text-muted-foreground">
        {s("paramsHint", "")}
      </V2Text>
      {value.map((row, index) => (
        <div key={index} className="flex items-center gap-2">
          <V2Input
            aria-label={s("paramName", "Tên tham số")}
            placeholder={s("paramName", "Tên tham số")}
            value={row.param}
            disabled={disabled}
            containerClassName="flex-1"
            onChange={(e) => setRow(index, { param: e.target.value })}
          />
          <V2Combobox
            className="flex-1"
            options={sourceOptions}
            value={row.source || null}
            placeholder={s("paramSource", "Dữ liệu")}
            disabled={disabled}
            onValueChange={(v) =>
              setRow(index, { source: (v ?? "") as CareTemplateSource | "" })
            }
          />
          <V2Button
            variant="ghost"
            size="icon"
            aria-label={s("removeParam", "Xóa")}
            disabled={disabled}
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            <Trash2 className="h-4 w-4" />
          </V2Button>
        </div>
      ))}
      <div>
        <V2Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onChange([...value, { param: "", source: "" }])}
        >
          <Plus className="mr-1 h-4 w-4" />
          {s("addParam", "Thêm tham số")}
        </V2Button>
      </div>
    </div>
  );
}
