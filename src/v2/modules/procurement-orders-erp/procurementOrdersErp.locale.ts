import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ riêng của Đơn mua chung. Khóa: `v2.procurementOrdersErp.*` */
registerV2ModuleLocale("procurementOrdersErp", {
  vi: {
    title: "Đơn mua chung",
    description:
      "Mua tài sản, công cụ dụng cụ và dịch vụ cho các chi nhánh. Phát hành đơn trước, rồi xác nhận đã nhận để tạo thẻ tài sản.",
    create: "Tạo đơn mua",
    receipt: {
      title: "Nhận hàng và hóa đơn",
      accept: "Xác nhận đã nhận",
      accepted: "Đã xác nhận nhận hàng",
      failed: "Không thực hiện được",
      remaining: "Còn phải nhận",
      qty: "Số lượng nhận",
      date: "Ngày nhận",
      invoice: "Hóa đơn mua",
      invoiceStatus: {
        PENDING: "Có hoặc chờ hóa đơn",
        NONE: "Không có hóa đơn",
      },
      invoiceLinked: "Đã gắn hóa đơn mua",
      invoiceUnlinked: "Đã gỡ hóa đơn mua",
      hint: "Mỗi tài sản nhận thành một thẻ nháp. Bút toán ghi tăng tự sinh và chờ kế toán duyệt.",
      void: "Hủy nhận",
      voidTitle: "Hủy lần nhận này?",
      voided: "Đã hủy lần nhận",
      assets: "Thẻ tài sản",
      assetStatus: {
        DRAFT: "Nháp",
        IN_USE: "Đang dùng",
        DISPOSED: "Đã giảm",
      },
    },
  },
  en: {
    title: "Company purchase orders",
    description:
      "Buy assets, tools and services for every branch. Issue the order first, then confirm receipt to create asset cards.",
    create: "New order",
    receipt: {
      title: "Receipt and invoice",
      accept: "Confirm received",
      accepted: "Receipt confirmed",
      failed: "The action could not be completed",
      remaining: "Left to receive",
      qty: "Quantity received",
      date: "Received on",
      invoice: "Purchase invoice",
      invoiceStatus: {
        PENDING: "Invoiced or awaiting invoice",
        NONE: "No invoice",
      },
      invoiceLinked: "Purchase invoice linked",
      invoiceUnlinked: "Purchase invoice unlinked",
      hint: "Each asset received becomes a draft card. The entry is generated and waits for accounting approval.",
      void: "Undo",
      voidTitle: "Undo this receipt?",
      voided: "Receipt undone",
      assets: "Asset cards",
      assetStatus: {
        DRAFT: "Draft",
        IN_USE: "In use",
        DISPOSED: "Retired",
      },
    },
  },
});
