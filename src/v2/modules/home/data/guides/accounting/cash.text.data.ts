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
    lead: "Ví dụ: chi 2.200.000đ tiền mặt trả phí vận chuyển cho Công ty Sao Mai.",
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
        brief: "Khoản thu, chi tiền mặt",
        actions: [
          "Mở tab “{tab}”",
          "Bấm “{create}”",
          "Chọn “{receipt}” hoặc “{payment}”",
          "Nhập “{amount}”",
          "Chọn “{account}”",
          "Bấm “{save}”",
        ],
        result: "Phiếu nằm trong sổ quỹ",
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
        cases: [
          "Khoản không có hóa đơn: chỉ cần gán mục đích, bỏ qua bước cấn trừ.",
        ],
      },
      netoff: {
        title: "Ghép tiền với hóa đơn",
        brief: "Trừ nợ theo hóa đơn",
        actions: netoffActionsVi,
        result: "Công nợ giảm đúng số tiền đã cấn",
        example: {
          head: ["Công ty Sao Mai", "Phát sinh", "Còn phải trả"],
          rows: [
            ["Có hóa đơn 87", "+2.200.000đ", "2.200.000đ"],
            ["Cấn phiếu chi", "−2.200.000đ", "0đ"],
          ],
        },
        cases: [
          "Mục “Liên kết” chỉ để tra cứu, không trừ nợ. Muốn trừ nợ thì dùng “Cấn trừ”.",
        ],
      },
    },
    decisions: { isCash: "Có phải tiền mặt?" },
    branches: { yes: "Có", no: "Không" },
  },
  en: {
    title: "Statements and cash book",
    lead: "Example: you pay Sao Mai 2,200,000đ in cash for transport.",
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
        brief: "Cash in or out",
        actions: [
          "Open the “{tab}” tab",
          "Click “{create}”",
          "Choose “{receipt}” or “{payment}”",
          "Enter “{amount}”",
          "Choose “{account}”",
          "Click “{save}”",
        ],
        result: "The voucher is in the cash book",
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
        cases: [
          "No invoice for this money: set the purpose and skip matching.",
        ],
      },
      netoff: {
        title: "Match money to invoice",
        brief: "Reduces the debt by invoice",
        actions: netoffActionsEn,
        result: "The debt drops by the amount matched",
        example: {
          head: ["Sao Mai", "Change", "Still to pay"],
          rows: [
            ["Invoice 87 arrives", "+2,200,000đ", "2,200,000đ"],
            ["Voucher is matched", "−2,200,000đ", "0đ"],
          ],
        },
        cases: [
          "Links are for reference only and do not reduce debt. Use matching for that.",
        ],
      },
    },
    decisions: { isCash: "Is it cash?" },
    branches: { yes: "Yes", no: "No" },
  },
};
