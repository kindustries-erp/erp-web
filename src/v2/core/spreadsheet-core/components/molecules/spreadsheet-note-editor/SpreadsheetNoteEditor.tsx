import * as React from "react";
import { V2Button, V2Modal, V2Text, V2Textarea } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { SPREADSHEET_MAX_NOTE_LENGTH } from "../../../model";

export interface SpreadsheetNoteEditorProps {
  /** Ô đang sửa ghi chú; null thì đóng. */
  addr: string | null;
  initialNote: string;
  onSave: (note: string) => void;
  onClose: () => void;
}

/** Hộp sửa ghi chú ô (text thuần, tối đa 1000 ký tự); để trống rồi Lưu là xóa ghi chú. */
export const SpreadsheetNoteEditor: React.FC<SpreadsheetNoteEditorProps> = ({
  addr,
  initialNote,
  onSave,
  onClose,
}) => {
  const { t } = useV2Translation();
  const [text, setText] = React.useState(initialNote);
  React.useEffect(() => {
    if (addr) setText(initialNote);
  }, [addr, initialNote]);

  return (
    <V2Modal
      open={Boolean(addr)}
      onOpenChange={(open) => !open && onClose()}
      title={t("v2.spreadsheet.note.title", {
        defaultValue: `Ghi chú ô ${addr ?? ""}`,
        addr: addr ?? "",
      })}
      size="sm"
      footer={
        <>
          <V2Button type="button" variant="outline" onClick={onClose}>
            {t("v2.spreadsheet.note.cancel", "Hủy")}
          </V2Button>
          <V2Button
            type="button"
            data-note-save="true"
            onClick={() => onSave(text)}
          >
            {t("v2.spreadsheet.note.save", "Lưu")}
          </V2Button>
        </>
      }
    >
      <V2Textarea
        autoFocus
        rows={5}
        value={text}
        maxLength={SPREADSHEET_MAX_NOTE_LENGTH}
        placeholder={t("v2.spreadsheet.note.placeholder", "Nhập ghi chú cho ô")}
        data-note-input="true"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) onSave(text);
        }}
      />
      <V2Text as="p" color="muted" className="mt-1 text-right text-xs">
        {text.length}/{SPREADSHEET_MAX_NOTE_LENGTH}
      </V2Text>
    </V2Modal>
  );
};
SpreadsheetNoteEditor.displayName = "SpreadsheetNoteEditor";
