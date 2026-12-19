import * as React from "react";
import {
  DrawerSection,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceRow } from "../domain/invoice.types";

interface Props {
  invoice: InvoiceRow;
}

/** View mode tab Đối tượng: thông tin bên bán và bên mua (chỉ nhãn - giá trị) */
export const InvoicePartnerInfoView: React.FC<Props> = ({ invoice }) => {
  const { t } = useV2Translation();

  const sellerRows: DrawerRowConfig[] = [
    {
      key: "sellerName",
      label: t("v2.invoices.detail.partnerName", "Tên đơn vị"),
      value: invoice.sellerName || "—",
    },
    {
      key: "sellerTaxCode",
      label: t("v2.invoices.detail.taxCode", "Mã số thuế"),
      value: invoice.sellerTaxCode || "—",
      copyable: Boolean(invoice.sellerTaxCode),
    },
    {
      key: "sellerAddress",
      label: t("v2.invoices.detail.address", "Địa chỉ"),
      value: invoice.sellerAddress || "—",
      multiline: true,
    },
    {
      key: "sellerBank",
      label: t("v2.invoices.detail.bank", "Tài khoản ngân hàng"),
      value: invoice.sellerBank || "—",
    },
  ];

  const buyerRows: DrawerRowConfig[] = [
    {
      key: "buyerName",
      label: t("v2.invoices.detail.partnerName", "Tên đơn vị"),
      value: invoice.buyerName || "—",
    },
    {
      key: "buyerPersonalName",
      label: t("v2.invoices.detail.personalName", "Người mua cá nhân"),
      value: invoice.buyerPersonalName || "—",
    },
    {
      key: "buyerTaxCode",
      label: t("v2.invoices.detail.taxCode", "Mã số thuế"),
      value: invoice.buyerTaxCode || "—",
      copyable: Boolean(invoice.buyerTaxCode),
    },
    {
      key: "buyerCccd",
      label: t("v2.invoices.detail.cccd", "CCCD / CMND"),
      value: invoice.buyerCccd || "—",
    },
    {
      key: "buyerAddress",
      label: t("v2.invoices.detail.address", "Địa chỉ"),
      value: invoice.buyerAddress || "—",
      multiline: true,
    },
  ];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <DrawerSection
        title={t("v2.invoices.detail.sellerSection", "Bên bán hàng")}
      >
        <V2DrawerRowList rows={sellerRows} />
      </DrawerSection>
      <DrawerSection
        title={t("v2.invoices.detail.buyerSection", "Bên mua hàng")}
      >
        <V2DrawerRowList rows={buyerRows} />
      </DrawerSection>
    </div>
  );
};
