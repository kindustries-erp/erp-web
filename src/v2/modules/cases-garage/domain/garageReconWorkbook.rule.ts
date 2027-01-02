import type {
  ReconciliationFormulaRefs as Refs,
  ReconciliationHelperColumn,
  ReconciliationSheetSpec,
} from "@/v2/core/reconciliation";
import type {
  GarageReconComputed,
  GarageReconRecord,
  GarageReconSheetKey,
  GarageReconWebView,
} from "./garageReconWeb.type";
import { garageWorkSpec } from "./garageReconWorkbookWork.rule";
import {
  GARAGE_RECON_MATCHED as MATCHED,
  GARAGE_RECON_NO_DEBT as NO_DEBT,
} from "./garageReconWebCalc.rule";
import { flowOf } from "./garageReconWebFlow.rule";

type Spec = ReconciliationSheetSpec<GarageReconRecord>;
type Helper = ReconciliationHelperColumn<GarageReconRecord>;
type Translate = (key: string) => string;
type Formula = (q: Refs) => string;

/** Trạng thái không còn tính tiền, chữ theo máy chủ. */
const DEAD_INVOICES = ["Đã ghép điều chỉnh", "Bị thay thế", "Đã hủy"];
const CASE_DONE = "Hoàn thành";
const CASE_CANCELLED = "Đã hủy";
const VOUCHER_DONE = "Đã thu chi";
const INTERNAL_TRANSFER = "Chuyển nội bộ";

const vat: Formula = (q) =>
  `ROUND(${q.cell("preTax")}*${q.cell("vatRate")},0)+${q.cell("vatAdjust")}`;
const total: Formula = (q) => `${q.cell("preTax")}+${q.cell("vat")}`;

/** Cộng theo mã phiếu và hạng mục ở sheet Đối soát. */
const byCase =
  (key: string, ...categories: string[]): Formula =>
  (q) =>
    categories
      .map(
        (category) =>
          `SUMIFS(${q.range(key, "work")},${q.range("caseCode", "work")},${q.cell("caseCode")},${q.range("category", "work")},"${category}")`,
      )
      .join("+");
const IN = ["Thu khách hàng", "Thu bảo hiểm"];
const OUT = ["Chi nhà cung cấp", "Chi hoa hồng"];

const INFO: Spec = {
  countWhen: { key: "status", criteria: `<>${CASE_CANCELLED}` },
  formulas: {
    preTax: (q) =>
      `${q.cell("service")}+${q.cell("parts")}+${q.cell("discount")}`,
    vat,
    total,
    receivableCustomer: byCase("amountIn", IN[0]),
    receivableInsurer: byCase("amountIn", IN[1]),
    received: byCase("cash", ...IN),
    receivableLeft: byCase("leftIn", ...IN),
    supplier: byCase("amountOut", OUT[0]),
    commission: byCase("amountOut", OUT[1]),
    payable: (q) => `${q.cell("supplier")}+${q.cell("commission")}`,
    paid: byCase("cash", ...OUT),
    payableLeft: byCase("leftOut", ...OUT),
    profit: (q) =>
      `IF(${q.cell("status")}="${CASE_DONE}",${q.cell("preTax")}-${q.cell("cost")},0)`,
    margin: (q) =>
      `IF(${q.cell("preTax")}=0,0,${q.cell("profit")}/${q.cell("preTax")})`,
    verdict: (q) => {
      const open = `SUMIFS(${q.range("open", "work")},${q.range("caseCode", "work")},${q.cell("caseCode")})`;
      const none = [
        "receivableCustomer",
        "receivableInsurer",
        "payable",
        "received",
        "paid",
      ].map((key) => `${q.cell(key)}=0`);
      return `IF(AND(${none.join(",")}),"${NO_DEBT}",IF(${open}=0,"${MATCHED}","Còn "&${open}&" hạng mục chưa khớp"))`;
    },
  },
};

/** Đã dùng = phần ở sheet Đối soát + phần phiếu ngoài kỳ; còn lại = được tính − đã dùng. */
const usage = (amount: string, code: string): Spec["formulas"] => ({
  used: (q) =>
    `SUMIFS(${q.range(amount, "work")},${q.range(code, "work")},${q.cell("code")})+${q.cell("outsideUsed")}`,
  left: (q) => `${q.cell("counted")}-${q.cell("used")}`,
});

/** Công thức và cột phụ của sáu sheet garage, khớp cách tính của trang (`garageReconWebCalc.rule.ts`). */
export function garageReconSheetSpecs(
  view: GarageReconWebView,
  computed: GarageReconComputed,
  k: Translate,
): Record<GarageReconSheetKey, Spec> {
  const outsideUsed: Helper = {
    key: "outsideUsed",
    header: k("page.outsideUsedColumn"),
    format: "money",
    value: (r) => r.cells.outsideUsed ?? null,
  };
  const invoice: Spec = {
    helpers: [outsideUsed],
    formulas: {
      vat,
      total,
      counted: (q) =>
        `IF(OR(${DEAD_INVOICES.map((s) => `${q.cell("state")}="${s}"`).join(",")}),0,${q.cell("total")}+${q.cell("adjustment")})`,
      ...usage("invoice", "invoiceCode"),
    },
  };
  return {
    work: garageWorkSpec(view, computed.work ?? [], k),
    info: INFO,
    cash: {
      helpers: [outsideUsed],
      flow: {
        of: (r) => flowOf("cash", r.cells),
        formula: (q) => `LEFT(${q.cell("type")},3)`,
      },
      formulas: {
        counted: (q) =>
          `IF(${q.cell("status")}="${VOUCHER_DONE}",${q.cell("amountIn")}+${q.cell("amountOut")},0)`,
        ...usage("cash", "voucherCode"),
      },
    },
    out: invoice,
    in: invoice,
    bank: {
      helpers: [outsideUsed],
      formulas: {
        counted: (q) =>
          `IF(${q.cell("state")}="${INTERNAL_TRANSFER}",0,${q.cell("inflow")}+${q.cell("outflow")})`,
        ...usage("statement", "statementCode"),
      },
    },
  };
}
