import { GarageCaseNotesField } from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseConfigFormState } from "../../hooks/useGarageCaseConfigEdit";

export interface GarageCaseSidePanelNoteProps {
  form: GarageCaseConfigFormState;
}

/** Ô ghi chú nội bộ khi sửa cấu hình ở Thông tin chung. */
export function GarageCaseInternalNoteField({
  form,
}: GarageCaseSidePanelNoteProps) {
  return (
    <GarageCaseNotesField
      inline
      value={form.draft.internalNotes}
      disabled={form.saving}
      onChange={(internalNotes) =>
        form.onChange({ ...form.draft, internalNotes })
      }
    />
  );
}

/** Ô ghi chú sửa chữa (in ở báo giá) khi sửa cấu hình ở Thông tin chung. */
export function GarageCaseCompletionNoteField({
  form,
}: GarageCaseSidePanelNoteProps) {
  const { t } = useV2Translation();
  return (
    <GarageCaseNotesField
      inline
      label={t("v2.garageCaseCompletionNote.label", "Ghi chú sửa chữa")}
      placeholder={t(
        "v2.garageCaseCompletionNote.placeholder",
        "Ví dụ: lần sau kiểm tra lại má phanh trước",
      )}
      value={form.draft.completionNote ?? ""}
      disabled={form.saving}
      onChange={(completionNote) =>
        form.onChange({ ...form.draft, completionNote })
      }
    />
  );
}
