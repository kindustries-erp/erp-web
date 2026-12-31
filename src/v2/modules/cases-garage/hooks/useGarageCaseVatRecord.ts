import * as React from "react";
import type { GarageCaseDetail } from "@/v2/core/cases-garage";
import { useDefaultVatRate } from "@/v2/modules/vat-rate-settings";

/**
 * Gắn thuế suất VAT mặc định vào phiếu để mọi phép tính và bản in dùng chung. Lấy theo ngày hoàn thành
 * (`completedAt` đang nhập, không có thì ngày đã lưu); chưa hoàn thành thì theo hôm nay, như erp-api.
 */
export function useGarageCaseVatRecord<T extends GarageCaseDetail | undefined>(
  record: T,
  completedAt: string | null | undefined = record?.completedAt,
): T {
  const defaultVatRate = useDefaultVatRate(completedAt || null);
  return React.useMemo(
    () => (record ? { ...record, defaultVatRate } : record),
    [record, defaultVatRate],
  );
}
