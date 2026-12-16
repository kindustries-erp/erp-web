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
}

/** Tra biển số đã làm ở form tạo phiếu; tầng module cấp (gọi API, tải phiếu cũ rồi điền bản nháp). */
export interface GarageCasePlateLookup {
  suggest: (q: string) => Promise<GarageCasePlateSuggestion[]>;
  pick: (suggestion: GarageCasePlateSuggestion) => void;
}
