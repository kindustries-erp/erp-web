import * as React from "react";
import { saveBlob } from "@/v2/core/export-jobs";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { EmployeeApi } from "../api/employeeApi.type";
import type { EmployeeImportTranslate } from "../components/organisms/employee-import-preview";

export const EMPLOYEE_IMPORT_TEMPLATE_NAME = "Mau_import_nhan_vien.xlsx";

/** Tải file mẫu import nhân viên; dùng chung cho nút trên trang và drawer import */
export function useEmployeeImportTemplate(
  api: Pick<EmployeeApi, "downloadImportTemplate">,
  t: EmployeeImportTranslate,
) {
  const [downloading, setDownloading] = React.useState(false);

  const downloadTemplate = () => {
    setDownloading(true);
    api
      .downloadImportTemplate()
      .then((blob) => saveBlob(blob, EMPLOYEE_IMPORT_TEMPLATE_NAME))
      .catch((error: unknown) =>
        useV2ToastStore.getState().showToast({
          variant: "destructive",
          title: t(
            "v2.employees.import.templateError",
            "Không tải được file mẫu",
          ),
          description: extractV2ApiError(error, ""),
        }),
      )
      .finally(() => setDownloading(false));
  };

  return { downloading, downloadTemplate };
}
