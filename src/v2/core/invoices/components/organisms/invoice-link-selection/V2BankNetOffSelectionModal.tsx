import React, { useMemo } from "react";
import {
  V2Button,
  V2LinkSelectionModal,
  V2StandardTable,
  V2TabBar,
  V2TabBarVariant,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { BankTransactionLinkDto } from "../../../api/linkSources/linkSourceDto";
import type { NetOffSide } from "./bankNetOff.helper";
import { buildBankNetOffColumns } from "./bankNetOff.columns";
import {
  useV2BankNetOffPicker,
  type NetOffView,
} from "./useV2BankNetOffPicker";
import "./invoice-link-selection.locale";

export interface V2BankNetOffSelectionModalProps {
  open: boolean;
  onClose: () => void;
  /** PAYMENT cho hóa đơn mua vào, RECEIPT cho hóa đơn bán ra */
  side: NetOffSide;
  /** Hóa đơn đang cấn trừ: dùng để lấy gợi ý khớp */
  invoiceId?: string;
  existingTxnIds?: string[];
  /** Số còn phải cấn của hóa đơn */
  maxTotal?: number;
  onSelect: (items: { id: string; amount: number }[]) => void;
}

/** Ba tab loại trừ nhau; gợi ý chỉ hiện khi có hóa đơn */
const TABS: { view: NetOffView; labelKey: string }[] = [
  { view: "BANK", labelKey: "v2.invoiceLinkSelection.bank.source.bank" },
  { view: "CASH", labelKey: "v2.invoiceLinkSelection.bank.source.cash" },
  { view: "SUGGEST", labelKey: "v2.invoiceLinkSelection.bank.suggest.toggle" },
];

/** Modal chọn nhiều giao dịch sao kê hoặc sổ quỹ để cấn trừ, nhập số tiền từng dòng rồi xác nhận một lần */
export function V2BankNetOffSelectionModal({
  open,
  onClose,
  side,
  invoiceId,
  existingTxnIds = [],
  maxTotal,
  onSelect,
}: V2BankNetOffSelectionModalProps) {
  const { t } = useV2Translation();
  const picker = useV2BankNetOffPicker({
    open,
    side,
    invoiceId,
    existingTxnIds,
    maxTotal,
    onSelect,
    onClose,
  });

  const columns = useMemo(() => buildBankNetOffColumns(t, picker), [t, picker]);
  const tabs = useMemo(
    () =>
      TABS.filter((tab) => tab.view !== "SUGGEST" || picker.hasSuggestions).map(
        (tab) => ({ key: tab.view, label: t(tab.labelKey) }),
      ),
    [t, picker.hasSuggestions],
  );

  return (
    <V2LinkSelectionModal
      open={open}
      onClose={onClose}
      size="screen"
      title={t("v2.invoiceLinkSelection.bank.title")}
      footerActions={
        <V2Button
          type="button"
          variant="primary"
          disabled={picker.count === 0}
          onClick={picker.confirm}
        >
          {picker.count === 0
            ? t("v2.invoiceLinkSelection.bank.confirm")
            : `${t("v2.invoiceLinkSelection.bank.confirm")} (${picker.count})`}
        </V2Button>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <V2TabBar
          variant={V2TabBarVariant.SUB}
          tabs={tabs}
          activeTabKey={picker.view}
          onTabChange={(key) => picker.setView(key as NetOffView)}
          ariaLabel={t("v2.invoiceLinkSelection.bank.title")}
        />
        <V2Text as="span" className="font-mono text-xs text-muted-fg ">
          {picker.count === 0
            ? t("v2.invoiceLinkSelection.bank.nothingSelected")
            : t("v2.invoiceLinkSelection.bank.summary", {
                count: picker.count,
                total: formatAmount(picker.selectedTotal),
              })}
        </V2Text>
      </div>

      <V2StandardTable<BankTransactionLinkDto>
        tableId={
          picker.suggestionsOnly
            ? "v2-invoice-link-netoff-suggestions"
            : `v2-invoice-link-netoff-${picker.source.toLowerCase()}`
        }
        // Gợi ý: danh sách đầy đủ phía client; sao kê/sổ quỹ: phân trang phía server
        mode={picker.suggestionsOnly ? "client" : "server"}
        items={picker.rows}
        total={picker.suggestionsOnly ? undefined : picker.totalRows}
        initialQuery={{ page: picker.page, pageSize: picker.pageSize }}
        onQueryChange={picker.onTableQueryChange}
        columns={columns}
        getRowKey={(row) => row.id}
        enableRowSelection
        selectedKeys={picker.selectedKeys}
        onSelectionChange={picker.setSelectedKeys}
        loading={picker.loading}
        emptyLabel={
          picker.failed
            ? t("v2.invoiceLinkSelection.bank.loadError")
            : t("v2.invoiceLinkSelection.bank.empty")
        }
      />
    </V2LinkSelectionModal>
  );
}
