import * as React from "react";
import { FileSpreadsheet } from "lucide-react";
import { InvoicePartnerLinesNotes, type InvoiceRow } from "@/v2/core/invoices";
import { V2Button, V2TabBar, V2TabBarVariant } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { InvoicePartnerScope } from "../../api/invoiceDrawerApi";
import {
  partnerLinesInitialQuery,
  useInvoicePartnerItems,
  useInvoicePartnerLines,
} from "./InvoicePartnerLinesPanel.hook";
import { InvoicePartnerNoTaxCode } from "./InvoicePartnerNoTaxCode";
import { InvoicePartnerTable } from "./InvoicePartnerTable";
import { useInvoiceLinesExport } from "./useInvoiceLinesExport";

const K = "v2.invoices.partnerLines";

type Mode = "lines" | "items";
type PanelProps = { invoice: Pick<InvoiceRow, "taxCode" | "direction"> };
interface ModeTableProps {
  scope: InvoicePartnerScope;
  query: V2TableQuery;
  onQueryChange: (query: V2TableQuery) => void;
  actions: React.ReactNode;
}

const LinesTable: React.FC<ModeTableProps> = ({ scope, ...props }) => {
  const { t } = useV2Translation();
  const table = useInvoicePartnerLines(scope, props.query);
  return (
    <InvoicePartnerTable
      {...props}
      tableId="invoice-partner-lines"
      table={table}
      searchPlaceholder={t(`${K}.search`, "Tìm số HĐ, mã hàng, diễn giải...")}
      emptyLabel={t(`${K}.empty`, "Không có dòng hàng nào")}
      notes={table.notes && <InvoicePartnerLinesNotes notes={table.notes} />}
    />
  );
};

const ItemsTable: React.FC<ModeTableProps> = ({ scope, ...props }) => {
  const { t } = useV2Translation();
  return (
    <InvoicePartnerTable
      {...props}
      tableId="invoice-partner-items"
      table={useInvoicePartnerItems(scope, props.query)}
      searchPlaceholder={t(`${K}.searchItem`, "Tìm mã hàng, tên hàng...")}
      emptyLabel={t(`${K}.emptyItem`, "Không có mặt hàng nào")}
    />
  );
};

const PartnerLines: React.FC<PanelProps> = ({
  invoice: { taxCode, direction },
}) => {
  const { t } = useV2Translation();
  const [mode, setMode] = React.useState<Mode>("lines");
  const [lineQuery, setLineQuery] = React.useState(partnerLinesInitialQuery);
  const [itemQuery, setItemQuery] = React.useState(partnerLinesInitialQuery);
  const scope = React.useMemo(
    () => ({ taxCode, direction }),
    [taxCode, direction],
  );
  const excel = useInvoiceLinesExport(scope, lineQuery);
  const actions = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <V2TabBar
        variant={V2TabBarVariant.BUTTON_GROUP}
        tabs={[
          { key: "lines", label: t(`${K}.byLine`, "Theo dòng") },
          { key: "items", label: t(`${K}.byItem`, "Theo mặt hàng") },
        ]}
        activeTabKey={mode}
        onTabChange={(key) => setMode(key as Mode)}
        ariaLabel={t(`${K}.modeLabel`, "Cách xem bảng kê")}
      />
      <V2Button
        type="button"
        variant="outline"
        size="sm"
        leftIcon={<FileSpreadsheet className="h-4 w-4" />}
        isLoading={excel.busy}
        loadingText={excel.progressLabel}
        title={t(
          `${K}.export.hint`,
          "Theo tìm kiếm và bộ lọc của chế độ Theo dòng",
        )}
        onClick={excel.start}
      >
        {t(`${K}.export.button`, "Xuất Excel")}
      </V2Button>
    </div>
  );
  return mode === "lines" ? (
    <LinesTable
      scope={scope}
      query={lineQuery}
      onQueryChange={setLineQuery}
      actions={actions}
    />
  ) : (
    <ItemsTable
      scope={scope}
      query={itemQuery}
      onQueryChange={setItemQuery}
      actions={actions}
    />
  );
};

/** Dòng hàng của mọi hóa đơn cùng đối tác, cùng chiều: xem theo dòng, theo mặt hàng, xuất Excel. */
export const InvoicePartnerLinesPanel: React.FC<PanelProps> = ({ invoice }) => {
  const { t } = useV2Translation();
  return invoice.taxCode ? (
    <PartnerLines invoice={invoice} />
  ) : (
    <InvoicePartnerNoTaxCode title={t(`${K}.title`, "Bảng kê HHDV")} />
  );
};
InvoicePartnerLinesPanel.displayName = "InvoicePartnerLinesPanel";
