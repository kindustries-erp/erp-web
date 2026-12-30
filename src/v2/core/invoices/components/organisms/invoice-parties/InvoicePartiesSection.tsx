import * as React from "react";
import {
  DrawerSection,
  V2Badge,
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
import { InvoicePartyLine } from "./InvoicePartyLine";

const K = "v2.invoices.detail";

const ROLE_FALLBACK: Record<InvoicePartyRole, string> = {
  supplier: "Nhà cung cấp",
  customer: "Khách hàng",
  self: "Công ty mình",
};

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
      <InvoicePartyLine value={party.name} strong />
      <InvoicePartyLine
        label={t(`${K}.contactPerson`, "Người mua")}
        value={party.contact}
      />
      <InvoicePartyLine
        label={t(`${K}.taxCodeShort`, "MST")}
        value={party.taxCode}
        copyable
      />
      <InvoicePartyLine
        label={t(`${K}.cccd`, "CCCD / CMND")}
        value={party.nationalId}
        copyable
      />
      <InvoicePartyLine
        label={t(`${K}.address`, "Địa chỉ")}
        value={party.address}
      />
      <InvoicePartyLine
        label={t(`${K}.bank`, "Tài khoản ngân hàng")}
        value={party.bankAccount}
        copyable
      />
    </div>
  );
};

/** Ai bán, ai mua và bên nào là công ty mình; dùng chung cho tab Chi tiết và tab theo đối tác. */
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
