import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

export const garageCaseDebtInvoicesLocale: V2ModuleLocale = {
  vi: {
    party: {
      CUSTOMER: "Khách",
      INSURER: "Bảo hiểm",
      SUPPLIER: "Nhà cung cấp",
      STOCK: "Vật tư xuất kho",
      COMMISSION_BROKER: "Hoa hồng môi giới",
      COMMISSION_ASSESSOR: "Hoa hồng giám định viên",
    },
    review: {
      INVOICE_INACTIVE: "Gỡ hóa đơn này ra rồi cấn hóa đơn đúng.",
      OVER_ALLOCATED:
        "Khoản này đã giảm tiền sau khi cấn. Gỡ bớt hóa đơn cho khớp.",
      DEBT_INACTIVE: "Khoản này không còn hiệu lực. Gỡ hóa đơn ra.",
    },
    crossStatement:
      "Sao kê {{statement}} trả cho khoản này nhưng đang cấn vào hóa đơn {{invoice}} của khoản khác.",
    pick: {
      search: "Tìm số hóa đơn, tên, mã số thuế, số tiền",
      loading: "Đang tải hóa đơn",
      empty: "Không có hóa đơn nào còn cấn được",
      failed: "Không tải được danh sách hóa đơn",
      total: "Tổng",
      remaining: "Còn lại",
      amount: "Số cấn",
      amountOf: "Số cấn của hóa đơn {{code}}",
      select: "Chọn hóa đơn {{code}}",
      linked: "Đã gắn phiếu",
      match: "Khớp tiền",
      overInvoice: "Hóa đơn {{code}} chỉ còn {{amount}}",
      overDebt: "Vượt số còn thiếu {{amount}}",
      amountRequired: "Nhập số tiền cấn",
    },
  },
  en: {
    party: {
      CUSTOMER: "Customer",
      INSURER: "Insurer",
      SUPPLIER: "Supplier",
      STOCK: "Stock materials",
      COMMISSION_BROKER: "Broker commission",
      COMMISSION_ASSESSOR: "Assessor commission",
    },
    review: {
      INVOICE_INACTIVE: "Remove this invoice, then match the correct one.",
      OVER_ALLOCATED:
        "This line was reduced after matching. Remove invoices until it fits.",
      DEBT_INACTIVE: "This line is no longer active. Remove its invoices.",
    },
    crossStatement:
      "Statement {{statement}} pays this line but is netted against invoice {{invoice}} of another line.",
    pick: {
      search: "Search invoice no., name, tax code, amount",
      loading: "Loading invoices",
      empty: "No invoice is available to match",
      failed: "Could not load invoices",
      total: "Total",
      remaining: "Remaining",
      amount: "Amount",
      amountOf: "Amount for invoice {{code}}",
      select: "Select invoice {{code}}",
      linked: "Linked to case",
      match: "Exact amount",
      overInvoice: "Invoice {{code}} has only {{amount}} left",
      overDebt: "Exceeds the missing amount by {{amount}}",
      amountRequired: "Enter the amount",
    },
  },
};

registerV2ModuleLocale("garageCaseDebtInvoices", garageCaseDebtInvoicesLocale);
