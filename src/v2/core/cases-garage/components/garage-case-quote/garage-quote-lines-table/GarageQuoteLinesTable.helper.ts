import type { GarageCaseLine } from "../../../cases";

export enum GarageQuoteLineKind {
  PARTS = "parts",
  SERVICES = "services",
}

const SERVICE_TYPE_CODE = "DV";

/** Dòng còn hiệu lực theo thứ tự trên phiếu: `DV` là dịch vụ, còn lại là phụ tùng. */
export function splitGarageQuoteLines(lines: GarageCaseLine[] = []) {
  const active = lines
    .filter((line) => !line.externalDeletedAt)
    .sort((a, b) => a.lineNumber - b.lineNumber);
  const isService = (line: GarageCaseLine) =>
    line.productTypeCode === SERVICE_TYPE_CODE;
  return {
    parts: active.filter((line) => !isService(line)),
    services: active.filter(isService),
  };
}

const sum = (
  lines: GarageCaseLine[],
  value: (line: GarageCaseLine) => number | null,
) => lines.reduce((total, line) => total + (value(line) ?? 0), 0);

/** Số bảo hiểm duyệt đúng như đang lưu; không lấy thành tiền thay khi chưa có số. */
export const approvedByInsurer = (line: GarageCaseLine) =>
  line.isInsurance ? line.insuranceApprovedAmount : null;

export const sumGarageQuoteLines = (lines: GarageCaseLine[]) => ({
  amount: sum(lines, (line) => line.amountBeforeTax),
  insuranceApproved: sum(lines, approvedByInsurer),
  totalCost: sum(lines, (line) => line.totalCost),
});

/** Số trên dòng báo giá; chưa có thì "—". */
export const formatQuoteNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? "—" : value.toLocaleString("vi-VN");

export const formatQuotePercent = (value: number | null | undefined) =>
  value === null || value === undefined ? "—" : `${formatQuoteNumber(value)}%`;

/** Giá vốn 0 nghĩa là chưa phân bổ. */
export const formatQuoteCost = (value: number | null | undefined) =>
  value ? formatQuoteNumber(value) : "—";
