import type {
  ReconciliationFormulaRefs as Refs,
  ReconciliationSheetSpec,
} from "@/v2/core/reconciliation";
import type {
  GarageReconRecord,
  GarageReconWebView,
} from "./garageReconWeb.type";
import {
  GARAGE_RECON_COMMISSION as COMMISSION,
  GARAGE_RECON_MATCHED as MATCHED,
  GARAGE_RECON_NO_DEBT as NO_DEBT,
  garageGroupKey,
} from "./garageReconWebCalc.rule";
import { GARAGE_RECON_DIFF_KEY, flowOf } from "./garageReconWebFlow.rule";

/** Lớn hơn mọi số tiền: hàng không giới hạn phần chứng từ. */
const NO_LIMIT = "999999999999999";
const SIDE = { in: "In", out: "Out" } as const;

/** Số của một chứng từ ở sheet khác, tìm theo mã. */
const lookup = (q: Refs, sheet: string, code: string) =>
  `INDEX(${q.range("counted", sheet)},MATCH(${q.cell(code)},${q.range("code", sheet)},0))`;
const limited = (q: Refs, key: string) =>
  `IF(${q.cell(key)}="",${NO_LIMIT},${q.cell(key)})`;
const quoted = (text: string) => `"${text.replace(/"/g, '""')}"`;

/** Sheet Đối soát: mỗi khoản có thể gồm nhiều hàng, hàng đầu ghi số và kết luận của cả khoản. */
export function garageWorkSpec(
  view: GarageReconWebView,
  work: GarageReconRecord[],
  k: (key: string) => string,
): ReconciliationSheetSpec<GarageReconRecord> {
  const groups = new Map<string, string[]>();
  for (const { id, cells } of work) {
    const key = garageGroupKey(cells);
    const ids = groups.get(key);
    if (ids) ids.push(id);
    else groups.set(key, [id]);
  }
  /** Địa chỉ các số của khoản chứa hàng này; hàng chưa chọn hạng mục thì không có. */
  const groupOf = (q: Refs, r: GarageReconRecord) => {
    const flow = flowOf("work", r.cells);
    if (!flow) return null;
    const ids = groups.get(garageGroupKey(r.cells)) ?? [r.id];
    return {
      ids,
      isIn: flow === "in",
      need: q.sum(`amount${SIDE[flow]}`, ids),
      paid: q.cell(`paid${SIDE[flow]}`),
      left: q.cell(`left${SIDE[flow]}`),
    };
  };
  const paid = (q: Refs, r: GarageReconRecord) => {
    const group = groupOf(q, r);
    return group && q.sum("cash", group.ids);
  };
  const left = (q: Refs, r: GarageReconRecord) => {
    const group = groupOf(q, r);
    return group && `${group.need}-${group.paid}`;
  };
  const hidden = (key: string, label: string) => ({
    key,
    header: k(label),
    format: "money" as const,
    value: (r: GarageReconRecord) => r.cells[key] ?? null,
  });

  return {
    helpers: [
      hidden("voucherShare", "page.voucherShareColumn"),
      hidden("invoiceShare", "page.invoiceShareColumn"),
      {
        key: "open",
        header: k("page.openColumn"),
        format: "int",
        value: (r) =>
          r.cells.verdict
            ? Number(String(r.cells.verdict).endsWith(". "))
            : null,
      },
    ],
    flow: {
      of: (r) => flowOf("work", r.cells),
      formula: (q) => `LEFT(${q.cell("category")},3)`,
    },
    formulas: {
      [GARAGE_RECON_DIFF_KEY]: (q) =>
        `${q.cell("amountIn")}-${q.cell("amountOut")}`,
      cash: (q) =>
        `IF(${q.cell("voucherCode")}="",MAX(0,${q.cell("newAmount")}),IFERROR(MIN(${lookup(q, "cash", "voucherCode")},${limited(q, "voucherShare")}),0))`,
      statement: (q) =>
        `IF(${q.cell("statementCode")}="",0,MIN(${q.cell("cash")},IFERROR(${lookup(q, "bank", "statementCode")},0)))`,
      invoice: (q, r) => {
        const group = groupOf(q, r);
        if (!group) return null;
        const before = group.ids.slice(0, group.ids.indexOf(r.id));
        const need = before.length
          ? `${group.need}-${q.sum("invoice", before)}`
          : group.need;
        const counted = `IFERROR(${lookup(q, "out", "invoiceCode")},IFERROR(${lookup(q, "in", "invoiceCode")},0))`;
        return `IF(${q.cell("invoiceCode")}="",0,MAX(0,MIN(${need},${counted},${limited(q, "invoiceShare")})))`;
      },
      paidIn: paid,
      paidOut: paid,
      leftIn: left,
      leftOut: left,
      noStatement: (q) =>
        view.access.bank
          ? `IF(AND(${q.cell("issues")}="Có",${q.cell("method")}="Chuyển khoản"),${q.cell("cash")}-${q.cell("statement")},0)`
          : null,
      noInvoice: (q, r) => {
        const group = groupOf(q, r);
        if (!group || !view.access.invoices) return null;
        const noNeed = [
          `${q.cell("issues")}<>"Có"`,
          `${q.cell("category")}=${quoted(COMMISSION)}`,
          ...view.options.stockParties.map(
            (party) => `${q.cell("party")}=${quoted(party)}`,
          ),
        ];
        return `IF(OR(${noNeed.join(",")}),0,${group.need}-${q.sum("invoice", group.ids)})`;
      },
      verdict: (q, r) => {
        const group = groupOf(q, r);
        if (!group) return null;
        const { isIn, need, ids } = group;
        const noStatement = q.sum("noStatement", ids);
        const noInvoice = q.cell("noInvoice");
        const parts = [
          `IF(${group.left}>1,"${isIn ? "Còn phải thu. " : "Còn phải trả. "}","")`,
          `IF(${group.left}<-1,"${isIn ? "Thu dư. " : "Chi dư. "}","")`,
          `IF(${noStatement}>1,"Thiếu sao kê. ","")`,
          `IF(${noInvoice}>1,"Thiếu hóa đơn. ","")`,
        ];
        return (
          `IF(${q.cell("party")}="","Điền hạng mục và đối tượng. ",` +
          `IF(AND(${need}=0,${group.paid}=0),"${NO_DEBT}",` +
          `IF(AND(ABS(${group.left})<=1,${noStatement}<=1,${noInvoice}<=1),"${MATCHED}",${parts.join("&")})))`
        );
      },
      open: (q) => `IF(RIGHT(${q.cell("verdict")},2)=". ",1,0)`,
    },
  };
}
