import {
  CheckResult,
  CheckResultType,
  ReceptionStage,
  ReceptionStatus,
} from "../types/vehicleReception.types";

/** Kết quả chọn được theo kiểu khối (khớp `RESULTS_BY_TYPE` của API). */
export const RESULTS_BY_TYPE: Record<CheckResultType, CheckResult[]> = {
  [CheckResultType.OK_NG]: [CheckResult.OK, CheckResult.NG, CheckResult.NA],
  [CheckResultType.YES_NO]: [CheckResult.YES, CheckResult.NO, CheckResult.NA],
  [CheckResultType.CHECK]: [CheckResult.CHECKED, CheckResult.NA],
};

/** Kết quả cần chú ý (hiện đỏ, có thể bắt buộc ảnh). */
export const isProblemResult = (result: CheckResult | null) =>
  result === CheckResult.NG;

/** Lần nhận sửa được khi DRAFT; lần giao sửa được khi RECEIVED (khớp API). */
export const canEditStage = (
  status: ReceptionStatus,
  stage: ReceptionStage,
): boolean =>
  stage === ReceptionStage.RECEPTION
    ? status === ReceptionStatus.DRAFT
    : status === ReceptionStatus.RECEIVED;

export const canEditHeader = (status: ReceptionStatus) =>
  status === ReceptionStatus.DRAFT || status === ReceptionStatus.RECEIVED;

/** Chỉ đổi kiểu xe khi còn nháp (API sinh lại checklist). */
export const canChangeBodyType = (status: ReceptionStatus) =>
  status === ReceptionStatus.DRAFT;

export enum ReceptionAction {
  RECEIVE = "receive",
  DELIVER = "deliver",
  CANCEL = "cancel",
  DELETE = "delete",
}

/** Hành động chuyển trạng thái được phép theo trạng thái hiện tại. */
export const allowedActions = (status: ReceptionStatus): ReceptionAction[] => {
  switch (status) {
    case ReceptionStatus.DRAFT:
      return [
        ReceptionAction.RECEIVE,
        ReceptionAction.CANCEL,
        ReceptionAction.DELETE,
      ];
    case ReceptionStatus.RECEIVED:
      return [ReceptionAction.DELIVER, ReceptionAction.CANCEL];
    default:
      return [];
  }
};

/**
 * Tạo phiếu dịch vụ (RO) từ phiếu tiếp nhận: phiếu nháp hoặc đã nhận xe, chưa gắn RO (khớp API).
 * Mỗi lần xe vào là một phiếu tiếp nhận, một RO chỉ gắn một phiếu.
 */
export const canCreateCase = (r: {
  status: ReceptionStatus;
  caseId: string | null;
}) =>
  !r.caseId &&
  (r.status === ReceptionStatus.DRAFT || r.status === ReceptionStatus.RECEIVED);

/** Nhãn mức nhiên liệu 0..4. */
export const FUEL_LABELS = ["E", "1/4", "1/2", "3/4", "F"] as const;

export const formatFuelLevel = (level: number | null | undefined) =>
  level == null ? "—" : (FUEL_LABELS[level] ?? "—");
