import type { ProcurementRequestDetail } from "../procurement.types";
import {
  emptyProcurementLine,
  procurementLineFromDetail,
  toRequestLinePayload,
  validateProcurementLines,
  withoutBlankProcurementLines,
  type ProcurementLineFormValue,
  type ProcurementLinesError,
} from "./procurementLine.form";

export interface ProcurementRequestFormValue {
  branchId: string;
  branchName: string;
  requestDate: string;
  neededDate: string;
  title: string;
  remarks: string;
  lines: ProcurementLineFormValue[];
}

export interface ProcurementRequestFormErrors {
  branchId?: true;
  requestDate?: true;
  title?: true;
  neededDate?: "required" | "beforeRequest";
  lines?: ProcurementLinesError;
}

/** Ngày cần hàng chưa hợp lệ: bỏ trống, hoặc trước ngày đề nghị. */
export const neededDateIssue = (
  form: ProcurementRequestFormValue,
): ProcurementRequestFormErrors["neededDate"] => {
  if (!form.neededDate) return "required";
  return form.neededDate < form.requestDate ? "beforeRequest" : undefined;
};

/**
 * Ngày cần hàng sau khi đổi ngày đề nghị. Đang đồng bộ (trống hoặc bằng ngày đề nghị cũ)
 * thì theo ngày đề nghị mới; người dùng đã sửa lệch thì giữ nguyên.
 */
export const nextNeededDate = (
  prevRequestDate: string,
  neededDate: string,
  nextRequestDate: string,
): string =>
  !neededDate || neededDate === prevRequestDate ? nextRequestDate : neededDate;

/** `linesOptional` (PR Garage): form mới không có dòng nào, người dùng tự thêm. */
export const emptyRequestForm = (
  today: string,
  linesOptional = false,
): ProcurementRequestFormValue => ({
  branchId: "",
  branchName: "",
  requestDate: today,
  neededDate: today,
  title: "",
  remarks: "",
  lines: linesOptional ? [] : [emptyProcurementLine()],
});

/** Dòng sẽ gửi lên: dòng hàng tùy chọn thì bỏ dòng trắng. */
const linesToSend = (
  form: ProcurementRequestFormValue,
  linesOptional: boolean,
): ProcurementLineFormValue[] =>
  linesOptional ? withoutBlankProcurementLines(form.lines) : form.lines;

export const validateRequestForm = (
  form: ProcurementRequestFormValue,
  branchOptional = false,
  linesOptional = false,
  headerRequired = false,
): ProcurementRequestFormErrors => {
  const errors: ProcurementRequestFormErrors = {};
  if (!branchOptional && !form.branchId) errors.branchId = true;
  if (!form.requestDate) errors.requestDate = true;
  if (headerRequired) {
    if (!form.title.trim()) errors.title = true;
    const needed = neededDateIssue(form);
    if (needed) errors.neededDate = needed;
  }
  const linesError = validateProcurementLines(
    linesToSend(form, linesOptional),
    false,
    linesOptional,
  );
  if (linesError) errors.lines = linesError;
  return errors;
};

export const hasRequestFormErrors = (errors: ProcurementRequestFormErrors) =>
  Object.keys(errors).length > 0;

/** Chi nhánh rỗng gửi undefined (tạo) để API không nhận chuỗi rỗng khi là UUID. */
export const toRequestCreatePayload = (
  form: ProcurementRequestFormValue,
  linesOptional = false,
) => ({
  branchId: form.branchId || undefined,
  branchName: form.branchName.trim() || undefined,
  requestDate: form.requestDate,
  neededDate: form.neededDate || undefined,
  title: form.title.trim() || undefined,
  remarks: form.remarks.trim() || undefined,
  lines: linesToSend(form, linesOptional).map(toRequestLinePayload),
});

/**
 * Payload sửa đầu đề khi còn nháp. Trường rỗng gửi null.
 * Chi nhánh chỉ gửi khi tùy chọn (Garage); luồng thường không gửi để giữ hành vi cũ.
 */
export const toRequestHeaderPayload = (
  form: ProcurementRequestFormValue,
  branchOptional = false,
) => ({
  ...(branchOptional
    ? {
        branchId: form.branchId || null,
        branchName: form.branchName.trim() || null,
      }
    : {}),
  requestDate: form.requestDate,
  neededDate: form.neededDate || null,
  title: form.title.trim() || null,
  remarks: form.remarks.trim() || null,
});

/** Đề nghị chỉ thay được dòng khi còn nháp; đầu đề không sửa được sau khi tạo. */
export const toRequestLinesPayload = (
  form: ProcurementRequestFormValue,
  linesOptional = false,
) => linesToSend(form, linesOptional).map(toRequestLinePayload);

const dateOnly = (value: string | null | undefined): string =>
  value ? value.slice(0, 10) : "";

export const requestFormFromDetail = (
  detail: ProcurementRequestDetail,
  linesOptional = false,
): ProcurementRequestFormValue => ({
  branchId: detail.branchId ?? "",
  branchName: detail.branchName ?? "",
  requestDate: dateOnly(detail.requestDate),
  neededDate: dateOnly(detail.neededDate),
  title: detail.title ?? "",
  remarks: detail.remarks ?? "",
  lines: detail.lines.length
    ? detail.lines.map(procurementLineFromDetail)
    : linesOptional
      ? []
      : [emptyProcurementLine()],
});
