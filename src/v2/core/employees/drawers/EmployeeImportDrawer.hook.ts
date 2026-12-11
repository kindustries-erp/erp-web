import * as React from "react";
import type { V2RejectedFile } from "@/v2/shared/components";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { EmployeeImportPreviewDto } from "../api/dtos/employeeImport.dto";
import {
  useEmployeeImportCommitMutation,
  useEmployeeImportPreviewMutation,
} from "../api/mutations/useEmployeeImportMutations";
import { useEmployeeBranchOptionsQuery } from "../api/queries/useEmployeeBranchOptionsQuery";
import { useEmployeeBankOptionsQuery } from "../api/queries/useEmployeeBankOptionsQuery";
import { useEmployeeCatalogQuery } from "../api/queries/useEmployeeCatalogQuery";
import { useEmployeeImportTemplate } from "../hooks/useEmployeeImportTemplate";
import type {
  EmployeeImportDrawerProps,
  EmployeeImportDrawerState,
  EmployeeImportTab,
} from "./EmployeeImportDrawer.type";
import {
  buildImportConfirmMessage,
  fillTemplate,
} from "./employeeImportDrawer.helpers";
import { useEmployeeImportAutoCheck } from "./useEmployeeImportAutoCheck";
import { useEmployeeImportEdits } from "./useEmployeeImportEdits";

export { EMPLOYEE_IMPORT_TEMPLATE_NAME } from "../hooks/useEmployeeImportTemplate";
export { fillTemplate };

/**
 * Luồng import: chọn file → kiểm tra (dry-run) → sửa / bỏ qua (tự kiểm tra lại) → xác nhận → ghi.
 * Xác nhận khi đóng do drawer xử lý (`confirmOnClose`).
 */
export function useEmployeeImportDrawer({
  api,
  keys,
  t,
  onClose,
}: Omit<EmployeeImportDrawerProps, "open">): EmployeeImportDrawerState {
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<EmployeeImportPreviewDto | null>(
    null,
  );
  const [tab, setTab] = React.useState<EmployeeImportTab>("issues");
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const { downloading, downloadTemplate } = useEmployeeImportTemplate(api, t);
  const edits = useEmployeeImportEdits();
  const [rowNames, setRowNames] = React.useState<Record<number, string>>({});
  /** Nhận một kết quả kiểm tra: cập nhật bản xem trước và nhớ tên theo dòng */
  const applyPreview = (res: EmployeeImportPreviewDto) => {
    setPreview(res);
    setRowNames((prev) => {
      const next = { ...prev };
      for (const r of res.issueRows ?? []) {
        if (r.values.fullName) next[r.rowNumber] = r.values.fullName;
      }
      return next;
    });
  };
  const branches = useEmployeeBranchOptionsQuery(api, keys, Boolean(preview));
  const banks = useEmployeeBankOptionsQuery(api, keys, Boolean(preview));
  const catalog = useEmployeeCatalogQuery(api, keys, Boolean(preview));
  // File import ghi ngân hàng bằng mã/tên viết tắt nên ô sửa dùng mã làm giá trị
  const bankOptions = React.useMemo(
    () =>
      (banks.data ?? []).map((b) => ({
        value: b.code,
        label: `${b.code} · ${b.shortName}`,
        description: b.name,
      })),
    [banks.data],
  );
  const branchOptions = React.useMemo(
    () =>
      (branches.data ?? []).map((b) => ({
        value: b.code,
        label: `${b.code} · ${b.name}`,
      })),
    [branches.data],
  );

  const previewMutation = useEmployeeImportPreviewMutation(t, { api });
  const commitMutation = useEmployeeImportCommitMutation(
    t,
    () => {
      setConfirmOpen(false);
      onClose();
    },
    { api, keys },
  );

  const selectFiles = (accepted: File[], rejected: V2RejectedFile[]) => {
    const picked = accepted[0];
    if (!picked || rejected.length) {
      useV2ToastStore.getState().showToast({
        variant: "warning",
        title: t(
          "v2.employees.import.rejected",
          "Chỉ nhận 1 file .xlsx hoặc .csv tối đa 10 MB",
        ),
      });
      return;
    }
    setFile(picked);
    setPreview(null);
    edits.reset();
    previewMutation.mutate(
      { file: picked },
      {
        onSuccess: (res) => {
          applyPreview(res);
          setTab(res.errorCount + res.warningCount > 0 ? "issues" : "rows");
        },
      },
    );
  };

  useEmployeeImportAutoCheck({
    file,
    hasPreview: Boolean(preview),
    edits: edits.edits,
    dirty: edits.dirty,
    check: previewMutation.mutate,
    onChecked: (res, sent) => {
      applyPreview(res);
      edits.markChecked(sent);
    },
  });

  const reset = () => {
    setFile(null);
    setPreview(null);
    setRowNames({});
    edits.reset();
    previewMutation.reset();
  };

  return {
    file,
    preview,
    tab,
    setTab,
    checking: previewMutation.isPending,
    submitting: commitMutation.isPending,
    downloading,
    canSubmit: Boolean(
      file &&
      preview &&
      !edits.dirty &&
      preview.errorCount === 0 &&
      preview.validCount > 0,
    ),
    confirmOpen,
    confirmMessage: buildImportConfirmMessage(t, preview),
    selectFiles,
    downloadTemplate,
    chooseAnother: reset,
    requestSubmit: () => setConfirmOpen(true),
    cancelSubmit: () => setConfirmOpen(false),
    confirmSubmit: () => {
      if (file) commitMutation.mutate({ file, overrides: edits.edits });
    },
    edits,
    rowNames,
    branchOptions,
    bankOptions,
    catalogOptions: catalog.importCellOptions,
  };
}
