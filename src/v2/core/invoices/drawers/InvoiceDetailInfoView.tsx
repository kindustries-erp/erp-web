import * as React from "react";
import { ExternalLink } from "lucide-react";
import { ClassificationAccounts } from "@/v2/core/posting-rules";
import {
  DrawerSection,
  V2Button,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatInvoiceMoney,
  resolveInvoiceBranchLabels,
} from "../domain/invoiceLookup.rule";
import type { InvoiceBranchRef, InvoiceRow } from "../domain/invoice.types";

interface Props {
  invoice: InvoiceRow;
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
}

/** View mode thông tin chung và thông tin tra cứu cổng NCC của hóa đơn (chỉ nhãn - giá trị) */
export const InvoiceDetailInfoView: React.FC<Props> = ({
  invoice,
  branchMap,
}) => {
  const { t } = useV2Translation();
  const branch = resolveInvoiceBranchLabels(invoice, branchMap) || "—";
  const hasLookup = Boolean(
    invoice.providerCode || invoice.lookupCode || invoice.lookupUrl,
  );

  const generalRows: DrawerRowConfig[] = [
    {
      key: "invoiceNo",
      label: t("v2.invoices.columns.invoiceNoPrefix", "Số HĐ"),
      value: `${invoice.serialNo ? `${invoice.serialNo}-` : ""}${invoice.invoiceNo}`,
      copyable: true,
    },
    {
      key: "invoiceDate",
      label: t("v2.invoices.columns.invoiceDate", "Ngày lập"),
      value: invoice.invoiceDate || "—",
    },
    {
      key: "partner",
      label: t("v2.invoices.columns.partner", "Đối tác / MST"),
      value: invoice.partner || "—",
    },
    {
      key: "taxCode",
      label: t("v2.invoices.detail.taxCode", "Mã số thuế"),
      value: invoice.taxCode || "—",
      copyable: Boolean(invoice.taxCode),
    },
    {
      key: "branch",
      label: t("v2.invoices.detail.branch", "Chi nhánh"),
      value: branch,
    },
    {
      key: "category",
      label: t("v2.invoices.columns.category", "Phân loại"),
      value: invoice.categoryName || "—",
    },
    {
      key: "preVat",
      label: t("v2.invoices.columns.preVatAmount", "Tiền trước thuế"),
      value: formatInvoiceMoney(invoice.preVatAmount ?? invoice.preVat),
    },
    {
      key: "vat",
      label: t("v2.invoices.columns.vatAmount", "Tiền thuế"),
      value: formatInvoiceMoney(invoice.vatAmount ?? invoice.vat),
    },
    {
      key: "total",
      label: t("v2.invoices.columns.totalAmount", "Tổng tiền"),
      value: formatInvoiceMoney(
        invoice.totalAmount ?? invoice.preVat + invoice.vat,
      ),
    },
    {
      key: "note",
      label: t("v2.invoices.columns.note", "Ghi chú"),
      value: invoice.note || invoice.notes || "—",
      multiline: true,
    },
  ];

  const lookupRows: DrawerRowConfig[] = [
    {
      key: "providerCode",
      label: t("v2.invoices.detail.providerCode", "Nhà cung cấp HĐĐT"),
      value: invoice.providerCode || "—",
    },
    {
      key: "lookupCode",
      label: t("v2.invoices.detail.lookupCode", "Mã tra cứu"),
      value: invoice.lookupCode || "—",
      copyable: Boolean(invoice.lookupCode),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <DrawerSection
        title={t("v2.invoices.detail.generalSection", "Thông tin chung")}
      >
        <V2DrawerRowList rows={generalRows} />
        <ClassificationAccounts
          scope="INVOICE"
          direction={invoice.direction}
          classificationCode={invoice.categoryCode ?? null}
        />
      </DrawerSection>

      {hasLookup && (
        <DrawerSection
          title={t(
            "v2.invoices.detail.lookupSection",
            "Thông tin tra cứu PDF gốc",
          )}
        >
          <V2DrawerRowList rows={lookupRows} />
          {invoice.lookupUrl && (
            <V2Button
              type="button"
              variant="outline"
              size="sm"
              rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              onClick={() =>
                window.open(invoice.lookupUrl!, "_blank", "noopener,noreferrer")
              }
            >
              {t("v2.invoices.detail.openPortal", "Mở cổng tra cứu")}
            </V2Button>
          )}
        </DrawerSection>
      )}
    </div>
  );
};
