import { useMutation, useQueryClient } from "@tanstack/react-query";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type {
  EmployeeImportOverrides,
  EmployeeImportPreviewDto,
} from "../dtos/employeeImport.dto";

import type { EmployeeMutationConfig } from "./useEmployeeMutations";

/** Đầu vào của mutation import: file đang chọn và bản sửa trên giao diện (nếu có) */
export interface EmployeeImportRequest {
  file: File;
  overrides?: EmployeeImportOverrides;
}

type Translate = (key: string, fallback?: string) => string;

const toastError = (title: string, error: unknown, fallback: string) =>
  useV2ToastStore.getState().showToast({
    variant: "destructive",
    title,
    description: extractV2ApiError(error, fallback),
  });

/** Kiểm tra file import (không ghi); lỗi đọc file báo bằng toast */
export function useEmployeeImportPreviewMutation(
  t: Translate,
  { api }: Pick<EmployeeMutationConfig, "api">,
) {
  return useMutation({
    mutationFn: ({ file, overrides }: EmployeeImportRequest) =>
      api.importPreview(file, overrides),
    onError: (error) =>
      toastError(
        t("v2.employees.import.previewError", "Không kiểm tra được file"),
        error,
        t("v2.employees.import.readError", "Không đọc được file"),
      ),
  });
}

/** Ghi dữ liệu từ file; thành công làm mới danh sách, báo số tạo mới và cập nhật */
export function useEmployeeImportCommitMutation(
  t: Translate,
  onDone: (result: EmployeeImportPreviewDto) => void,
  { api, keys }: EmployeeMutationConfig,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, overrides }: EmployeeImportRequest) =>
      api.importCommit(file, overrides),
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: keys.all });
      const created = res.result?.created ?? 0;
      const updated = res.result?.updated ?? 0;
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.employees.import.success", "Đã import nhân viên"),
        description: `${t("v2.employees.import.created", "Tạo mới")}: ${created} · ${t("v2.employees.import.updated", "Cập nhật")}: ${updated}`,
      });
      onDone(res);
    },
    onError: (error) =>
      toastError(
        t("v2.employees.import.commitError", "Import thất bại"),
        error,
        t("v2.employees.import.commitErrorHint", "Chưa ghi dữ liệu nào"),
      ),
  });
}
