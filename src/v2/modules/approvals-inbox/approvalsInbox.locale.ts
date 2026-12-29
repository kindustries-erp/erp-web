import { registerV2ModuleLocale } from "@/v2/shared/locales";

const vi = {
  title: "Chờ tôi duyệt",
  description:
    "Chứng từ đang chờ bạn duyệt. Bấm một dòng để mở chứng từ rồi duyệt hoặc từ chối ở đó.",
  empty: "Không có gì đang chờ bạn duyệt",
  loadError: "Không tải được danh sách chờ duyệt",
  truncated:
    "Đang hiện {{limit}} dòng mới nhất của: {{types}}. Duyệt bớt để thấy các dòng cũ hơn.",
  open: "Mở {{docNo}}",
  noDocNo: "(chưa có số)",
  tabs: { all: "Tất cả" },
  types: {
    GARAGE_PROCUREMENT_REQUEST: "Đề nghị mua Garage",
    GARAGE_PROCUREMENT_ORDER: "Đơn mua Garage",
    JOURNAL_ENTRY: "Bút toán",
    GARAGE_CASHFLOW_VOUCHER: "Phiếu thu chi Garage",
    unknown: "Chứng từ khác",
  },
  columns: {
    docType: "Loại",
    docNo: "Số chứng từ",
    summary: "Nội dung",
    amount: "Số tiền",
    requesterName: "Người gửi",
    branchName: "Chi nhánh",
    submittedAt: "Ngày gửi",
  },
};

const en: typeof vi = {
  title: "Awaiting my approval",
  description:
    "Documents waiting for your approval. Click a row to open the document, then approve or reject it there.",
  empty: "Nothing is waiting for your approval",
  loadError: "Could not load the approval list",
  truncated:
    "Showing the latest {{limit}} rows of: {{types}}. Approve some to see older rows.",
  open: "Open {{docNo}}",
  noDocNo: "(no number yet)",
  tabs: { all: "All" },
  types: {
    GARAGE_PROCUREMENT_REQUEST: "Garage purchase request",
    GARAGE_PROCUREMENT_ORDER: "Garage purchase order",
    JOURNAL_ENTRY: "Journal entry",
    GARAGE_CASHFLOW_VOUCHER: "Garage cash voucher",
    unknown: "Other document",
  },
  columns: {
    docType: "Type",
    docNo: "Document no.",
    summary: "Description",
    amount: "Amount",
    requesterName: "Submitted by",
    branchName: "Branch",
    submittedAt: "Submitted on",
  },
};

registerV2ModuleLocale("approvalsInbox", { vi, en });

export const approvalsInboxLocale = { vi, en };
