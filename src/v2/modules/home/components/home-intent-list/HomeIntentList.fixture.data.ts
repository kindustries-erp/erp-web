import type { HomeIntentView } from "./HomeIntentList.type";

export const INTENTS_FIXTURE: HomeIntentView[] = [
  {
    id: "payment-request",
    status: "partial",
    question: "Tạo đề nghị mua hàng, dịch vụ để sếp duyệt",
    keywords: ["đề nghị thanh toán"],
    steps: ["Mở “Mua hàng Garage”, bấm “Tạo đề nghị”."],
    workaround: "Khoản mua ngoài xưởng chưa có đề nghị thanh toán riêng.",
    targets: [
      {
        key: "garage-procurement:requests",
        label: "Mua hàng Garage",
        href: "/garage-procurement?tab=requests",
        onOpen: () => undefined,
      },
      {
        key: "opex",
        label: "Chi phí vận hành",
        href: "/opex",
        lockedReason: "Bạn chưa có quyền mở trang này",
        onOpen: () => undefined,
      },
    ],
  },
  {
    id: "accrual",
    status: "missing",
    question: "Trích trước doanh thu, chi phí",
    keywords: ["trích trước"],
    steps: [],
    workaround: "Phần mềm chưa có bút toán tự nhập.",
    targets: [],
  },
  {
    id: "stock-in-out",
    status: "available",
    question: "Nhập kho, xuất kho",
    keywords: ["phiếu nhập"],
    steps: ["Mở “Chứng từ kho”."],
    targets: [],
  },
];
