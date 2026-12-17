import { History } from "lucide-react";

import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCasePlateCompletionNote } from "../../cases";
import { formatDayTime } from "../../workshop";
import "./garageCaseCompletionNote.locale";

export interface GarageCasePreviousNoteHintProps {
  note: GarageCasePlateCompletionNote;
  /** Bấm mã phiếu cũ: mở drawer chi tiết. Bỏ trống thì mã phiếu chỉ là chữ. */
  onOpenCase?: (caseId: string) => void;
}

/** Nhắc ghi chú sửa chữa của lần trước khi tạo phiếu mới cùng biển số (rộng hết section khách hàng). */
export function GarageCasePreviousNoteHint({
  note,
  onOpenCase,
}: GarageCasePreviousNoteHintProps) {
  const { t } = useV2Translation();
  const code = note.caseCode || note.caseId;
  return (
    <div
      role="note"
      data-testid="garage-case-previous-note"
      className="mt-3 flex gap-2.5 rounded-lg border border-warning bg-warning-bg px-3 py-2.5"
    >
      <History size={16} className="mt-0.5 shrink-0 text-warning" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <V2Text as="span" variant="label" color="warning">
            {t("v2.garageCaseCompletionNote.previous", "Ghi chú lần trước")}
          </V2Text>
          {onOpenCase ? (
            <V2Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto p-0 text-xs font-semibold"
              aria-label={t("v2.garageCaseCompletionNote.openCase", {
                defaultValue: "Mở phiếu {{code}}",
                code,
              })}
              onClick={() => onOpenCase(note.caseId)}
            >
              {code}
            </V2Button>
          ) : (
            <V2Text as="span" variant="label">
              {code}
            </V2Text>
          )}
          {note.completedAt && (
            <V2Text as="span" variant="caption">
              · {formatDayTime(note.completedAt)}
            </V2Text>
          )}
        </div>
        <V2Text as="p" variant="body" className="mt-1 whitespace-pre-line">
          {note.note}
        </V2Text>
      </div>
    </div>
  );
}
