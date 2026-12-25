import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { buildInvoiceDebtsColumns } from "../components/organisms/invoice-debt-table";
import type {
  InvoiceDebtDrawerTarget,
  InvoiceDebtFlag,
  InvoiceDebtPartnerType,
} from "../domain/entities/invoiceDebt";

export const INVOICE_DEBT_TABS: {
  key: string;
  partnerType: InvoiceDebtPartnerType;
}[] = [
  { key: "receivable", partnerType: "CUSTOMER" },
  { key: "payable", partnerType: "SUPPLIER" },
];

export function useInvoiceDebtsPage() {
  const { t } = useV2Translation();
  const [drawer, setDrawer] = React.useState<InvoiceDebtDrawerTarget | null>(
    null,
  );
  const [invoiceFlag, setInvoiceFlag] = React.useState<InvoiceDebtFlag>("");
  const [groupLinks, setGroupLinks] = React.useState(false);

  const onListError = React.useCallback(
    (error: unknown) => {
      const fallback = t(
        "v2.invoiceDebts.listLoadError",
        "Không thể tải danh sách",
      );
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
    [t],
  );

  const columns = React.useMemo(
    () =>
      Object.fromEntries(
        INVOICE_DEBT_TABS.map(({ partnerType }) => [
          partnerType,
          buildInvoiceDebtsColumns(t, partnerType, (row) =>
            setDrawer({ partnerType, row, invoiceFlag }),
          ),
        ]),
      ) as Record<
        InvoiceDebtPartnerType,
        ReturnType<typeof buildInvoiceDebtsColumns>
      >,
    [t, invoiceFlag],
  );

  return {
    invoiceFlag,
    setInvoiceFlag,
    groupLinks,
    setGroupLinks,
    t,
    columns,
    drawer,
    closeDrawer: React.useCallback(() => setDrawer(null), []),
    onListError,
  };
}

export type InvoiceDebtsPageState = ReturnType<typeof useInvoiceDebtsPage>;
