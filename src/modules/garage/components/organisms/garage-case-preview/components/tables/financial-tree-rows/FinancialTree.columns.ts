/** Lưới cột chung của tiêu đề và các dòng đối soát; điện thoại xếp dọc thành từng cặp nhãn, giá trị. */
export const FINANCIAL_TREE_GRID =
  "grid gap-x-3 gap-y-1.5 grid-cols-[6.5rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.3fr)_6.5rem_7rem_1.75rem]";

export const FINANCIAL_TREE_COLUMNS = [
  {
    id: "voucher",
    key: "cases.financials.recon.voucher",
    label: "Phiếu thu chi",
  },
  { id: "statement", key: "cases.financials.recon.statement", label: "Sao kê" },
  { id: "invoice", key: "cases.financials.recon.invoice", label: "Hóa đơn" },
  { id: "amount", key: "cases.financials.recon.amount", label: "Số tiền" },
  { id: "status", key: "cases.financials.recon.status", label: "Tình trạng" },
] as const;
