import * as React from "react";
import {
  DrawerSection,
  V2DrawerLinesTable,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { InvoiceDebtMember } from "../../domain/entities/invoiceDebt";

const K = "v2.invoiceDebts.members";

/** Các đối tác đã gộp vào dòng nhóm liên kết, kèm số dư riêng của từng đối tác. */
export const PartnerDebtMembers: React.FC<{ members: InvoiceDebtMember[] }> = ({
  members,
}) => {
  const { t } = useV2Translation();
  const title = t(`${K}.title`, "Đối tác trong nhóm liên kết");
  const columns: V2DrawerLinesColumn[] = [
    {
      id: "name",
      header: t(`${K}.name`, "Đối tác"),
      grow: true,
      minWidth: 220,
    },
    { id: "taxCode", header: t(`${K}.taxCode`, "Mã số thuế"), width: 140 },
    {
      id: "ledger",
      header: t(`${K}.ledger`, "Số dư sổ cái"),
      width: 150,
      align: "right",
    },
    {
      id: "invoice",
      header: t(`${K}.invoice`, "Còn lại theo hóa đơn"),
      width: 170,
      align: "right",
    },
  ];
  return (
    <DrawerSection title={title} count={members.length}>
      <div data-testid="partner-debt-members">
        <V2DrawerLinesTable<InvoiceDebtMember>
          ariaLabel={title}
          columns={columns}
          rows={members}
          getRowKey={(row) => row.id}
          renderCell={(column, row) => {
            if (column.id === "name") return row.partnerName ?? "—";
            if (column.id === "taxCode") return row.taxCode ?? "—";
            return (
              <V2Text as="span" variant="body-sm" className="tabular-nums">
                {formatNumber(
                  column.id === "ledger"
                    ? row.ledgerBalance
                    : row.balanceAmount,
                )}
              </V2Text>
            );
          }}
          emptyLabel={t(
            `${K}.empty`,
            "Nhóm chưa có đối tác nào phát sinh công nợ",
          )}
        />
      </div>
    </DrawerSection>
  );
};
PartnerDebtMembers.displayName = "PartnerDebtMembers";
