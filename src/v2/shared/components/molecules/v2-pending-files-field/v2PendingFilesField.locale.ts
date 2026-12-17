import { registerV2ModuleLocale } from "@/v2/shared/locales";

registerV2ModuleLocale("pendingFiles", {
  vi: {
    label: "Đính kèm tài liệu",
    limit: "Tối đa {{max}} tệp",
    full: "Đã đủ {{max}} tệp",
    rejected: "Một số tệp bị bỏ qua (sai loại, quá lớn hoặc vượt số lượng)",
    remove: "Bỏ tệp {{name}}",
  },
  en: {
    label: "Attach documents",
    limit: "Up to {{max}} files",
    full: "{{max}} files reached",
    rejected:
      "Some files were skipped (wrong type, too large or over the limit)",
    remove: "Remove {{name}}",
  },
});
