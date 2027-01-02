import type { GuideNodeText } from "../guide.type";

/** Lời của các bước lặp lại ở nhiều lưu đồ. */
export const statementVi: GuideNodeText = {
  title: "Nhập sao kê",
  brief: "File tải từ ngân hàng",
  actions: [
    "Mở tab “{tab}”",
    "Bấm mũi tên cạnh “{create}”, chọn “{import}”",
    "Chọn “{account}”",
    "Chọn file ở “{files}”",
    "Bấm “{check}” để xem trước, lúc này chưa ghi gì",
    "Đúng số dòng thì bấm nút Import ở góc dưới",
  ],
  result: "Có giao dịch thu 8.000.000đ của Công ty ABC, chưa cấn trừ",
};
export const statementEn: GuideNodeText = {
  title: "Import the statement",
  brief: "File from the bank",
  actions: [
    "Open the “{tab}” tab",
    "Click the arrow next to “{create}” and choose “{import}”",
    "Choose “{account}”",
    "Pick the file under “{files}”",
    "Click “{check}” to preview; nothing is saved yet",
    "If the row count is right, click the Import button at the bottom",
  ],
  result: "An 8,000,000đ receipt from ABC appears, not matched yet",
};

export const netoffActionsVi = (amount: string) => [
  "Mở tab “{tab}”",
  "Rê chuột vào dòng tiền, bấm “{view}”",
  "Bấm “{distribute}” để phần mềm tự chọn hóa đơn cũ nhất",
  `Xem lại số tiền cấn: ${amount}. Sửa được nếu cần`,
  "Bấm “{submit}” rồi xác nhận",
];
export const netoffActionsEn = (amount: string) => [
  "Open the “{tab}” tab",
  "Hover the payment row and click “{view}”",
  "Click “{distribute}” to pick the oldest invoices first",
  `Check the amount to match: ${amount}. You can change it`,
  "Click “{submit}” and confirm",
];
