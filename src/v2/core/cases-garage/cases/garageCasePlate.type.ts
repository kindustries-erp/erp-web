/** Xe đã từng làm (`plate-suggest` theo biển số, `customer-suggest` theo tên khách), kèm phiếu gần nhất. */
export interface GarageCasePlateSuggestion {
  caseId: string;
  caseCode: string | null;
  /** Rỗng khi phiếu cũ không có biển số (chỉ ở `customer-suggest`). */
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

/** Tra xe và khách đã làm ở form tạo phiếu; tầng module cấp (gọi API, tải phiếu cũ rồi điền bản nháp). */
export interface GarageCasePlateLookup {
  suggest: (q: string) => Promise<GarageCasePlateSuggestion[]>;
  pick: (suggestion: GarageCasePlateSuggestion) => void;
  /** Khách đã từng sửa chữa theo tên, phiếu mới nhất trước; mỗi xe của khách một dòng. */
  suggestByCustomer: (name: string) => Promise<GarageCasePlateSuggestion[]>;
  /** Điền khách và xe từ phiếu cũ; đang nhập biển số của xe khác thì chỉ điền khách. */
  pickCustomer: (
    suggestion: GarageCasePlateSuggestion,
    currentPlate: string,
  ) => void;
  /** Ghi chú sửa chữa lần trước của biển vừa chọn; hiện dưới Yêu cầu của khách. */
  previousNote?: GarageCasePlateCompletionNote | null;
  /** Gõ lại biển số: bỏ ghi chú lần trước. */
  clearPreviousNote?: () => void;
  /** Mở drawer chi tiết phiếu cũ (chồng lên form, không mất bản nháp). */
  onOpenCase?: (caseId: string) => void;
}
