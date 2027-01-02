import {
  EMPTY_SHEET_VIEW,
  applySheetView,
  newestFirst,
  sumSheetRows,
  type ReconciliationTranslate,
  type SheetGridBadge,
  type SheetGridColumn,
  type SheetGridTotal,
} from "@/v2/core/reconciliation";
import {
  isFinanceFillSheet,
  type FinanceReconFillSheet,
  type FinanceReconInvoice,
  type FinanceReconLivePair,
  type FinanceReconRecord,
  type FinanceReconSheetKey,
  type FinanceReconSource,
  type FinanceReconUiState,
  type FinanceReconVerdict,
  type FinanceReconView,
} from "./financeRecon.type";
import { roundMoney, type FinanceReconModel } from "./financeReconModel.rule";
import { memoId } from "./financeReconDraft.rule";

export const financeRowId = (sheet: FinanceReconSheetKey, id: string) =>
  `${sheet}:${id}`;

const inPeriod = ({ dateFrom, dateTo }: FinanceReconView, date: string) =>
  date >= dateFrom && date <= dateTo;
const join = (values: (string | null | undefined)[]) =>
  values.filter(Boolean).join(", ");

interface BuildInput {
  model: FinanceReconModel;
  /** Hàng trống vừa thêm để chọn chứng từ thứ hai, theo khóa hàng đầu. */
  extra: ReadonlySet<string>;
  k: ReconciliationTranslate;
}

/** Hàng của một dòng tiền hoặc hóa đơn: mỗi cặp một hàng, chưa cấn thì một hàng trống. */
function pairRows(
  input: BuildInput,
  sheet: FinanceReconFillSheet,
  id: string,
  pairs: FinanceReconLivePair[],
  toRecord: (
    pair: FinanceReconLivePair | undefined,
    first: boolean,
  ) => Omit<FinanceReconRecord, "id" | "sheet" | "first">,
): FinanceReconRecord[] {
  const main = financeRowId(sheet, id);
  const slots: (FinanceReconLivePair | undefined)[] = pairs.length
    ? [...pairs]
    : [undefined];
  if (pairs.length && input.extra.has(main)) slots.push(undefined);
  return slots.map((pair, i) => {
    const other = sheet === "statement" ? pair?.invoiceId : pair?.sourceId;
    const record: FinanceReconRecord = {
      id: i ? `${main}:${other ?? "+"}` : main,
      sheet,
      first: i === 0,
      ...toRecord(pair, i === 0),
    };
    const memo = i === 0 && input.model.draft.get(memoId(record));
    if (memo && memo.kind === "MEMO") record.cells.memo = memo.text;
    return record;
  });
}

const flowCells = (source: FinanceReconSource, shown: boolean) => ({
  moneyIn: shown && source.direction === "IN" ? source.amount : null,
  moneyOut: shown && source.direction === "OUT" ? source.amount : null,
});

function statementRows(
  input: BuildInput,
  source: FinanceReconSource,
): FinanceReconRecord[] {
  const { model, k } = input;
  const { index } = model;
  const verdict = model.sourceVerdict(source);
  const purposeId = model.fieldOf(source, "purpose");
  const partnerId = model.fieldOf(source, "partnerId");
  const branches = (model.fieldOf(source, "branchIds") ?? "").split(",");
  return pairRows(
    input,
    "statement",
    source.id,
    model.bySource.get(source.id) ?? [],
    (pair, first) => ({
      direction: source.direction,
      verdict,
      sourceId: source.id,
      invoiceId: pair?.invoiceId,
      pair,
      suggestion: pair ? undefined : model.bestOfSource.get(source.id),
      cells: {
        code: source.code,
        verdict: k(`page.verdictOf.${verdict}`),
        date: source.date,
        description: source.description,
        ...flowCells(source, first),
        invoice: (pair && index.invoices.get(pair.invoiceId)?.code) ?? null,
        amount: pair?.amount ?? null,
        left: first && verdict !== "exempt" ? model.sourceLeft(source) : null,
        partner: (partnerId && index.partnerLabels.get(partnerId)) ?? null,
        purpose: index.purposes.label(purposeId, source.direction),
        branch: join(branches.map((b) => index.branchLabels.get(b))) || null,
        note: model.fieldOf(source, "note"),
        memo: null,
        account: source.account,
        classification: index.purposes.get(purposeId)?.classification ?? null,
      },
    }),
  );
}

