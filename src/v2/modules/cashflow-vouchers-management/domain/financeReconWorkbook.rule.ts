import type {
  ReconciliationFormulaRefs as Refs,
  ReconciliationHelperColumn,
  ReconciliationSheetSpec,
  ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import type {
  FinanceReconFillSheet,
  FinanceReconRecord,
  FinanceReconSheetKey,
  FinanceReconVerdict,
} from "./financeRecon.type";
import { roundMoney, type FinanceReconModel } from "./financeReconModel.rule";

type Spec = ReconciliationSheetSpec<FinanceReconRecord>;
type Helper = ReconciliationHelperColumn<FinanceReconRecord>;

const round = (formula: string) => `ROUND(${formula},2)`;
const num = (value: unknown) => Number(value ?? 0) || 0;

/** Công thức và cột phụ của năm sheet, khớp cách tính của trang (`financeReconModel.rule.ts`). */
export function financeReconSheetSpecs(
  model: FinanceReconModel,
  rowsOf: (sheet: FinanceReconSheetKey) => FinanceReconRecord[],
  k: ReconciliationTranslate,
): Record<FinanceReconSheetKey, Spec> {
  const verdict = (key: FinanceReconVerdict) =>
    `"${k(`page.verdictOf.${key}`).replace(/"/g, '""')}"`;
  const ownerOf = (sheet: FinanceReconFillSheet, r: FinanceReconRecord) =>
    (sheet === "statement" ? r.sourceId : r.invoiceId)!;
  /** Các hàng của cùng một chứng từ, hàng đầu đứng trước. */
  const groupsOf = (sheet: FinanceReconFillSheet) => {
    const groups = new Map<string, string[]>();
    for (const r of rowsOf(sheet)) {
      const owner = ownerOf(sheet, r);
      const ids = groups.get(owner);
      if (ids) ids.push(r.id);
      else groups.set(owner, [r.id]);
    }
    return (r: FinanceReconRecord) => groups.get(ownerOf(sheet, r)) ?? [r.id];
  };
  const flow: Spec["flow"] = {
    of: (r) => (r.direction === "IN" ? "in" : "out"),
  };
  const helper = (
    key: string,
    label: string,
    value: Helper["value"],
  ): Helper => ({ key, header: k(label), format: "money", value });

  const sourceGroup = groupsOf("statement");
  const sourceLeft = (q: Refs, r: FinanceReconRecord) => {
    const ids = sourceGroup(r);
    const first = [ids[0]];
    return round(
      `${q.sum("moneyIn", first)}+${q.sum("moneyOut", first)}-${q.sum("amount", ids)}`,
    );
  };
  const statement: Spec = {
    flow,
    formulas: {
      left: sourceLeft,
      verdict: (q, r) => {
        const left = sourceLeft(q, r);
        const none = model.isExempt(model.index.sources.get(r.sourceId!)!)
          ? "exempt"
          : "noInvoice";
        return `IF(${q.sum("amount", sourceGroup(r))}=0,${verdict(none)},IF(${left}=0,${verdict("done")},IF(${left}>0,${verdict("partial")},${verdict("over")})))`;
      },
    },
  };

  const invoiceGroup = groupsOf("invoice");
  /** Tổng tiền trừ số phải cấn theo hệ thống (hóa đơn điều chỉnh, giữ lại). */
  const adjusted = helper("adjusted", "page.adjustedColumn", (r) => {
    const invoice = r.first && model.index.invoices.get(r.invoiceId!);
    if (!invoice) return null;
    const room = model.index.room.get(invoice.id) ?? 0;
    return roundMoney(invoice.total - invoice.elsewhere - room) || null;
  });
  const invoiceLeft = (q: Refs, r: FinanceReconRecord) => {
    const ids = invoiceGroup(r);
    const first = [ids[0]];
    return round(
      `${q.sum("total", first)}-${q.sum("elsewhere", first)}-${q.sum("adjusted", first)}-${q.sum("amount", ids)}`,
    );
  };
  const invoice: Spec = {
    helpers: [adjusted],
    flow,
    formulas: {
      left: invoiceLeft,
      verdict: (q, r) => {
        // Hóa đơn điều chỉnh chờ ghép: trạng thái, không phải kết quả tính.
        if (r.verdict === "pending") return null;
        const ids = invoiceGroup(r);
        const left = invoiceLeft(q, r);
        const used = `${q.sum("amount", ids)}+${q.sum("elsewhere", [ids[0]])}`;
        return `IF(${left}<0,${verdict("over")},IF(${left}=0,${verdict("done")},IF(${used}>0,${verdict("partial")},${verdict("noMoney")})))`;
      },
    },
  };

  /** Phần đã dùng mà sheet theo sao kê không có: cấn nơi khác, hoặc dòng tiền ngoài kỳ. */
  const listed = new Map<string, number>();
  for (const r of rowsOf("statement")) {
    for (const id of r.pair ? [r.pair.sourceId, r.pair.invoiceId] : []) {
      listed.set(id, (listed.get(id) ?? 0) + r.pair!.amount);
    }
  }
  const outside = helper("outside", "page.outsideColumn", (r) => {
    const id = r.sheet === "bank" ? r.sourceId! : r.invoiceId!;
    return roundMoney(num(r.cells.used) - (listed.get(id) ?? 0)) || null;
  });
  const used =
    (code: string) =>
    (q: Refs): string =>
      round(
        `SUMIFS(${q.range("amount", "statement")},${q.range(code, "statement")},${q.cell("code")})+${q.cell("outside")}`,
      );
  const document: Spec = {
    helpers: [outside, adjusted],
    formulas: {
      used: used("invoice"),
      left: (q) =>
        round(`${q.cell("total")}-${q.cell("used")}-${q.cell("adjusted")}`),
    },
  };
  return {
    statement,
    invoice,
    out: document,
    in: document,
    bank: {
      helpers: [outside],
      flow,
      formulas: {
        used: used("code"),
        left: (q) =>
          round(`${q.cell("moneyIn")}+${q.cell("moneyOut")}-${q.cell("used")}`),
      },
    },
  };
}
