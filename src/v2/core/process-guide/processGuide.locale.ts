import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ dùng chung của họ process-guide, khóa `v2.processGuide.*`. */
registerV2ModuleLocale("processGuide", {
  vi: {
    step: "Bước {{no}}: {{title}}",
    steps: "Các bước",
    example: "Ví dụ (số liệu mẫu)",
    sample: "Ảnh minh họa dùng số liệu mẫu",
    cases: "Trường hợp hay gặp",
    outdated: "Đang cập nhật",
    outdatedHint:
      "Màn hình vừa thay đổi, hướng dẫn của bước này có thể chưa khớp.",
    previous: "Trước",
    next: "Sau",
    position: "Thao tác {{no}}/{{total}}",
    boardLabel: "Lưu đồ {{title}}",
  },
  en: {
    step: "Step {{no}}: {{title}}",
    steps: "Steps",
    example: "Example (sample figures)",
    sample: "The screenshots use sample figures",
    cases: "Common situations",
    outdated: "Being updated",
    outdatedHint:
      "This screen has just changed, so the steps here may not match yet.",
    previous: "Back",
    next: "Next",
    position: "Action {{no}}/{{total}}",
    boardLabel: "Flowchart: {{title}}",
  },
});
