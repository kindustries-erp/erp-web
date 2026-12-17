/** Biển số đã từng làm (`GET /cases-garage/plate-suggest`), kèm phiếu gần nhất của biển đó. */
export interface GarageCasePlateSuggestion {
  caseId: string;
  caseCode: string | null;
  licensePlate: string;
  customerName: string | null;
  customerPhone: string | null;
  customerCode: string | null;
  vehicleBrandName: string | null;
  vehicleModelName: string | null;
  issuedAt: string | null;
  /** Ghi chú sửa chữa gần nhất có nội dung của biển (có thể ở phiếu cũ hơn phiếu gần nhất). */
  lastCompletionNote?: GarageCasePlateCompletionNote | null;
}

/** Ghi chú sửa chữa của một phiếu cũ, nhắc lại khi tạo phiếu mới cùng biển. */
export interface GarageCasePlateCompletionNote {
  note: string;
  caseId: string;
  caseCode: string | null;
  completedAt: string | null;
}

/** Tra biển số đã làm ở form tạo phiếu; tầng module cấp (gọi API, tải phiếu cũ rồi điền bản nháp). */
export interface GarageCasePlateLookup {
  suggest: (q: string) => Promise<GarageCasePlateSuggestion[]>;
  pick: (suggestion: GarageCasePlateSuggestion) => void;
  /** Ghi chú sửa chữa lần trước của biển vừa chọn; hiện dưới Yêu cầu của khách. */
  previousNote?: GarageCasePlateCompletionNote | null;
  /** Gõ lại biển số: bỏ ghi chú lần trước. */
  clearPreviousNote?: () => void;
  /** Mở drawer chi tiết phiếu cũ (chồng lên form, không mất bản nháp). */
  onOpenCase?: (caseId: string) => void;
}
