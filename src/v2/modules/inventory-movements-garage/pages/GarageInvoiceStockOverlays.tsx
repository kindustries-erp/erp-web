import * as React from "react";
import {
  InvoiceItemLinkMatchModal,
  StockLedgerDrawer,
  recentDateRange,
  useInvoiceItemLinkMutations,
  useInvoiceOffsetCandidatesQuery,
  useInvoiceOnlyItemsQuery,
} from "@/v2/core/inventory-movements";
import { V2ConfirmModal } from "@/v2/shared/components";
import { LineItemCodeFieldProvider } from "@/v2/shared/context/LineItemCodeFieldContext";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageItemCodeField } from "@/v2/modules/items-garage";
import {
  garageInvoiceItemLinks as links,
  garageInvoiceStockConfig as config,
  inventoryMovementsGarageConfig as stock,
} from "../inventoryMovementsGarage.config";
import type { GarageInvoiceStockTabsState } from "./GarageInvoiceStockTabs.hook";

const P = "v2.inventoryMovements.invoiceStock";
const RESCAN_DAYS = 31;

/** Lớp phủ của hai tab kho hóa đơn: thẻ kho hóa đơn, modal ghép mã, xác nhận bỏ qua / đưa về chờ / quét lại */
export function GarageInvoiceStockOverlays({
  state,
}: {
  state: GarageInvoiceStockTabsState;
}) {
  const { t } = useV2Translation();
  const { ledger, matching, confirm } = state;
  const { setLink, rescan } = useInvoiceItemLinkMutations({
    api: links.api,
    keys: config.keys,
    // Bù phiếu nhập chuyển ngăn kho thật và đổi khối "Hóa đơn bù" trên phiếu nhập
    relatedKeys: [stock.keys.all],
    t,
    onLinked: () => {
      state.closeMatching();
      state.closeConfirm();
    },
    onRescanned: state.closeConfirm,
  });

  const [offsetCode, setOffsetCode] = React.useState<string | null>(null);
  const candidates = useInvoiceOffsetCandidatesQuery({
    api: links.api,
    keys: config.keys,
    invoiceItemId: matching?.id,
    itemCode: offsetCode ?? "",
    enabled: Boolean(matching && offsetCode),
  });

  const invoiceItems = useInvoiceOnlyItemsQuery({
    api: links.api,
    keys: config.keys,
    enabled: Boolean(matching),
  });

  const onConfirm = () => {
    if (!confirm) return;
    if (confirm.kind === "rescan") rescan.mutate(recentDateRange(RESCAN_DAYS));
    else
      setLink.mutate({
        id: confirm.row.id,
        payload: { ignored: confirm.kind === "ignore" },
      });
  };
  const kind = confirm?.kind ?? "ignore";

  return (
    <>
      {ledger && (
        <StockLedgerDrawer
          config={config}
          itemCode={ledger.itemCode}
          itemName={ledger.itemName}
          itemInfo={ledger}
          onClose={state.closeLedger}
        />
      )}
      <LineItemCodeFieldProvider value={GarageItemCodeField}>
        <InvoiceItemLinkMatchModal
          row={matching}
          saving={setLink.isPending}
          onClose={state.closeMatching}
          onOffsetSearch={setOffsetCode}
          offsetCandidates={candidates.data}
          offsetLoading={candidates.isFetching}
          invoiceItems={invoiceItems.data}
          onSubmit={(payload) =>
            matching && setLink.mutate({ id: matching.id, payload })
          }
        />
      </LineItemCodeFieldProvider>
      <V2ConfirmModal
        open={Boolean(confirm)}
        variant={kind === "ignore" ? "danger" : "primary"}
        title={t(`${P}.confirm.${kind}Title`)}
        message={t(`${P}.confirm.${kind}Message`)}
        isLoading={setLink.isPending || rescan.isPending}
        onConfirm={onConfirm}
        onCancel={state.closeConfirm}
        onOpenChange={(open) => !open && state.closeConfirm()}
      />
    </>
  );
}
