/** Các bản in A4 và file Excel của phiếu dịch vụ, chọn ở menu In báo giá. */
export enum GarageCasePrintKind {
  REPAIR_QUOTE = "repairQuote",
  /** Lệnh sửa chữa giao xưởng: không có giá, để trống cột Đơn giá, KTV, Ghi chú để ghi tay. */
  REPAIR_ORDER = "repairOrder",
  EXPECTED_PROFIT = "expectedProfit",
  /** Quyết toán lệnh: mọi phiếu Hoàn thành; xe thường thì phần bảo hiểm bằng 0. */
  INSURANCE_SETTLEMENT = "insuranceSettlement",
  /** Không in: tải file Excel Báo giá sửa chữa do server dựng (phiếu đã lưu). */
  REPAIR_QUOTE_EXCEL = "repairQuoteExcel",
  /** Không in: tải file Excel Quyết toán lệnh do server dựng, cùng bố cục bản in. */
  INSURANCE_SETTLEMENT_EXCEL = "insuranceSettlementExcel",
}
