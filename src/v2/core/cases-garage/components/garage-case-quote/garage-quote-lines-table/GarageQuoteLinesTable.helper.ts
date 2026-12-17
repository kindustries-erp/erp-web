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

/** Số trên dòng báo giá; chưa có thì "—". */
export const formatQuoteNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? "—" : value.toLocaleString("vi-VN");
