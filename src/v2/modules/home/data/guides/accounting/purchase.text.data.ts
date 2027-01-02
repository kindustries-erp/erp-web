import type { GuideFlowText, GuideLocale } from "../guide.type";
import { netoffActionsEn, netoffActionsVi } from "./shared.text.data";

export const PURCHASE_TEXT: Record<GuideLocale, GuideFlowText> = {
  vi: {
    title: "Mua vào và chi tiền",
    lead: "Ví dụ: mua văn phòng phẩm của Minh Phát 5.500.000đ gồm VAT và đã chuyển khoản đủ.",
    lanes: {
      supplier: "Nhà cung cấp",
      accountant: "Kế toán",
      system: "Phần mềm tự làm",
    },
    phases: {
      check: "Kiểm tra",
      document: "Lấy hóa đơn",
      classify: "Phân loại",
      netoff: "Cấn trừ",
      debt: "Theo dõi nợ",
    },
    nodes: {
      ask: {
        title: "Gửi hóa đơn",
        brief: "Kế toán nhắc, chờ hóa đơn về",
        result: "Nhà cung cấp xuất hóa đơn thì mới lấy về được",
        cases: [
          "Mua ngoài xưởng cần sếp duyệt: phần mềm chưa có đề nghị thanh toán riêng, tạm thời xin duyệt ngoài phần mềm.",
        ],
      },
      get: {
        title: "Lấy hóa đơn mua vào",
        brief: "Từ Tổng cục Thuế",
        actions: [
          "Mở tab “{tab}”",
          "Bấm “{sync}”",
          "Chọn “{source}”. Có file XML sẵn thì chọn “{file}”",
          "Chọn “{period}”",
          "Bấm “{start}” và chờ chạy xong",
        ],
        result: "Hóa đơn 88 của Minh Phát có trong danh sách",
      },
      owe: {
        title: "Ghi nợ nhà cung cấp",
        brief: "Mình nợ 5.500.000đ",
        result: "Mình nợ Minh Phát 5.500.000đ",
      },
      classify: {
        title: "Gán phân loại",
        brief: "Để biết hạch toán vào đâu",
        actions: [
          "Bấm con mắt cạnh số hóa đơn (“{view}”)",
          "Chọn “{category}”, phần mềm lưu ngay",
        ],
        result: "Hóa đơn sẵn sàng để tạo bút toán",
      },
      netoff: {
        title: "Ghép tiền với hóa đơn",
        brief: "Cấn 5.500.000đ vào HĐ 88",
        actions: netoffActionsVi("5.500.000đ vào hóa đơn 88"),
        result: "Khoản chi chuyển sang đã cấn trừ",
        example: {
          head: ["Minh Phát", "Phát sinh", "Còn phải trả"],
          rows: [
            ["Có hóa đơn 88", "+5.500.000đ", "5.500.000đ"],
            ["Cấn khoản đã chuyển", "−5.500.000đ", "0đ"],
          ],
        },
        cases: [
          "Chưa thấy khoản đã chi: nhập sao kê trước, xem lưu đồ “Sao kê và sổ quỹ”.",
          "Trả bằng tiền mặt: ghi phiếu chi ở Sổ quỹ rồi cấn trừ như chuyển khoản.",
          "Trả trước khi có hóa đơn: để khoản tiền trên đối tượng, có hóa đơn rồi cấn.",
        ],
      },
      reduce: {
        title: "Trừ công nợ",
        brief: "Hết nợ Minh Phát",
        result: "5.500.000 − 5.500.000 = 0đ, hết nợ",
      },
      debts: {
        title: "Xem nợ còn lại",
        brief: "Còn ai chưa trả",
        actions: [
          "Mở tab “{tab}”",
          "Bấm tên nhà cung cấp",
          "Xem từng hóa đơn chưa trả và số ngày nợ",
        ],
        result: "Biết còn phải trả ai, bao nhiêu",
      },
    },
    decisions: { issued: "Có hóa đơn chưa?" },
    branches: { yes: "Có", no: "Chưa" },
  },
  en: {
    title: "Purchases and payments",
    lead: "Example: you buy office supplies from Minh Phát for 5,500,000đ including VAT and have paid in full.",
    lanes: {
      supplier: "Supplier",
      accountant: "Accountant",
      system: "Done by the system",
    },
    phases: {
      check: "Check",
      document: "Get invoices",
      classify: "Classify",
      netoff: "Match",
      debt: "Follow up",
    },
    nodes: {
      ask: {
        title: "Send the invoice",
        brief: "Remind them and wait",
        result: "You can only fetch it after the supplier issues it",
        cases: [
          "Purchases outside the workshop that need approval: there is no payment request yet, so ask for approval outside the system.",
        ],
      },
      get: {
        title: "Get purchase invoices",
        brief: "From the tax authority",
        actions: [
          "Open the “{tab}” tab",
          "Click “{sync}”",
          "Choose “{source}”. If you already have XML files, choose “{file}”",
          "Choose “{period}”",
          "Click “{start}” and wait for it to finish",
        ],
        result: "Invoice 88 from Minh Phát is in the list",
      },
      owe: {
        title: "Record the debt",
        brief: "You owe 5,500,000đ",
        result: "You owe Minh Phát 5,500,000đ",
      },
      classify: {
        title: "Set the category",
        brief: "Decides the accounts used",
        actions: [
          "Click the eye next to the invoice number (“{view}”)",
          "Choose “{category}”; it is saved right away",
        ],
        result: "The invoice is ready for journal entries",
      },
      netoff: {
        title: "Match money to invoice",
        brief: "5,500,000đ to invoice 88",
        actions: netoffActionsEn("5,500,000đ to invoice 88"),
        result: "The payment is now marked as matched",
        example: {
          head: ["Minh Phát", "Change", "Still to pay"],
          rows: [
            ["Invoice 88 arrives", "+5,500,000đ", "5,500,000đ"],
            ["Payment is matched", "−5,500,000đ", "0đ"],
          ],
        },
        cases: [
          "You cannot find the payment: import the statement first, see “Statements and cash book”.",
          "Paid in cash: record a cash payment in the cash book, then match it the same way.",
          "Paid before the invoice arrives: leave the money with the supplier and match it later.",
        ],
      },
      reduce: {
        title: "Reduce the debt",
        brief: "Nothing left to pay",
        result: "5,500,000 − 5,500,000 leaves nothing owed",
      },
      debts: {
        title: "See what is left",
        brief: "Who still needs paying",
        actions: [
          "Open the “{tab}” tab",
          "Click the supplier name",
          "See each unpaid invoice and how old it is",
        ],
        result: "You know who to pay and how much",
      },
    },
    decisions: { issued: "Invoice issued?" },
    branches: { yes: "Yes", no: "No" },
  },
};
