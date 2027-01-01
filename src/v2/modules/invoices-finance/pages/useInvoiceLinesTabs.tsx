import * as React from "react";
import type { V2ModuleTab } from "@/v2/shared/components";
import {
  InvoicePartnerLinesNotes,
  buildInvoicePageLineColumns,
  type InvoiceDirection,
  type InvoicePartnerLine,
  type InvoiceRow,
} from "@/v2/core/invoices";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { createPartnerLineFetchOptions } from "../api/queries/useInvoiceColumnOptions";
import { usePartnerLinesQuery } from "../api/queries/useInvoiceDrawerQueries";
import { InvoiceLinesExportButton } from "../components/organisms/invoice-lines-export-button";
import { InvoiceViewSwitch } from "../components/organisms/invoice-view-switch";
import {
  invoiceViewTabKey,
  parseInvoiceLineGroup,
  withInvoiceLineGroup,
  type InvoiceLineGroup,
} from "../domain/invoiceView.rule";
import { useInvoiceLinesExport } from "../drawers/panels/useInvoiceLinesExport";
import {
  useInvoiceMonthDefault,
  type InvoiceMonthDefault,
} from "../hooks/useInvoiceMonthDefault";
import { useTabUrlFilter } from "../hooks/useTabUrlFilter";
import { buildInvoiceItemsTab } from "./invoiceItemsTab";
import { INVOICE_DEFAULT_PINNED_FILTERS } from "./InvoiceShapePage.constants";
import type { InvoiceShapePageState } from "./InvoiceShapePage.hook";

const K = "v2.invoices.lineViews";

type PageState = Pick<
  InvoiceShapePageState,
  "t" | "openDetail" | "branchOptions" | "branchMap"
>;

interface LineGroupState {
  filter: InvoiceLineGroup;
  setFilter: (key: string) => void;
}

/** Tab "Theo dòng hàng": mỗi dòng hàng của mọi hóa đơn cùng chiều. */
const buildLinesTab = (
  { t, openDetail, branchOptions, branchMap }: PageState,
  direction: InvoiceDirection,
  { filter: group, setFilter }: LineGroupState,
  { initialQuery, rememberQuery, resetKey }: InvoiceMonthDefault,
): V2ModuleTab<InvoicePartnerLine> => ({
  key: invoiceViewTabKey(direction, "lines"),
  groupWith: invoiceViewTabKey(direction, "invoices"),
  label:
    direction === "IN"
      ? t(`${K}.linesIn`, "Bảng kê HHDV mua vào")
      : t(`${K}.linesOut`, "Bảng kê HHDV bán ra"),
  kind: "list",
  resetKey,
  initialQuery,
  useData: (tableQuery) => {
    React.useEffect(() => rememberQuery(tableQuery), [tableQuery]);
    const query = withInvoiceLineGroup(tableQuery, group);
    const result = usePartnerLinesQuery({ direction }, query);
    const excel = useInvoiceLinesExport({ direction }, query);
    return {
      items: result.data?.items ?? [],
      total: result.data?.total ?? 0,
      summaries: result.data?.summaries,
      loading: result.isFetching,
      refetch: () => void result.refetch(),
      note: (
        <InvoiceViewSwitch direction={direction} view="lines">
          <InvoiceLinesExportButton
            excel={excel}
            hint={t(`${K}.exportLinesHint`, "Theo tìm kiếm và bộ lọc đang xem")}
          />
        </InvoiceViewSwitch>
      ),
      footnote: result.data && (
        <InvoicePartnerLinesNotes notes={result.data.notes} />
      ),
    };
  },
  table: {
    tableId: `finance-invoice-lines-${direction}`,
    columns: buildInvoicePageLineColumns(t, {
      direction,
      onOpenInvoice: openDetail,
      branchOptions,
      branchMap,
    }),
    getRowKey: (row) => row.id,
    mode: "server",
    fetchOptions: createPartnerLineFetchOptions({ direction }),
    preferencesStorage: v2ColumnPreferencesStorage,
    viewPresetStorage: v2ViewPresetStorage,
    emptyLabel: t("v2.invoices.partnerLines.empty", "Không có dòng hàng nào"),
    onRowClick: (row) => openDetail(row.invoiceId),
    toolbar: {
      filterGroup: {
        title: t("v2.invoices.taxTabs.title", "Bộ lọc"),
        items: [
          { key: "all", label: t(`${K}.allLines`, "Tất cả dòng") },
          { key: "goods", label: t(`${K}.goods`, "Hàng hóa") },
          { key: "discount", label: t(`${K}.discount`, "Chiết khấu") },
        ],
        activeKey: group,
        allKey: "all",
        onChange: setFilter,
      },
      search: {
        placeholder: t(
          `${K}.search`,
          "Tìm số HĐ, đối tác, MST, mã hàng, diễn giải...",
        ),
      },
      filterPanel: {
        pinnable: true,
        defaultPinnedKeys: INVOICE_DEFAULT_PINNED_FILTERS.lines,
      },
      enableFullscreen: true,
    },
  },
});

/** Bốn tab bảng kê HHDV, gộp chung chip với Hóa đơn mua vào và Hóa đơn bán ra. */
export function useInvoiceLinesTabs(
  state: PageState,
): V2ModuleTab<InvoiceRow>[] {
  const inGroup = useTabUrlFilter(
    invoiceViewTabKey("IN", "lines"),
    parseInvoiceLineGroup,
  );
  const outGroup = useTabUrlFilter(
    invoiceViewTabKey("OUT", "lines"),
    parseInvoiceLineGroup,
  );
  const inLines = useInvoiceMonthDefault("IN", "lines", inGroup.filter);
  const outLines = useInvoiceMonthDefault("OUT", "lines", outGroup.filter);
  const inItems = useInvoiceMonthDefault("IN", "items");
  const outItems = useInvoiceMonthDefault("OUT", "items");
  // V2ModulePage chỉ nhận một kiểu dòng cho mọi tab
  return [
    buildLinesTab(state, "IN", inGroup, inLines),
    buildInvoiceItemsTab(state.t, "IN", inItems),
    buildLinesTab(state, "OUT", outGroup, outLines),
    buildInvoiceItemsTab(state.t, "OUT", outItems),
  ] as unknown as V2ModuleTab<InvoiceRow>[];
}
