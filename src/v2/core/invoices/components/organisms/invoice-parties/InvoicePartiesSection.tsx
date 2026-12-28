import * as React from "react";
import {
  DrawerSection,
  V2Badge,
  V2CopyButton,
  V2Divider,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceRow } from "../../../domain/invoice.types";
import {
  resolveInvoiceParties,
  type InvoiceParty,
  type InvoicePartyRole,
} from "./invoiceParties.rule";

const K = "v2.invoices.detail";

const ROLE_FALLBACK: Record<InvoicePartyRole, string> = {
  supplier: "Nhà cung cấp",
  customer: "Khách hàng",
  self: "Công ty mình",
};

const PartyLine: React.FC<{
  label: string;
  value?: string;
  copyable?: boolean;
}> = ({ label, value, copyable }) =>
  value ? (
    <div className="flex min-w-0 items-center gap-1">
      <V2Text variant="body-sm" color="muted" className="shrink-0">
        {label}
      </V2Text>
      <V2Text variant="body-sm" weight="medium" className="min-w-0 break-words">
        {value}
      </V2Text>
      {copyable && <V2CopyButton value={value} className="shrink-0" />}
    </div>
  ) : null;

const PartyColumn: React.FC<{ party: InvoiceParty }> = ({ party }) => {
  const { t } = useV2Translation();
  return (
    <div
      className="flex min-w-0 flex-1 flex-col gap-0.5"
      data-testid={`invoice-party-${party.side}`}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <V2Text variant="body-sm" color="muted">
          {party.side === "seller"
            ? t(`${K}.seller`, "Bên bán")
            : t(`${K}.buyer`, "Bên mua")}
        </V2Text>
        <V2Badge variant={party.role === "self" ? "secondary" : "outline"}>
          {t(`${K}.partyRole.${party.role}`, ROLE_FALLBACK[party.role])}
        </V2Badge>
      </div>
      <V2Text weight="semibold" className="break-words">
        {party.name}
      </V2Text>
      <PartyLine
        label={t(`${K}.contactPerson`, "Người mua")}
        value={party.contact}
      />
      <PartyLine
        label={t(`${K}.taxCodeShort`, "MST")}
        value={party.taxCode}
        copyable
      />
      <PartyLine
        label={t(`${K}.cccd`, "CCCD / CMND")}
        value={party.nationalId}
        copyable
      />
      {party.address && (
        <V2Text variant="body-sm" color="muted" className="break-words">
          {party.address}
        </V2Text>
      )}
    </div>
  );
};

/** Đầu tab Chi tiết: ai bán, ai mua và bên nào là công ty mình. Chung một khung để thu gọn cùng lúc. */
export const InvoicePartiesSection: React.FC<{ invoice: InvoiceRow }> = ({
  invoice,
}) => {
  const { t } = useV2Translation();
  const [seller, buyer] = resolveInvoiceParties(invoice);
  return (
    <DrawerSection
      className="mb-0"
      title={t(`${K}.partiesSection`, "Bên bán & Bên mua")}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
        <PartyColumn party={seller} />
        <V2Divider className="h-px w-full shrink-0 sm:h-auto sm:w-px sm:self-stretch" />
        <PartyColumn party={buyer} />
      </div>
    </DrawerSection>
  );
};
InvoicePartiesSection.displayName = "InvoicePartiesSection";
