import type { GuideFlowText, GuideLocale } from "../guide.type";
import {
  netoffActionsEn,
  netoffActionsVi,
  statementEn,
  statementVi,
} from "./shared.text.data";

export const SALES_TEXT: Record<GuideLocale, GuideFlowText> = {
  vi: {
    title: "Bán ra và thu tiền",
    lead: "Ví dụ: bán cho Công ty ABC 11.000.000đ gồm VAT, khách mới chuyển 8.000.000đ.",
    lanes: { accountant: "Kế toán", system: "Phần mềm tự làm" },
    phases: {
      document: "Lấy hóa đơn",
      classify: "Phân loại",
      money: "Tiền về",
      netoff: "Cấn trừ",
      debt: "Theo dõi nợ",
      done: "Xong",
    },
    nodes: {
      get: {
        title: "Lấy hóa đơn bán ra",
        brief: "Từ Tổng cục Thuế",
        actions: [
          "Mở tab “{tab}”",
          "Bấm “{sync}”",
          "Chọn “{source}”. Có file XML sẵn thì chọn “{file}”",
          "Chọn “{period}”",
          "Bấm “{start}” và chờ chạy xong",
        ],
        result: "Hóa đơn 125 của Công ty ABC có trong danh sách",
      },
      owe: {
        title: "Ghi nợ khách hàng",
        brief: "ABC nợ 11.000.000đ",
        result: "Công ty ABC nợ 11.000.000đ",
      },
      classify: {
        title: "Gán phân loại",
        brief: "Để biết hạch toán vào đâu",
        actions: [
          "Bấm con mắt cạnh số hóa đơn (“{view}”)",
          "Bấm “{edit}”. Chưa bấm mà chọn thì không được lưu",
          "Chọn “{category}”",
          "Bấm “{save}”",
        ],
        result: "Hóa đơn sẵn sàng để tạo bút toán",
      },
      statement: statementVi,
      netoff: {
        title: "Ghép tiền với hóa đơn",
        brief: "Cấn 8.000.000đ vào HĐ 125",
        actions: netoffActionsVi("8.000.000đ vào hóa đơn 125"),
        result: "Dòng tiền chuyển sang đã cấn trừ",
        example: {
          head: ["Công ty ABC", "Phát sinh", "Còn nợ"],
          rows: [
            ["Có hóa đơn 125", "+11.000.000đ", "11.000.000đ"],
            ["Cấn khoản khách chuyển", "−8.000.000đ", "3.000.000đ"],
          ],
        },
        cases: [
          "Khách chuyển dư: phần dư nằm lại trên đối tượng, cấn vào hóa đơn sau lúc nào cũng được.",
          "Một lần chuyển trả nhiều hóa đơn: “Phân bổ tự động” rải vào hóa đơn cũ nhất trước, sửa được từng dòng.",
          "Cấn nhầm: mở lại dòng tiền, bấm “Gỡ” ở phần đã cấn trừ. Công nợ trở lại như trước.",
        ],
      },
      reduce: {
        title: "Trừ công nợ",
        brief: "ABC còn nợ 3.000.000đ",
        result: "11.000.000 − 8.000.000 = còn nợ 3.000.000đ",
      },
      debts: {
        title: "Theo dõi công nợ",
        brief: "Nhắc khách trả 3.000.000đ",
        actions: [
          "Mở tab “{tab}”",
          "Bấm tên khách hàng",
          "Xem từng hóa đơn còn nợ và số ngày nợ",
        ],
        result: "Biết hóa đơn nào còn nợ bao nhiêu",
        cases: [
          "Tiền đã về mà nợ chưa giảm: khoản tiền chưa được cấn trừ với hóa đơn.",
        ],
      },
      settled: {
        title: "Hết nợ",
        brief: "Hóa đơn đã thu đủ",
        result: "Khách trả đủ thì hóa đơn không còn trong danh sách nợ",
      },
    },
    decisions: { paid: "Khách trả đủ chưa?" },
    branches: { yes: "Rồi", no: "Chưa" },
  },
  en: {
    title: "Sales and receipts",
    lead: "Example: you sell to ABC for 11,000,000đ including VAT and the customer pays 8,000,000đ so far.",
    lanes: { accountant: "Accountant", system: "Done by the system" },
    phases: {
      document: "Get invoices",
      classify: "Classify",
      money: "Money arrives",
      netoff: "Match",
      debt: "Follow up",
      done: "Done",
    },
    nodes: {
      get: {
        title: "Get sales invoices",
        brief: "From the tax authority",
        actions: [
          "Open the “{tab}” tab",
          "Click “{sync}”",
          "Choose “{source}”. If you already have XML files, choose “{file}”",
          "Choose “{period}”",
          "Click “{start}” and wait for it to finish",
        ],
        result: "Invoice 125 for ABC is in the list",
      },
      owe: {
        title: "Record the debt",
        brief: "ABC owes 11,000,000đ",
        result: "ABC owes 11,000,000đ",
      },
      classify: {
        title: "Set the category",
        brief: "Decides the accounts used",
        actions: [
          "Click the eye next to the invoice number (“{view}”)",
          "Click “{edit}”. Without it, your choice is not saved",
          "Choose “{category}”",
          "Click “{save}”",
        ],
        result: "The invoice is ready for journal entries",
      },
      statement: statementEn,
      netoff: {
        title: "Match money to invoice",
        brief: "8,000,000đ to invoice 125",
        actions: netoffActionsEn("8,000,000đ to invoice 125"),
        result: "The payment is now marked as matched",
        example: {
          head: ["ABC", "Change", "Still owed"],
          rows: [
            ["Invoice 125 arrives", "+11,000,000đ", "11,000,000đ"],
            ["Payment is matched", "−8,000,000đ", "3,000,000đ"],
          ],
        },
        cases: [
          "The customer overpaid: the extra stays with the customer and can be matched to a later invoice at any time.",
          "One payment covers several invoices: automatic matching fills the oldest first, and you can change each line.",
          "Matched by mistake: open the payment again and remove the match. The debt goes back to what it was.",
        ],
      },
      reduce: {
        title: "Reduce the debt",
        brief: "ABC still owes 3,000,000đ",
        result: "11,000,000 − 8,000,000 leaves 3,000,000đ owed",
      },
      debts: {
        title: "Follow up on debts",
        brief: "Ask for the last 3,000,000đ",
        actions: [
          "Open the “{tab}” tab",
          "Click the customer name",
          "See each unpaid invoice and how old it is",
        ],
        result: "You know which invoice is unpaid and by how much",
        cases: [
          "The money arrived but the debt did not drop: the payment has not been matched to an invoice.",
        ],
      },
      settled: {
        title: "Fully paid",
        brief: "Invoice collected",
        result: "Once fully paid, the invoice leaves the debt list",
      },
    },
    decisions: { paid: "Paid in full?" },
    branches: { yes: "Yes", no: "No" },
  },
};
