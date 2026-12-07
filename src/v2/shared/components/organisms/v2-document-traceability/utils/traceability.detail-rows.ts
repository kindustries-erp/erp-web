import type { TraceabilityNode } from "../types/traceability.type";
import type { TranslateFn } from "../types/traceability.flow.type";
import { formatTraceAmount, formatTraceDate } from "./traceability.format";

export interface TraceNodeDetailRow {
  key: string;
  label: string;
  value: string;
  tone?: "default" | "success" | "warning" | "muted";
  fullWidth?: boolean;
  dividerBefore?: boolean;
}

export interface TraceNodeBreakdownSection {
  key: string;
  title: string;
  rows: TraceNodeDetailRow[];
}

export function asMoney(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return value;
}

export function asText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

const K = "v2.traceability.node.";

function formatPctAmount(amount: number | null, rate: number | null): string {
  if (amount !== null) {
    return rate !== null
      ? `${formatTraceAmount(amount)} (${rate}%)`
      : formatTraceAmount(amount);
  }
  return rate !== null ? `${rate}%` : "—";
}

function moneyRow(
  key: string,
  label: string,
  val: number | null,
  tone: TraceNodeDetailRow["tone"] = "default",
  skipZero = false,
): TraceNodeDetailRow | null {
  if (val === null) return null;
  if (skipZero && val === 0) return null;
  return { key, label, value: formatTraceAmount(val), tone };
}

/** Tối đa 4-5 chỉ số cốt lõi khi bung nhanh chi tiết ngay trên thẻ (không làm phình chiều cao thẻ) */
export function extractNodeDetailRows(
  node: TraceabilityNode,
  t: TranslateFn,
): TraceNodeDetailRow[] {
  if (node.restricted) return [];
  const meta = node.metadata ?? {};

  if (node.docType === "GARAGE_CASE") {
    const outAmt = asMoney(meta.tienConPhaiThanhToan);
    const list = [
      moneyRow("revenue", t(`${K}detailRevenue`), asMoney(meta.doanhThu)),
      moneyRow("cost", t(`${K}detailCost`), asMoney(meta.chiPhi), "muted"),
      moneyRow(
        "profit",
        t(`${K}detailProfit`),
        asMoney(meta.loiNhuan),
        (asMoney(meta.loiNhuan) ?? 0) >= 0 ? "success" : "warning",
      ),
      moneyRow(
        "paid",
        t(`${K}detailPaid`),
        asMoney(meta.tienDaThanhToan),
        "success",
      ),
      moneyRow(
        "outstanding",
        t(`${K}detailOutstanding`),
        outAmt,
        (outAmt ?? 0) > 0 ? "warning" : "muted",
      ),
    ].filter((r): r is TraceNodeDetailRow => Boolean(r));
    return list.slice(0, 5);
  }

  if (node.docType === "INVOICE") {
    const preTax = asMoney(meta.preVatAmount);
    const vatAmt = asMoney(meta.vatAmount);
    const vatRate = asMoney(meta.vatRate);
    const discount = asMoney(meta.discountAmount);
    const rows: TraceNodeDetailRow[] = [];
    if (preTax !== null) {
      rows.push({
        key: "preTax",
        label: t(`${K}detailPreTax`),
        value: formatTraceAmount(preTax),
      });
    }
    if (vatAmt !== null || vatRate !== null) {
      rows.push({
        key: "vat",
        label: t(`${K}detailVat`),
        value: formatPctAmount(vatAmt, vatRate),
        tone: "muted",
      });
    }
    if (discount !== null && discount > 0) {
      rows.push({
        key: "discount",
        label: t(`${K}detailDiscount`),
        value: formatTraceAmount(discount),
        tone: "warning",
      });
    }
    const serialNo = asText(meta.serialNo);
    if (serialNo) {
      rows.push({
        key: "serialNo",
        label: t(`${K}detailSerial`),
        value: serialNo,
        tone: "muted",
      });
    }
    if (node.status && rows.length < 4) {
      rows.push({
        key: "status",
        label: t(`${K}detailStatus`),
        value: node.status,
        tone: "muted",
      });
    }
    return rows.slice(0, 5);
  }

  const rows: TraceNodeDetailRow[] = [];
  if (node.title && node.title !== node.partnerName) {
    rows.push({ key: "title", label: t(`${K}detailTitle`), value: node.title });
  }
  if (node.status) {
    rows.push({
      key: "status",
      label: t(`${K}detailStatus`),
      value: node.status,
      tone: "muted",
    });
  }
  if (node.sourceChannel) {
    rows.push({
      key: "channel",
      label: t(`${K}detailChannel`),
      value: node.sourceChannel,
      tone: "muted",
    });
  }
  const note = asText(meta.note);
  if (note) {
    rows.push({
      key: "note",
      label: t(`${K}detailNote`),
      value: note,
      tone: "muted",
    });
  }
  return rows.slice(0, 5);
}