/** Mục đích của hóa đơn và phân loại suy từ tài khoản của nó. */
function purposeCells(model: FinanceReconModel, invoice: FinanceReconInvoice) {
  const { purposes } = model.index;
  const id = model.invoiceFieldOf(invoice, "invoicePurpose");
  return {
    purpose: purposes.invoiceLabel(id, invoice.direction),
    classification: purposes.invoiceGroup(id, invoice.direction),
  };
}

function invoiceRows(
  input: BuildInput,
  invoice: FinanceReconInvoice,
): FinanceReconRecord[] {
  const { model, k } = input;
  const verdict = model.invoiceVerdict(invoice);
  const labels = purposeCells(model, invoice);
  return pairRows(
    input,
    "invoice",
    invoice.id,
    model.byInvoice.get(invoice.id) ?? [],
    (pair, first) => {
      const source = pair && model.index.sources.get(pair.sourceId);
      return {
        direction: invoice.direction,
        verdict,
        sourceId: pair?.sourceId,
        invoiceId: invoice.id,
        pair,
        suggestion: pair ? undefined : model.bestOfInvoice.get(invoice.id),
        cells: {
          code: invoice.code,
          verdict: k(`page.verdictOf.${verdict}`),
          kind: k(`page.kinds.${invoice.direction}`),
          date: invoice.date,
          party: invoice.party,
          total: first ? invoice.total : null,
          statement: source?.code ?? null,
          amount: pair?.amount ?? null,
          left: first ? model.invoiceLeft(invoice) : null,
          ...labels,
          note: model.invoiceFieldOf(invoice, "invoiceNote"),
          description: source?.description ?? null,
          memo: null,
          elsewhere: (first && invoice.elsewhere) || null,
        },
      };
    },
  );
}

function documentRow(
  { model, k }: BuildInput,
  sheet: "in" | "out",
  invoice: FinanceReconInvoice,
): FinanceReconRecord {
  const pairs = model.byInvoice.get(invoice.id) ?? [];
  return {
    id: financeRowId(sheet, invoice.id),
    sheet,
    first: true,
    direction: invoice.direction,
    invoiceId: invoice.id,
    cells: {
      code: invoice.code,
      date: invoice.date,
      party: invoice.party,
      total: invoice.total,
      used: roundMoney(
        invoice.elsewhere + pairs.reduce((sum, p) => sum + p.amount, 0),
      ),
      left: model.invoiceLeft(invoice),
      ...purposeCells(model, invoice),
      usedBy: join([
        ...pairs.map((p) => model.index.sources.get(p.sourceId)?.code),
        invoice.elsewhere ? k("page.usedElsewhere") : null,
      ]),
    },
  };
}

function bankRow(
  { model }: BuildInput,
  source: FinanceReconSource,
): FinanceReconRecord {
  const pairs = model.bySource.get(source.id) ?? [];
  return {
    id: financeRowId("bank", source.id),
    sheet: "bank",
    first: true,
    direction: source.direction,
    sourceId: source.id,
    cells: {
      code: source.code,
      date: source.date,
      description: source.description,
      ...flowCells(source, true),
      used: roundMoney(pairs.reduce((sum, p) => sum + p.amount, 0)),
      left: model.sourceLeft(source),
      usedBy: join(
        pairs.map((p) => model.index.invoices.get(p.invoiceId)?.code),
      ),
      account: source.account,
    },
  };
}

/** Mọi hàng của một sheet, chưa lọc, chứng từ mới nhất trước. Hai sheet điền chỉ lấy chứng từ trong kỳ. */
export function financeReconRows(
  input: BuildInput,
  sheet: FinanceReconSheetKey,
): FinanceReconRecord[] {
  const { view } = input.model;
  const sorted = <T extends { date: string; code: string }>(items: T[]) =>
    newestFirst(
      items,
      (item) => item.date,
      (item) => item.code,
    );
  if (sheet === "statement") {
    return sorted(view.sources.filter((s) => inPeriod(view, s.date))).flatMap(
      (s) => statementRows(input, s),
    );
  }
  if (sheet === "invoice") {
    return sorted(view.invoices.filter((i) => inPeriod(view, i.date))).flatMap(
      (i) => invoiceRows(input, i),
    );
  }
  if (sheet === "bank") {
    return sorted(view.sources).map((s) => bankRow(input, s));
  }
  const direction = sheet === "out" ? "IN" : "OUT";
  return sorted(view.invoices.filter((i) => i.direction === direction)).map(
    (i) => documentRow(input, sheet, i),
  );
}

