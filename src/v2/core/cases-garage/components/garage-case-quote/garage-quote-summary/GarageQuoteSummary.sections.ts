import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import { formatGarageMoney } from "../../../cases";
import type { GarageCaseDetail } from "../../../cases";
import { savedGarageCaseInternalPaid } from "../../garage-case-entry/garageCaseInternalPayment.helper";

type Translate = (key: string, fallback: string) => string;
type Amount = number | null | undefined;

export interface GarageQuoteSummarySection {
  key: string;
  title: string;
  rows: DrawerRowConfig[];
}

/** Chưa có số thì "—"; số 0 vẫn hiện là 0. */
export const formatQuoteMoney = (value: Amount) =>
  value === null || value === undefined ? "—" : formatGarageMoney(value);

/** Cộng các khoản đang có; không khoản nào có số thì trả null. */
export function sumQuoteAmounts(...values: Amount[]) {
  const known = values.filter(
    (value): value is number => value !== null && value !== undefined,
  );
  return known.length ? known.reduce((total, value) => total + value, 0) : null;
}

/**
 * Ba khối tổng kết, hiện thẳng số trên báo giá KGara và số phải thu đang lưu.
 * `preTaxAmount` là trước chiết khấu, `goodsTotalAmount` là sau chiết khấu.
 */
export function buildGarageQuoteSummary(
  t: Translate,
  record: GarageCaseDetail,
): GarageQuoteSummarySection[] {
  const quote = record.quoteDetail;
  const label = (key: string, fallback: string) =>
    t(`v2.garageCases.quote.summary.${key}`, fallback);
  const row = (
    key: string,
    fallback: string,
    value: Amount,
    extra: Partial<DrawerRowConfig> = {},
  ): DrawerRowConfig => ({
    key,
    label: label(key, fallback),
    value: formatQuoteMoney(value),
    ...extra,
  });
  const total = { valueClassName: "font-semibold" };
  const named = (key: string, fallback: string, name?: string | null) =>
    name ? `${label(key, fallback)} (${name})` : label(key, fallback);
  const rate = quote?.discountRate ? ` (${quote.discountRate}%)` : "";
  const insured = Boolean(
    quote?.isInsuranceVehicle ||
    (record.insurerReceivableAmount ?? 0) > 0 ||
    (quote?.deductibleAmount ?? 0) > 0,
  );
  const internalPaid = savedGarageCaseInternalPaid(record);

  return [
    {
      key: "value",
      title: label("valueTitle", "Giá trị báo giá và chiết khấu"),
      rows: [
        row("beforeDiscount", "Thành tiền trước thuế", quote?.preTaxAmount),
        row("discount", "− Chiết khấu", quote?.discountAmount, {
          label: `− ${label("discount", "Chiết khấu")}${rate}`,
          hidden: !quote?.discountAmount,
        }),
        row(
          "afterDiscount",
          "= Sau chiết khấu (trước thuế)",
          quote?.goodsTotalAmount,
          total,
        ),
        row("internalPaid", "− Nội bộ thanh toán", internalPaid, {
          label: `− ${label("internalPaid", "Nội bộ thanh toán")}`,
          hidden: !internalPaid,
        }),
        row("vat", "+ Thuế VAT", record.vatAmount, {
          label: `+ ${label("vat", "Thuế VAT")}`,
        }),
        row(
          "totalReceivable",
          "= Tổng phải thu (sau thuế)",
          record.totalAmountWithTax,
          total,
        ),
      ],
    },
    {
      key: "settlement",
      title: label("settlementTitle", "Phân bổ thanh toán (sau thuế)"),
      rows: [
        row("customerPay", "Khách hàng trả", record.customerReceivableAmount),
        row("insurerPay", "+ Bảo hiểm trả", record.insurerReceivableAmount, {
          label: `+ ${label("insurerPay", "Bảo hiểm trả")}`,
        }),
        row(
          "unassignedCommission",
          "+ Nội bộ thanh toán chưa phân bên",
          record.unassignedCommissionAmount,
          {
            label: `+ ${label("unassignedCommission", "Nội bộ thanh toán chưa phân bên")}`,
            hidden: !record.unassignedCommissionAmount,
          },
        ),
        row(
          "totalReceivable",
          "= Tổng phải thu",
          record.totalAmountWithTax,
          total,
        ),
        row(
          "deductible",
          "− Miễn thường & chế tài",
          sumQuoteAmounts(quote?.deductibleAmount, quote?.penaltyAmount),
          { hidden: !insured },
        ),
        row(
          "afterPenalty",
          "= Sau chế tài (gốc HH)",
          quote?.afterPenaltyAmount,
          {
            hidden: !insured,
          },
        ),
      ],
    },
    {
      key: "commission",
      title: label("commissionTitle", "Hoa hồng ghi trên báo giá"),
      rows: [
        row("assessor", "Giám định viên", quote?.insurerCommissionAmount, {
          label: named("assessor", "Giám định viên", quote?.assessorName),
        }),
        row("broker", "Môi giới", quote?.brokerCommissionAmount, {
          label: named("broker", "Môi giới", quote?.brokerName),
        }),
        row(
          "generalCommission",
          "Nội bộ thanh toán",
          quote?.generalCommissionAmount,
          // Phiếu đã trừ khoản này vào phần khách trả thì hiện ở khối trên, không phải hoa hồng.
          { hidden: !quote?.generalCommissionAmount || internalPaid > 0 },
        ),
        row(
          "commissionTotal",
          "Tổng hoa hồng",
          sumQuoteAmounts(
            quote?.insurerCommissionAmount,
            quote?.brokerCommissionAmount,
            internalPaid ? null : quote?.generalCommissionAmount,
          ),
          total,
        ),
      ],
    },
  ];
}
