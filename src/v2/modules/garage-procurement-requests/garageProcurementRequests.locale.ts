import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ riêng của Đề nghị mua hàng garage. Khóa: `v2.garageProcurementRequests.*` */
registerV2ModuleLocale("garageProcurementRequests", {
  vi: {
    title: "Đề nghị mua hàng Garage",
    tab: "Đề nghị mua hàng",
    create: "Tạo đề nghị",
    actionCreate: "Tạo đề nghị mua hàng",
    description: "Đề nghị mua phụ tùng, duyệt trước khi lập đơn mua",
    ai: { unitNote: "ĐVT: {{unit}}" },
    itemType: {
      VF: "Phụ tùng VinFast",
      PT: "Phụ tùng khác",
      VT: "Vật tư tiêu hao",
      DV: "Dịch vụ",
      CK: "Chiết khấu",
      CCDC: "Công cụ dụng cụ",
      HC: "Hành chính",
    },
  },
  en: {
    title: "Garage Purchase Requests",
    tab: "Purchase Requests",
    create: "New Request",
    actionCreate: "Create Purchase Request",
    description: "Spare-part purchase requests, approved before ordering",
    ai: { unitNote: "Unit: {{unit}}" },
    itemType: {
      VF: "VinFast parts",
      PT: "Other parts",
      VT: "Consumables",
      DV: "Services",
      CK: "Discount",
      CCDC: "Tools",
      HC: "Office supplies",
    },
  },
});
