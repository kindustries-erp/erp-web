import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

/** Chữ của ghi chú sửa chữa khi hoàn thành phiếu (`v2.garageCaseCompletionNote.*`). */
export const garageCaseCompletionNoteLocale: V2ModuleLocale = {
  vi: {
    title: "Hoàn thành {{subject}}",
    label: "Ghi chú sửa chữa",
    placeholder: "Ví dụ: lần sau kiểm tra lại má phanh trước",
    hint: "Không bắt buộc. In trên báo giá sửa chữa (PDF, Excel) và nhắc lại khi tạo phiếu mới cho xe này.",
    back: "Quay lại",
    confirm: "Hoàn thành",
    tooLong: "Ghi chú tối đa {{max}} ký tự",
    previous: "Ghi chú lần trước",
    openCase: "Mở phiếu {{code}}",
    printLabel: "Ghi chú",
  },
  en: {
    title: "Complete {{subject}}",
    label: "Repair note",
    placeholder: "E.g. check the front brake pads next visit",
    hint: "Optional. Printed on the repair quote (PDF, Excel) and shown again when a new service case is created for this vehicle.",
    back: "Back",
    confirm: "Complete",
    tooLong: "Note can be at most {{max}} characters",
    previous: "Previous note",
    openCase: "Open case {{code}}",
    printLabel: "Note",
  },
};

registerV2ModuleLocale(
  "garageCaseCompletionNote",
  garageCaseCompletionNoteLocale,
);