/** Toàn bộ các nhóm breakdown chi tiết phục vụ vùng chi tiết mở rộng bên phải node */
export function extractNodeBreakdownSections(
  node: TraceabilityNode,
  t: TranslateFn,
): TraceNodeBreakdownSection[] {
  if (node.restricted) return [];
  const meta = node.metadata ?? {};

  if (node.docType === "GARAGE_CASE") {
    const out = asMoney(meta.tienConPhaiThanhToan);
    const remPay = asMoney(meta.conPhaiTra);
    const recRows = [
      moneyRow(
        "recTotal",
        t(`${K}detailReceivableTotal`),
        asMoney(meta.tienCoThue) ?? asMoney(node.amount),
      ),
      moneyRow(
        "custRec",
        t(`${K}detailCustReceivable`),
        asMoney(meta.khachHangPhaiTra),
      ),
      moneyRow(
        "insRec",
        t(`${K}detailInsurerReceivable`),
        asMoney(meta.baoHiemPhaiTra),
      ),
      moneyRow(
        "unassigned",
        t(`${K}detailUnassignedReceivable`),
        asMoney(meta.chuaPhanBen),
        "warning",
        true,
      ),
      moneyRow(
        "paid",
        t(`${K}detailPaid`),
        asMoney(meta.tienDaThanhToan),
        "success",
      ),
      moneyRow(
        "out",
        t(`${K}detailOutstanding`),
        out,
        (out ?? 0) > 0 ? "warning" : "muted",
      ),
    ].filter((r): r is TraceNodeDetailRow => Boolean(r));

    const payRows = [
      moneyRow(
        "payTotal",
        t(`${K}detailPayableTotal`),
        asMoney(meta.tongPhaiTra),
      ),
      moneyRow(
        "paidOut",
        t(`${K}detailPaidOut`),
        asMoney(meta.daChi),
        "success",
      ),
      moneyRow(
        "remPay",
        t(`${K}detailRemainingPayable`),
        remPay,
        (remPay ?? 0) > 0 ? "warning" : "muted",
      ),
    ].filter((r): r is TraceNodeDetailRow => Boolean(r));

    const discAmt = asMoney(meta.chietKhau);
    const discRate = asMoney(meta.tyLeChietKhau);
    const pnlRows = [
      moneyRow("rev", t(`${K}detailRevenue`), asMoney(meta.doanhThu)),
      moneyRow("cost", t(`${K}detailCost`), asMoney(meta.chiPhi), "muted"),
      moneyRow(
        "profit",
        t(`${K}detailProfit`),
        asMoney(meta.loiNhuan),
        (asMoney(meta.loiNhuan) ?? 0) >= 0 ? "success" : "warning",
      ),
      discAmt !== null || discRate !== null
        ? {
            key: "discount",
            label: t(`${K}detailDiscount`),
            value: formatPctAmount(discAmt, discRate),
            tone: "warning" as const,
          }
        : null,
      moneyRow(
        "deductible",
        t(`${K}detailInsuranceDeductible`),
        asMoney(meta.tienKhauTruBh),
        "muted",
        true,
      ),
      moneyRow(
        "penalty",
        t(`${K}detailInsurancePenalty`),
        asMoney(meta.tienCheTaiBh),
        "warning",
        true,
      ),
      moneyRow(
        "commIns",
        t(`${K}detailCommissionInsurer`),
        asMoney(meta.hoaHongBaoHiem),
        "muted",
        true,
      ),
      moneyRow(
        "commBroker",
        t(`${K}detailCommissionBroker`),
        asMoney(meta.hoaHongMoiGioi),
        "muted",
        true,
      ),
      moneyRow(
        "commGeneral",
        t(`${K}detailCommissionGeneral`),
        asMoney(meta.hoaHongChung),
        "muted",
        true,
      ),
    ].filter((r): r is TraceNodeDetailRow => Boolean(r));

    return [
      { key: "rec", title: t(`${K}detailGroupReceivable`), rows: recRows },
      { key: "pay", title: t(`${K}detailGroupPayable`), rows: payRows },
      { key: "pnl", title: t(`${K}detailGroupPnl`), rows: pnlRows },
    ].filter((s) => s.rows.length > 0);
  }

  if (node.docType === "INVOICE") {
    const preTax = asMoney(meta.preVatAmount);
    const vatAmt = asMoney(meta.vatAmount);
    const vatRate = asMoney(meta.vatRate);
    const discount = asMoney(meta.discountAmount);
    const rawInfoRows: (TraceNodeDetailRow | null)[] = [
      asText(meta.description)
        ? {
            key: "desc",
            label: t(`${K}detailDescription`),
            value: asText(meta.description)!,
            fullWidth: true,
          }
        : null,
      node.partnerName
        ? {
            key: "partner",
            label: t(`${K}detailPartner`),
            value: node.partnerName,
            fullWidth: true,
          }
        : null,
      asText(meta.serialNo)
        ? {
            key: "serial",
            label: t(`${K}detailSerial`),
            value: asText(meta.serialNo)!,
            tone: "muted",
          }
        : null,
      node.date
        ? {
            key: "date",
            label: t(`${K}detailDate`),
            value: formatTraceDate(node.date),
            tone: "muted",
          }
        : null,
      node.status
        ? {
            key: "status",
            label: t(`${K}detailStatus`),
            value: node.status,
            tone: "muted",
            fullWidth: true,
          }
        : null,
    ];
    const infoRows = rawInfoRows.filter((r): r is TraceNodeDetailRow =>
      Boolean(r),
    );

    const totalAmt = asMoney(node.amount);
    const rawAmountRows: (TraceNodeDetailRow | null)[] = [
      preTax !== null
        ? {
            key: "preTax",
            label: t(`${K}detailPreTax`),
            value: formatTraceAmount(preTax),
            tone: "default",
            fullWidth: true,
          }
        : null,
      vatAmt !== null || vatRate !== null
        ? {
            key: "vat",
            label: t(`${K}detailVat`),
            value: formatPctAmount(vatAmt, vatRate),
            tone: "muted",
            fullWidth: true,
          }
        : null,
      {
        key: "disc",
        label: t(`${K}detailDiscount`),
        value: formatTraceAmount(discount ?? 0),
        tone: (discount ?? 0) > 0 ? "warning" : "muted",
        fullWidth: true,
      },
      totalAmt !== null
        ? {
            key: "total",
            label: t(`${K}detailTotalAmount`),
            value: formatTraceAmount(totalAmt),
            tone: "success",
            fullWidth: true,
            dividerBefore: true,
          }
        : null,
    ];
    const amountRows = rawAmountRows.filter((r): r is TraceNodeDetailRow =>
      Boolean(r),
    );

    return [
      { key: "invoice", title: t(`${K}detailGroupInvoice`), rows: infoRows },
      {
        key: "invoiceAmounts",
        title: t(`${K}detailGroupInvoiceAmounts`),
        rows: amountRows,
      },
    ].filter((s) => s.rows.length > 0);
  }

  const generalRows: TraceNodeDetailRow[] = [
    node.title
      ? {
          key: "title",
          label: t(`${K}detailTitle`),
          value: node.title,
          fullWidth: true,
        }
      : null,
    node.partnerName
      ? {
          key: "partner",
          label: t(`${K}detailPartner`),
          value: node.partnerName,
          fullWidth: true,
        }
      : null,
    node.date
      ? {
          key: "date",
          label: t(`${K}detailDate`),
          value: formatTraceDate(node.date),
          tone: "muted" as const,
        }
      : null,
    moneyRow("amt", t(`${K}detailTotalAmount`), asMoney(node.amount)),
    moneyRow(
      "net",
      t(`${K}detailNetOff`),
      asMoney(node.netOffAmount),
      "success",
      true,
    ),
    node.status
      ? {
          key: "status",
          label: t(`${K}detailStatus`),
          value: node.status,
          tone: "muted" as const,
        }
      : null,
    node.sourceChannel
      ? {
          key: "chan",
          label: t(`${K}detailChannel`),
          value: node.sourceChannel,
          tone: "muted" as const,
        }
      : null,
    asText(meta.note)
      ? {
          key: "note",
          label: t(`${K}detailNote`),
          value: asText(meta.note)!,
          tone: "muted" as const,
          fullWidth: true,
        }
      : null,
  ].filter((r): r is TraceNodeDetailRow => Boolean(r));

  return [
    { key: "general", title: t(`${K}detailGroupGeneral`), rows: generalRows },
  ];
}
