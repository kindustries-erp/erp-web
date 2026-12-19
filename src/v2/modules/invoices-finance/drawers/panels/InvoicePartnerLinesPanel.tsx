import * as React from "react";
import {
  InvoicePartnerLinesNotes,
  type InvoicePartnerLine,
  type InvoiceRow,
} from "@/v2/core/invoices";
import { DrawerSection, V2AlertBanner, V2Text } from "@/v2/shared/components";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  PARTNER_LINES_PAGE_SIZE,
  useInvoicePartnerLines,
} from "./InvoicePartnerLinesPanel.hook";

const K = "v2.invoices.partnerLines";
const INITIAL_QUERY = { pageSize: PARTNER_LINES_PAGE_SIZE };

type PanelProps = { invoice: Pick<InvoiceRow, "taxCode" | "direction"> };

const PartnerLinesTable: React.FC<PanelProps> = ({ invoice }) => {
  const ctl = useInvoicePartnerLines(invoice);
  const { t } = ctl;
  return (
    <DrawerSection
      title={t(`${K}.title`, "Bảng kê HHDV")}
      count={ctl.total}
      fitViewportHeight
      bodyClassName="flex flex-col gap-2 overflow-hidden"
    >
      {ctl.error && (
        <V2AlertBanner>
          {extractV2ApiError(
            ctl.error,
            t(`${K}.loadFailed`, "Không tải được bảng kê hàng hóa, dịch vụ"),
          )}
        </V2AlertBanner>
      )}
      {ctl.notes && <InvoicePartnerLinesNotes notes={ctl.notes} />}
      <V2StandardTable<InvoicePartnerLine>
        tableId="invoice-partner-lines"
        mode="server"
        columns={ctl.columns}
        items={ctl.items}
        total={ctl.total}
        loading={ctl.loading}
        getRowKey={(row) => row.id}
        initialQuery={INITIAL_QUERY}
        onQueryChange={ctl.setQuery}
        fetchOptions={ctl.fetchOptions}
        emptyLabel={t(`${K}.empty`, "Không có dòng hàng nào")}
        toolbar={{
          search: {
            placeholder: t(`${K}.search`, "Tìm số HĐ, mã hàng, diễn giải..."),
          },
          onRefresh: ctl.refetch,
        }}
      />
    </DrawerSection>
  );
};

/** Dòng hàng của mọi hóa đơn cùng đối tác, cùng chiều; lọc, sắp xếp và tổng tính ở server. */
export const InvoicePartnerLinesPanel: React.FC<PanelProps> = ({ invoice }) => {
  const { t } = useV2Translation();
  if (invoice.taxCode) return <PartnerLinesTable invoice={invoice} />;
  return (
    <DrawerSection title={t(`${K}.title`, "Bảng kê HHDV")}>
      <V2Text as="p" color="muted">
        {t(
          "v2.invoices.partnerInvoices.noTaxCode",
          "Hóa đơn không có mã số thuế đối tác nên không lọc được",
        )}
      </V2Text>
    </DrawerSection>
  );
};
InvoicePartnerLinesPanel.displayName = "InvoicePartnerLinesPanel";
