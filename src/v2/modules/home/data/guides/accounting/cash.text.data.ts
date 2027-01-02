import type { GuideFlowText, GuideLocale } from "../guide.type";
import {
  netoffActionsEn,
  netoffActionsVi,
  statementEn,
  statementVi,
} from "./shared.text.data";

export const CASH_TEXT: Record<GuideLocale, GuideFlowText> = {
  vi: {
    title: "Sao kê và sổ quỹ",
    lead: "Ghi mọi khoản tiền vào, ra. Ví dụ tiền mặt: chi 2.200.000đ phí vận chuyển cho Công ty Sao Mai.",
    lanes: { bank: "Tiền ngân hàng", cash: "Tiền mặt" },
    phases: {
      source: "Nguồn tiền",
      record: "Ghi nhận",
      classify: "Phân loại",
      netoff: "Cấn trừ",
    },
    nodes: {
      statement: statementVi,
      voucher: {
        title: "Ghi phiếu thu, chi",
        brief: "Chi 2.200.000đ tiền mặt",
        actions: [
          "Mở tab “{tab}”",
          "Bấm “{create}”",
          "Chọn “{receipt}” hoặc “{payment}”",
          "Nhập “{amount}”",
          "Chọn “{account}”",
          "Bấm “{save}”",
        ],
        result: "Sổ quỹ có phiếu chi 2.200.000đ",
      },
      classify: {
        title: "Gán mục đích",
        brief: "Mục đích, chi nhánh",
        actions: [
          "Mở dòng tiền, bấm “{edit}”",
          "Chọn “{purpose}”",
          "Chọn “{branch}”",
          "Bấm “{save}”",
        ],
        result: "Khoản tiền vào đúng dòng của báo cáo lưu chuyển tiền tệ",
      },
      netoff: {
        title: "Ghép tiền với hóa đơn",
        brief: "Cấn 2.200.000đ vào HĐ 87",
        actions: netoffActionsVi("2.200.000đ vào hóa đơn 87"),
        result: "Công nợ giảm 2.200.000đ",
      },
    },
    decisions: { isCash: "Có phải tiền mặt?" },
    branches: { yes: "Có", no: "Không" },
    cases: [
      "Nhập trùng file sao kê: dòng đã có tự động bỏ qua.",
      "Nhập nhầm file: mở lại Import sao kê, tab “Lịch sử”, hoàn tác lô đó. Lô đã cấn trừ thì không hoàn tác được.",
      "Ngân hàng khác TCB và BIDV: tải file mẫu, điền vào rồi nhập.",
      "Khoản không có hóa đơn: chỉ cần gán mục đích, bỏ qua bước cấn trừ.",
      "Mục “Liên kết” chỉ để tra cứu, không trừ nợ. Muốn trừ nợ thì dùng “Cấn trừ”.",
    ],
  },
  en: {
    title: "Statements and cash book",
    lead: "Record all money in and out. Cash example: pay Sao Mai 2,200,000đ for transport.",
    lanes: { bank: "Bank money", cash: "Cash" },
    phases: {
      source: "Source",
      record: "Record",
      classify: "Classify",
      netoff: "Match",
    },
    nodes: {
      statement: statementEn,
      voucher: {
        title: "Record a cash voucher",
        brief: "Pay 2,200,000đ in cash",
        actions: [
          "Open the “{tab}” tab",
          "Click “{create}”",
          "Choose “{receipt}” or “{payment}”",
          "Enter “{amount}”",
          "Choose “{account}”",
          "Click “{save}”",
        ],
        result: "The cash book has a 2,200,000đ payment",
      },
      classify: {
        title: "Set the purpose",
        brief: "Purpose and branch",
        actions: [
          "Open the payment and click “{edit}”",
          "Choose “{purpose}”",
          "Choose “{branch}”",
          "Click “{save}”",
        ],
        result: "The money lands on the right line of the cash flow report",
      },
      netoff: {
        title: "Match money to invoice",
        brief: "2,200,000đ to invoice 87",
        actions: netoffActionsEn("2,200,000đ to invoice 87"),
        result: "The debt drops by 2,200,000đ",
      },
    },
    decisions: { isCash: "Is it cash?" },
    branches: { yes: "Yes", no: "No" },
    cases: [
      "Same statement imported twice: existing rows are skipped.",
      "Wrong file: reopen the import, go to its history tab and undo that batch. A batch that has been matched cannot be undone.",
      "Banks other than TCB and BIDV: download the template, fill it in and import it.",
      "No invoice for this money: set the purpose and skip matching.",
      "Links are for reference only and do not reduce debt. Use matching for that.",
    ],
  },
};
