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
  result: "Các khoản thu, chi nằm trong danh sách, chưa cấn trừ",
  cases: [
    "Nhập trùng file sao kê: dòng đã có tự động bỏ qua.",
    "Nhập nhầm file: mở lại Import sao kê, tab “Lịch sử”, hoàn tác lô đó. Lô đã cấn trừ thì không hoàn tác được.",
    "Ngân hàng khác TCB và BIDV: tải file mẫu, điền vào rồi nhập.",
  ],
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
  result: "Money in and out is listed, not matched yet",
  cases: [
    "Same statement imported twice: existing rows are skipped.",
    "Wrong file: reopen the import, go to its history tab and undo that batch. A batch that has been matched cannot be undone.",
    "Banks other than TCB and BIDV: download the template, fill it in and import it.",
  ],
};

export const netoffActionsVi: string[] = [
  "Mở tab “{tab}”",
  "Rê chuột vào dòng tiền, bấm “{view}”",
  "Bấm “{distribute}” để phần mềm tự chọn hóa đơn cũ nhất",
  "Xem lại số tiền cấn vào từng hóa đơn. Sửa được nếu cần",
  "Bấm “{submit}” rồi xác nhận",
];
export const netoffActionsEn: string[] = [
  "Open the “{tab}” tab",
  "Hover the payment row and click “{view}”",
  "Click “{distribute}” to pick the oldest invoices first",
  "Check the amount matched to each invoice. You can change it",
  "Click “{submit}” and confirm",
];