/** Hàng của từng sheet, sheet nào được xem mới dựng và chỉ dựng một lần. */
export function createFinanceRows(input: BuildInput) {
  const built = new Map<FinanceReconSheetKey, FinanceReconRecord[]>();
  return (sheet: FinanceReconSheetKey) => {
    const rows = built.get(sheet) ?? financeReconRows(input, sheet);
    built.set(sheet, rows);
    return rows;
  };
}

/** Kết luận lọc được; `suggested`: hàng trống có gợi ý ghép. */
const VERDICT_FILTERS = {
  statement: ["all", "open", "suggested", "done", "exempt"],
  invoice: ["all", "open", "suggested", "done"],
} as const;
export const financeVerdictFilters = (
  sheet: FinanceReconSheetKey,
): readonly string[] =>
  isFinanceFillSheet(sheet) ? VERDICT_FILTERS[sheet] : ["all"];

/** Kết luận đang lọc không có ở sheet này thì coi như không lọc. */
export const financeVerdictOf = (
  sheet: FinanceReconSheetKey,
  verdict: string,
) => (financeVerdictFilters(sheet).includes(verdict) ? verdict : "all");

const CLOSED: FinanceReconVerdict[] = ["done", "exempt", "pending"];
const matches = (record: FinanceReconRecord, filter: string) => {
  if (filter === "open") return !CLOSED.includes(record.verdict!);
  if (filter === "suggested") return record.suggestion !== undefined;
  return filter === "all" || record.verdict === filter;
};

export const shownFinanceRows = (
  rows: FinanceReconRecord[],
  sheet: FinanceReconSheetKey,
  columns: SheetGridColumn[],
  ui: FinanceReconUiState,
  view: FinanceReconView,
  isEdited: (id: string) => boolean,
  isKept: (id: string) => boolean,
): FinanceReconRecord[] => {
  const isFill = isFinanceFillSheet(sheet);
  const verdict = financeVerdictOf(sheet, ui.verdict);
  const pool = rows.filter((r) => {
    if (!isFill) {
      return (
        ui.documents === "year" || inPeriod(view, String(r.cells.date ?? ""))
      );
    }
    if (isKept(r.id) || isEdited(r.id)) return true;
    return !ui.edited && matches(r, verdict);
  });
  return applySheetView(
    pool,
    columns,
    ui.views[sheet] ?? EMPTY_SHEET_VIEW,
    ui.query,
    (r) => isKept(r.id),
  );
};

/** Hàng tổng; cột có cả thu lẫn chi ghi hai số, không cộng lẫn. */
export function financeReconTotals(
  sheet: FinanceReconSheetKey,
  rows: FinanceReconRecord[],
  columns: SheetGridColumn[],
  label: string,
): SheetGridTotal[] {
  if (sheet === "in" || sheet === "out") {
    return [{ label, cells: sumSheetRows(rows, columns) }];
  }
  const sumOf = (direction: "IN" | "OUT") =>
    sumSheetRows(
      rows.filter((r) => r.direction === direction),
      columns,
    );
  const [received, paid] = [sumOf("IN"), sumOf("OUT")];
  const cells: SheetGridTotal["cells"] = {};
  for (const { key, sum, flow } of columns) {
    if (!sum) continue;
    cells[key] = flow
      ? (flow === "in" ? received : paid)[key]
      : { in: received[key], out: paid[key] };
  }
  return [{ label, cells }];
}

const BADGES: Record<FinanceReconVerdict, SheetGridBadge> = {
  done: "success",
  exempt: "success",
  partial: "warning",
  over: "warning",
  noInvoice: "secondary",
  noMoney: "secondary",
  pending: "secondary",
};
export const financeVerdictBadge = (record: FinanceReconRecord) =>
  record.verdict && BADGES[record.verdict];

/** Ô mã chứng từ trỏ tới hàng nào ở sheet khác. */
export function financeLinkTarget(
  record: FinanceReconRecord,
  key: string,
): { sheet: FinanceReconSheetKey; rowId: string } | null {
  const documentSheet = record.direction === "IN" ? "out" : "in";
  if (key === "invoice" && record.invoiceId) {
    return {
      sheet: documentSheet,
      rowId: financeRowId(documentSheet, record.invoiceId),
    };
  }
  return key === "statement" && record.sourceId
    ? { sheet: "bank", rowId: financeRowId("bank", record.sourceId) }
    : null;
}
