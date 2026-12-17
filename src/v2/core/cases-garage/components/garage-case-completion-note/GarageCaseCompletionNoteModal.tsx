import * as React from "react";

import { V2Button, V2Modal, V2Text, V2Textarea } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "./garageCaseCompletionNote.locale";

/** Độ dài tối đa của ghi chú sửa chữa (khớp API). */
export const GARAGE_CASE_COMPLETION_NOTE_MAX = 1000;

export interface GarageCaseCompletionNoteModalProps {
  open: boolean;
  /** Biển số hoặc mã phiếu hiện ở tiêu đề. */
  subject: string;
  /** Ghi chú đang có của phiếu, điền sẵn để sửa. */
  initialNote?: string | null;
  /** Đóng modal, không đổi trạng thái. */
  onCancel: () => void;
  /** Hoàn thành; có nhập thì kèm ghi chú đã cắt khoảng trắng, để trống thì `undefined` (không lưu). */
  onConfirm: (note: string | undefined) => void;
}

/** Hỏi ghi chú sửa chữa (không bắt buộc) trước khi chuyển phiếu sang Hoàn thành. */
export function GarageCaseCompletionNoteModal({
  open,
  subject,
  initialNote,
  onCancel,
  onConfirm,
}: GarageCaseCompletionNoteModalProps) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string, extra?: object) =>
    t(`v2.garageCaseCompletionNote.${key}`, {
      defaultValue: fallback,
      ...extra,
    });
  const [note, setNote] = React.useState("");

  React.useEffect(() => {
    if (open) setNote(initialNote ?? "");
  }, [open, initialNote]);

  const tooLong = note.length > GARAGE_CASE_COMPLETION_NOTE_MAX;

  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={k("title", "Hoàn thành {{subject}}", { subject })}
      size="md"
      // Mở trên drawer V2: cùng quy ước z-index các hộp xác nhận khác.
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <V2Button size="sm" variant="outline" onClick={onCancel}>
            {k("back", "Quay lại")}
          </V2Button>
          <V2Button
            size="sm"
            disabled={tooLong}
            onClick={() => onConfirm(note.trim() || undefined)}
          >
            {k("confirm", "Hoàn thành")}
          </V2Button>
        </div>
      }
    >
      <label className="flex flex-col gap-1 text-sm">
        <V2Text as="span" variant="label">
          {k("label", "Ghi chú sửa chữa")}
        </V2Text>
        <V2Textarea
          autoFocus
          rows={4}
          value={note}
          aria-invalid={tooLong}
          placeholder={k(
            "placeholder",
            "Ví dụ: lần sau kiểm tra lại má phanh trước",
          )}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <V2Text
        as="p"
        variant="helper"
        color={tooLong ? "destructive" : "muted"}
        className="mt-1"
      >
        {tooLong
          ? k("tooLong", "Ghi chú tối đa {{max}} ký tự", {
              max: GARAGE_CASE_COMPLETION_NOTE_MAX,
            })
          : k(
              "hint",
              "Không bắt buộc. In trên báo giá sửa chữa (PDF, Excel) và nhắc lại khi tạo phiếu mới cho xe này.",
            )}
      </V2Text>
    </V2Modal>
  );
}
