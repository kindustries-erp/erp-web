import type { V2ComboboxOption, V2RejectedFile } from "@/v2/shared/components";
import type { EmployeeApi } from "../api/employeeApi.type";
import type { EmployeeKeys } from "../api/employeeKeys";
import type { EmployeeImportPreviewDto } from "../api/dtos/employeeImport.dto";
import type { EmployeeImportTranslate } from "../components/organisms/employee-import-preview";
import type { EmployeeImportEdits } from "./useEmployeeImportEdits";

export type EmployeeImportTab = "issues" | "rows";

export interface EmployeeImportDrawerProps {
  open: boolean;
  api: EmployeeApi;
  keys: EmployeeKeys;
  t: EmployeeImportTranslate;
  onClose: () => void;
}

/** Trạng thái và thao tác của drawer import (trả từ `useEmployeeImportDrawer`) */
export interface EmployeeImportDrawerState {
  file: File | null;
  preview: EmployeeImportPreviewDto | null;
  tab: EmployeeImportTab;
  setTab: (tab: EmployeeImportTab) => void;
  checking: boolean;
  submitting: boolean;
  downloading: boolean;
  canSubmit: boolean;
  confirmOpen: boolean;
  confirmMessage: string;
  selectFiles: (accepted: File[], rejected: V2RejectedFile[]) => void;
  downloadTemplate: () => void;
  chooseAnother: () => void;
  requestSubmit: () => void;
  cancelSubmit: () => void;
  confirmSubmit: () => void;
  /** Bản sửa trên giao diện (ô và dòng bỏ qua) */
  edits: EmployeeImportEdits;
  /** Tên theo số dòng, nhớ từ mọi lần kiểm tra (để khu "Đã bỏ qua" vẫn hiện tên) */
  rowNames: Record<number, string>;
  /** Mã chi nhánh cho ô sửa "Nơi làm việc" */
  branchOptions: V2ComboboxOption[];
  /** Mã ngân hàng cho ô sửa "Ngân hàng" */
  bankOptions: V2ComboboxOption[];
  /** Phòng ban, hình thức (theo nhãn) cho ô sửa cùng tên */
  catalogOptions: Record<string, V2ComboboxOption[]>;
}

export interface EmployeeImportDrawerViewProps {
  open: boolean;
  t: EmployeeImportTranslate;
  state: EmployeeImportDrawerState;
  onClose: () => void;
}
