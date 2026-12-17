import { GarageCaseEntrySaveStep } from "@/v2/core/cases-garage";

/** Khóa i18n và chữ mặc định của thông báo khi lưu phiếu dừng ở một bước. */
export const GARAGE_CASE_ENTRY_FAILED_KEYS: Record<
  GarageCaseEntrySaveStep,
  [string, string]
> = {
  [GarageCaseEntrySaveStep.HEADER]: [
    "v2.garageCasesPage.toast.entryFailedHeader",
    "Không lưu được thông tin đầu phiếu",
  ],
  [GarageCaseEntrySaveStep.LINES]: [
    "v2.garageCasesPage.toast.entryFailedLines",
    "Không lưu hết được dòng hạng mục; đã tải lại bảng theo dữ liệu đã lưu",
  ],
  [GarageCaseEntrySaveStep.QUOTE]: [
    "v2.garageCasesPage.toast.entryFailedQuote",
    "Đã lưu hạng mục nhưng không lưu được thông tin báo giá",
  ],
  [GarageCaseEntrySaveStep.CONFIG]: [
    "v2.garageCasesPage.toast.entryFailedConfig",
    "Đã lưu phiếu nhưng không lưu được cấu hình ERP",
  ],
};
