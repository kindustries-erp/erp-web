import * as React from "react";
import { Pencil } from "lucide-react";
import { V2Button, V2NumberInput, V2Text } from "@/v2/shared/components/atoms";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { formatDays } from "../../../domain/attendance.rules";
import { useAttendanceText } from "../../../hooks/useAttendanceText";

export interface StandardDaysFieldProps {
  value: number;
  calendarDays: number;
  editable: boolean;
  saving: boolean;
  onSave: (value: number, onSaved: () => void) => void;
}

/** Công chuẩn của tháng, sửa được khi bảng chưa chốt. */
export function StandardDaysField({
  value,
  calendarDays,
  editable,
  saving,
  onSave,
}: StandardDaysFieldProps) {
  const a = useAttendanceText();
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<number | null>(value);
  const text = `${a("fields.standardDays")}: ${formatDays(value)}`;
  if (!editable)
    return (
      <V2Text as="span" variant="body-sm">
        {text}
      </V2Text>
    );
  return (
    <V2Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value);
        setOpen(next);
      }}
      title={a("fields.standardDays")}
      className="w-72"
      trigger={
        <V2Button
          variant="ghost"
          size="sm"
          aria-label={`${text}. ${a("sheet.editStandardDays")}`}
          rightIcon={<Pencil className="h-3.5 w-3.5" />}
        >
          {text}
        </V2Button>
      }
      content={
        <div className="space-y-3">
          <V2Text as="p" variant="body-sm" color="muted">
            {a("sheet.standardDaysHint", { days: calendarDays })}
          </V2Text>
          <div className="flex items-center gap-2">
            <V2NumberInput
              aria-label={a("fields.standardDays")}
              value={draft}
              onValueChange={setDraft}
              decimals={1}
              min={1}
              max={31}
              showCalculator={false}
            />
            <V2Button
              size="sm"
              isLoading={saving}
              disabled={!draft || draft === value || saving}
              onClick={() => draft && onSave(draft, () => setOpen(false))}
            >
              {a("sheet.save")}
            </V2Button>
          </div>
        </div>
      }
    />
  );
}
