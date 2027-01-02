import * as React from "react";
import { ExternalLink, FileText } from "lucide-react";
import {
  DrawerSection,
  V2Button,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatInvoiceMoney,
  resolveInvoiceBranchLabels,
} from "../domain/invoiceLookup.rule";
import { hasOwnDebt } from "../domain/rules/invoiceDebt.rule";
import { invoicePurposeGroupKey } from "../domain/rules/invoicePurpose.rule";
import {
  invoicePdfStatusOf,
  ORIGINAL_PDF_STATUS_BADGE,
} from "../components/organisms/invoice-original-pdf/invoiceOriginalPdf.rows";
import type { InvoiceBranchRef, InvoiceRow } from "../domain/invoice.types";

interface Props {
  invoice: InvoiceRow;
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
  /** Mục hóa đơn gốc đã có thông tin tra cứu thì không lặp lại. */
  hideLookup?: boolean;
  /** Mở tab Tài liệu & PDF; bỏ trống thì không hiện dòng PDF gốc. */
  onOpenDocuments?: () => void;
}

/** View mode thông tin chung và thông tin tra cứu cổng NCC của hóa đơn (chỉ nhãn - giá trị). Hai bên nằm ở đầu tab Chi tiết, tài khoản ở tab Hạch toán. */
export const InvoiceDetailInfoView: React.FC<Props> = ({
  invoice,
  branchMap,
  hideLookup = false,
  onOpenDocuments,
}) => {
  const { t } = useV2Translation();
  const branch = resolveInvoiceBranchLabels(invoice, branchMap) || "—";
  const pdfStatus = invoicePdfStatusOf(invoice);
  const hasLookup =
    !hideLookup &&
    Boolean(invoice.providerCode || invoice.lookupCode || invoice.lookupUrl);

  const generalRows: DrawerRowConfig[] = [
    {
      key: "invoiceNo",
      label: t("v2.invoices.columns.invoiceNoPrefix", "Số HĐ"),
      value: invoice.invoiceNo || "—",
      copyable: Boolean(invoice.invoiceNo),
    },
    {
      key: "serialNo",
      label: t("v2.invoices.columns.serialNoPrefix", "Ký hiệu"),
      value: invoice.serialNo || "—",
      copyable: Boolean(invoice.serialNo),
    },
    {
      key: "invoiceDate",
      label: t("v2.invoices.columns.invoiceDate", "Ngày lập"),
      value: formatDateTimeParts(invoice.invoiceDate)?.date ?? "—",
    },
    {
      key: "branch",
      label: t("v2.invoices.detail.branch", "Chi nhánh"),
      value: branch,
    },
    {
      key: "category",
      label: t("v2.invoices.columns.category", "Mục đích"),
      value: invoice.categoryName || "—",
    },
    {
      key: "categoryGroup",
      label: t("v2.invoices.columns.categoryGroup", "Phân loại"),
      value: invoice.categoryGroup
        ? t(invoicePurposeGroupKey(invoice.categoryGroup))
        : "—",
    },
    {
      key: "total",
      label: t("v2.invoices.columns.totalAmount", "Tổng tiền"),
      value: formatInvoiceMoney(invoice.totalAmount ?? invoice.total),
      // Đã có ở khối Giá trị & công nợ.
      hidden: hasOwnDebt(invoice),
    },
    {
      key: "originalPdf",
      label: t("v2.invoices.originalPdf.title", "PDF gốc"),
      hidden: !onOpenDocuments,
      value: (
        <V2Button
          type="button"
          variant="link"
          leftIcon={<FileText className="h-3.5 w-3.5" />}
          size="sm"
          onClick={onOpenDocuments}
        >
          {t(
            `v2.invoices.originalPdf.status.${pdfStatus}`,
            ORIGINAL_PDF_STATUS_BADGE[pdfStatus].fallback,
          )}
        </V2Button>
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
