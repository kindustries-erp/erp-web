import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ dùng chung của họ process-guide, khóa `v2.processGuide.*`. */
registerV2ModuleLocale("processGuide", {
  vi: {
    step: "Bước {{no}}: {{title}}",
    example: "Ví dụ bằng số",
    cases: "Trường hợp hay gặp",
    outdated: "Đang cập nhật",
    outdatedHint:
      "Màn hình vừa thay đổi, hướng dẫn của bước này có thể chưa khớp.",
    previous: "Trước",
    next: "Sau",
    position: "{{no}}/{{total}}",
    boardLabel: "Lưu đồ {{title}}",
  },
  en: {
    step: "Step {{no}}: {{title}}",
    example: "Worked example",
    cases: "Common situations",
    outdated: "Being updated",
    outdatedHint:
      "This screen has just changed, so the steps here may not match yet.",
    previous: "Back",
    next: "Next",
    position: "{{no}}/{{total}}",
    boardLabel: "Flowchart: {{title}}",
  },
});
