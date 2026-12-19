import type { ErpHomeCardGuide } from "../../guide/erpHomeGuide.type";

/** Hướng dẫn mẫu cho spec và story. */
export const GUIDE_FIXTURE: ErpHomeCardGuide = {
  id: "purchasing",
  title: "Đơn mua hàng",
  laneId: "sec-purchasing",
  laneTitle: "Mua hàng",
  purpose: "Lập đơn mua hàng cho nhà cung cấp.",
  steps: ["Chọn nhà cung cấp.", "Thêm dòng hàng.", "Chốt đơn."],
  notes: ["Trạng thái nhập hàng tự đổi theo phiếu nhập."],
  previous: [{ id: "erp-suppliers", title: "Nhà cung cấp" }],
  next: [{ id: "erp-inventory-vouchers", title: "Chứng từ kho" }],
  flows: [
    {
      id: "purchasing",
      letter: "B",
      title: "Mua hàng",
      description: "Nhà cung cấp → đơn mua → nhập kho",
      steps: [
        { from: "Nhà cung cấp", to: "Đơn mua hàng" },
        { from: "Đơn mua hàng", to: "Chứng từ kho" },
      ],
    },
  ],
};
