import * as React from "react";
import type { V2ModuleTab } from "@/v2/shared/components";
import {
  buildInvoicePageItemColumns,
  type InvoiceDirection,
  type InvoicePartnerItem,
} from "@/v2/core/invoices";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { createPartnerItemFetchOptions } from "../api/queries/useInvoiceColumnOptions";
import { usePartnerItemsQuery } from "../api/queries/useInvoiceDrawerQueries";
import { InvoiceLinesExportButton } from "../components/organisms/invoice-lines-export-button";
import { InvoiceViewSwitch } from "../components/organisms/invoice-view-switch";
import {
  invoiceViewTabKey,
  toItemsExportQuery,
} from "../domain/invoiceView.rule";
import { useInvoiceLinesExport } from "../drawers/panels/useInvoiceLinesExport";
import type { InvoiceMonthDefault } from "../hooks/useInvoiceMonthDefault";
import { INVOICE_DEFAULT_PINNED_FILTERS } from "./InvoiceShapePage.constants";
import type { InvoiceShapePageState } from "./InvoiceShapePage.hook";

const K = "v2.invoices.lineViews";

/** Tab "Theo mặt hàng": gom các dòng cùng mã, tên và ĐVT. */
export const buildInvoiceItemsTab = (
  t: InvoiceShapePageState["t"],
  direction: InvoiceDirection,
  { initialQuery, rememberQuery, resetKey }: InvoiceMonthDefault,
): V2ModuleTab<InvoicePartnerItem> => ({
  key: invoiceViewTabKey(direction, "items"),
  groupWith: invoiceViewTabKey(direction, "invoices"),
  label:
    direction === "IN"
      ? t(`${K}.itemsIn`, "Mặt hàng mua vào")
      : t(`${K}.itemsOut`, "Mặt hàng bán ra"),
  kind: "list",
  resetKey,
  initialQuery,
  useData: (query) => {
    React.useEffect(() => rememberQuery(query), [query]);
    const result = usePartnerItemsQuery({ direction }, query);
    const excel = useInvoiceLinesExport(
      { direction },
      toItemsExportQuery(query),
    );
    return {
      items: result.data?.items ?? [],
      total: result.data?.total ?? 0,
      summaries: result.data?.summaries,
      loading: result.isFetching,
      refetch: () => void result.refetch(),
      note: (
        <InvoiceViewSwitch direction={direction} view="items">
          <InvoiceLinesExportButton
            excel={excel}
            hint={t(
              `${K}.exportItemsHint`,
              "Theo Kỳ và ngày hóa đơn đang lọc, không theo tìm kiếm và bộ lọc khác",
            )}
          />
        </InvoiceViewSwitch>
      ),
    };
  },
  table: {
    tableId: `finance-invoice-items-${direction}`,
    columns: buildInvoicePageItemColumns(t),
    getRowKey: (row) => row.id,
    mode: "server",
    fetchOptions: createPartnerItemFetchOptions({ direction }),
    preferencesStorage: v2ColumnPreferencesStorage,
    viewPresetStorage: v2ViewPresetStorage,
    emptyLabel: t(
      "v2.invoices.partnerLines.emptyItem",
      "Không có mặt hàng nào",
    ),
    toolbar: {
      search: {
        placeholder: t(
          "v2.invoices.partnerLines.searchItem",
          "Tìm mã hàng, tên hàng...",
        ),
      },
      filterPanel: {
        pinnable: true,
        defaultPinnedKeys: INVOICE_DEFAULT_PINNED_FILTERS.items,
      },
      enableFullscreen: true,
    },
  },
});
