import * as React from "react";
import type { InvoiceListFilter } from "@/v2/core/invoices";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

const FILTERS: readonly InvoiceListFilter[] = [
  "all",
  "new",
  "replacement",
  "adjustment",
  "pdf-available",
  "pdf-missing",
];

/** Giá trị lạ hoặc thiếu trên URL thì coi là "Tất cả" */
export const parseInvoiceListFilter = (
  value: string | null,
): InvoiceListFilter => FILTERS.find((item) => item === value) ?? "all";

/**
 * Mục "Bộ lọc" đang chọn của một tab hóa đơn, lưu ở `?<tab>.status=` (`in.status`, `out.status`).
 * Khung cất mọi khóa `<tab>.*` khi sang tab khác, nên chỉ nhận URL khi đúng tab đó đang mở;
 * nếu không, bảng đang ẩn sẽ bị dựng lại và mất bộ lọc.
 */
export function useInvoiceListFilter(tabKey: "in" | "out") {
  const params = useV2SearchParams();
  const fromUrl =
    params.get("tab") === tabKey
      ? parseInvoiceListFilter(params.get(`${tabKey}.status`))
      : null;
  const last = React.useRef<InvoiceListFilter>(fromUrl ?? "all");
  if (fromUrl !== null) last.current = fromUrl;

  const setListFilter = React.useCallback(
    (value: string) => {
      const next = parseInvoiceListFilter(value);
      updateV2SearchParams((search) => {
        if (next === "all") search.delete(`${tabKey}.status`);
        else search.set(`${tabKey}.status`, next);
        search.delete(`${tabKey}.page`);
      });
    },
    [tabKey],
  );

  return { listFilter: last.current, setListFilter };
}
