/** Các bản in A4 và file Excel báo giá của phiếu dịch vụ, chọn ở menu In báo giá. */
export enum GarageCasePrintKind {
  REPAIR_QUOTE = "repairQuote",
  EXPECTED_PROFIT = "expectedProfit",
  /** Quyết toán lệnh: chỉ phiếu xe bảo hiểm. */
  INSURANCE_SETTLEMENT = "insuranceSettlement",
  /** Không in: tải file Excel Báo giá sửa chữa do server dựng (phiếu đã lưu). */
  REPAIR_QUOTE_EXCEL = "repairQuoteExcel",
}
