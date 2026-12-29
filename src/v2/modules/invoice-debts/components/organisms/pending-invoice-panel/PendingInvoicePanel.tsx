import * as React from "react";
import { V2AlertBanner, V2Text } from "@/v2/shared/components";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { usePendingInvoicesQuery } from "../../../api/queries/usePendingInvoicesQuery";
import type { InvoiceDebtPartnerType } from "../../../domain/entities/invoiceDebt";
import { buildPendingInvoiceColumns } from "./PendingInvoicePanel.columns";
import "../../../invoiceDebts.locale";

const K = "v2.invoiceDebts.pendingInvoices";
const FIRST_PAGE = { page: 1, pageSize: 20, search: "" };

/** Hàng mua đã nhập kho và doanh thu đã hoàn thành nhưng chưa có hóa đơn, theo đối tượng và chi nhánh. */
export function PendingInvoicePanel() {
  const { t } = useV2Translation();
  const [partnerType, setPartnerType] =
    React.useState<InvoiceDebtPartnerType>("SUPPLIER");
  const [query, setQuery] = React.useState(FIRST_PAGE);
  const result = usePendingInvoicesQuery(query, partnerType);
  const columns = React.useMemo(
    () => buildPendingInvoiceColumns(t, partnerType),
    [t, partnerType],
  );
  const supplier = partnerType === "SUPPLIER";
  const total = result.data?.extraData.totalBalance ?? 0;

  return (
    <div
      className="flex h-full min-h-0 flex-col gap-3"
      data-testid="pending-invoice-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <V2TabBar
          variant={V2TabBarVariant.SUB}
          ariaLabel={t(`${K}.side`, "Bên mua hoặc bên bán")}
          activeTabKey={partnerType}
          onTabChange={(key) => {
            setPartnerType(key === "CUSTOMER" ? "CUSTOMER" : "SUPPLIER");
            setQuery(FIRST_PAGE);
          }}
          className="pb-0"
          tabs={[
            { key: "SUPPLIER", label: t(`${K}.purchase`, "Hàng mua") },
            { key: "CUSTOMER", label: t(`${K}.sale`, "Doanh thu") },
          ]}
        />
        <V2Text as="p" variant="body-sm" data-testid="pending-invoice-total">
          {t(`${K}.total`, "Tổng còn chờ hóa đơn:")}{" "}
          <V2Text as="span" weight="semibold" className="tabular-nums">
            {formatAmount(total)}
          </V2Text>
        </V2Text>
      </div>
      <V2Text as="p" variant="caption" color="muted">
        {supplier
          ? t(
              `${K}.purchaseHint`,
              "Hàng đã nhập kho, hóa đơn mua chưa về. Số âm là hóa đơn ghi nhiều hơn phiếu nhập, cần kiểm tra.",
            )
          : t(
              `${K}.saleHint`,
              "Phiếu dịch vụ đã hoàn thành, hóa đơn bán chưa xuất. Số âm là hóa đơn ghi nhiều hơn phiếu, cần kiểm tra.",
            )}
      </V2Text>
      {result.error && (
        <V2AlertBanner>
          {extractV2ApiError(
            result.error,
            t("v2.invoiceDebts.listLoadError", "Không thể tải danh sách"),
          )}
        </V2AlertBanner>
      )}
      <div className="min-h-0 flex-1">
        <V2StandardTable
          key={partnerType}
          tableId="erp-invoice-debts-pending-invoices"
          columns={columns}
          items={result.data?.items ?? []}
          getRowKey={(row) => row.id}
          mode="server"
          total={result.data?.pagination.total ?? 0}
          loading={result.isFetching}
          emptyLabel={t(`${K}.empty`, "Không còn khoản nào chờ hóa đơn")}
          toolbar={{
            search: {
              placeholder: t(
                "v2.invoiceDebts.search",
                "Tìm theo tên hoặc mã số thuế",
              ),
            },
            onRefresh: () => void result.refetch(),
          }}
          onQueryChange={({ page, pageSize, search }) =>
            setQuery({ page, pageSize, search: search ?? "" })
          }
        />
      </div>
    </div>
  );
}
