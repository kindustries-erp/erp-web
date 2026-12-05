import { registerV2ModuleLocale } from "@/v2/shared/locales";

/**
 * Chữ hiển thị dùng chung của họ garage-customers. Khóa dạng `v2.garageCustomers.*`.
 * Chữ của bảng và drawer khách nằm ở `garageCustomersPage.locale.ts`.
 */
registerV2ModuleLocale("garageCustomers", {
  vi: {
    phoneField: {
      label: "Số điện thoại",
      placeholder: "912 345 678",
      hint: "Nhập 9 số sau +84; gõ từ 3 số để chọn khách đã có",
      checking: "Đang kiểm tra số điện thoại...",
      existing: "Khách cũ",
      new: "Khách mới: lưu phiếu sẽ tạo khách hàng",
      invalid: "Số điện thoại cần đủ 9 số sau +84",
    },
  },
  en: {
    phoneField: {
      label: "Phone number",
      placeholder: "912 345 678",
      hint: "Enter 9 digits after +84; type 3+ digits to pick an existing customer",
      checking: "Checking phone number...",
      existing: "Existing customer",
      new: "New customer: saving will create the customer",
      invalid: "Phone number needs 9 digits after +84",
    },
  },
});
