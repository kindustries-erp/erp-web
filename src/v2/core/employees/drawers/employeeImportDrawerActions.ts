import type { DrawerAction } from "@/v2/shared/components";
import type { EmployeeImportTranslate } from "../components/organisms/employee-import-preview";
import type { EmployeeImportDrawerState } from "./EmployeeImportDrawer.type";

/** Nhãn nút chính nói rõ trạng thái: đang kiểm tra, còn lỗi, hay import được bao nhiêu người */
export function submitLabel(
  t: EmployeeImportTranslate,
  state: Pick<EmployeeImportDrawerState, "preview" | "checking" | "edits">,
): string {
  const { preview } = state;
  if (!preview) return t("v2.employees.import.submit", "Xác nhận import");
  if (state.checking || state.edits.dirty) {
    return t("v2.employees.import.review.checkingButton", "Đang kiểm tra…");
  }
  if (preview.errorCount > 0) {
    return t(
      "v2.employees.import.review.fixFirst",
      "Còn {{count}} lỗi cần xử lý",
    ).replace("{{count}}", String(preview.errorCount));
  }
  return t(
    "v2.employees.import.review.importCount",
    "Import {{count}} nhân viên",
  ).replace("{{count}}", String(preview.validCount));
}

/**
 * Nút footer drawer import: Tải file mẫu (trái), Chọn file khác, nút chính theo trạng thái
 * (khóa khi còn lỗi hoặc đang tự kiểm tra lại sau khi sửa).
 */
export function buildEmployeeImportActions(
  t: EmployeeImportTranslate,
  state: EmployeeImportDrawerState,
): DrawerAction[] {
  const busy = state.checking || state.submitting;
  const actions: DrawerAction[] = [
    {
      label: t("v2.employees.import.template", "Tải file mẫu"),
      onClick: state.downloadTemplate,
      variant: "ghost",
      align: "left",
      loading: state.downloading,
    },
  ];
  if (state.file) {
    actions.push({
      label: t("v2.employees.import.chooseAnother", "Chọn file khác"),
      onClick: state.chooseAnother,
      variant: "outline",
      disabled: busy,
    });
  }
  actions.push({
    label: submitLabel(t, state),
    onClick: state.requestSubmit,
    primary: true,
    loading: state.submitting,
    disabled: !state.canSubmit || busy,
  });
  return actions;
}
