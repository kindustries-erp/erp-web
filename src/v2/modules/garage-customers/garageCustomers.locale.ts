import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ riêng của trang Khách hàng garage; chữ bảng và drawer nằm ở lõi garage-customers */
registerV2ModuleLocale("garageCustomerProfiles", {
  vi: {
    title: "Khách hàng garage",
    description:
      "Hồ sơ khách garage theo số điện thoại, xe, lịch sử phiếu và công nợ",
    create: "Thêm khách hàng",
    list: "Danh sách",
    empty: "Chưa có khách hàng",
    deleteTitle: "Xác nhận xóa",
    deleteMessage: "Bạn có chắc muốn xóa khách hàng {{name}}?",
    deleteLabel: "Xóa",
  },
  en: {
    title: "Garage customers",
    description:
      "Garage customer profiles by phone, vehicles, ticket history and debt",
    create: "Add customer",
    list: "List",
    empty: "No customers yet",
    deleteTitle: "Confirm deletion",
    deleteMessage: "Are you sure you want to delete customer {{name}}?",
    deleteLabel: "Delete",
  },
});
