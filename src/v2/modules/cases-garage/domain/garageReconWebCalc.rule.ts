import {
  GARAGE_RECON_CLEAR,
  type GarageReconCells,
  type GarageReconComputed,
  type GarageReconDraftRow,
  type GarageReconRecord,
  type GarageReconSheetKey,
  type GarageReconWebView,
} from "./garageReconWeb.type";
import { hasFills, isAddedDraftRow } from "./garageReconWebDraft.rule";

/**
 * Tính lại sáu sheet ngay khi điền. Quy tắc phải khớp công thức file Excel của API
 * (`reconciliation-garage-work-formulas.helper.ts`); máy chủ vẫn quyết định lúc Kiểm tra.
 */
const TOLERANCE = 1;
export const GARAGE_RECON_NO_DEBT = "Chưa có công nợ";
export const GARAGE_RECON_MATCHED = "Khớp";
const BANK_METHOD = "chuyển khoản";
export const GARAGE_RECON_COMMISSION = "Chi hoa hồng";

const num = (value: unknown) => Number(value ?? 0) || 0;
const str = (value: unknown) => String(value ?? "").trim();
const lower = (value: unknown) => str(value).toLowerCase();
const limit = (value: unknown) =>
  value === null || value === undefined ? Infinity : num(value);

export const isReceivable = (category: unknown) =>
  str(category).startsWith("Thu");
/** Các hàng cùng phiếu, hạng mục và đối tượng là một khoản. */
export const garageGroupKey = (cells: GarageReconCells) =>
  [cells.caseCode, cells.category, cells.party].map(lower).join("|");
/** Kết luận còn việc phải làm luôn kết thúc bằng ". ". */
export const isOpenVerdict = (verdict: string) => verdict.endsWith(". ");
export const isMatchedVerdict = (verdict: string) =>
  verdict === GARAGE_RECON_MATCHED;

interface Group {
  need: number;
  cash: number;
  invoice: number;
  noStatement: number;
  first: GarageReconRecord;
  rows: GarageReconRecord[];
}
type Used = Map<string, { amount: number; caseCode: string }>;

const rowsOf = (view: GarageReconWebView, key: GarageReconSheetKey) =>
  view.sheets.find((s) => s.key === key)?.rows ?? [];
const byCode = (rows: GarageReconCells[], field = "code") => {
  const map = new Map<string, GarageReconCells>();
  for (const r of rows) {
    if (!map.has(lower(r[field]))) map.set(lower(r[field]), r);
  }
  return map;
};

/** Ô máy chủ thay bằng ô nháp. Gỡ chứng từ thì ô trống; đổi hóa đơn thì bỏ số đã chia của hóa đơn cũ. */
function withDraft(
  base: GarageReconCells,
  own: GarageReconDraftRow["cells"] = {},
): GarageReconCells {
  const { invoiceFrom, ...draft } = own;
  const cells: GarageReconCells = { ...base, ...draft };
  delete cells.statementFrom;
  for (const key of ["statementCode", "invoiceCode"]) {
    if (cells[key] === GARAGE_RECON_CLEAR) cells[key] = null;
  }
  if (invoiceFrom) cells.invoiceShare = null;
  return cells;
}

/** Hàng thêm nối sau hàng cuối; STT theo số hàng máy chủ báo lỗi (chỉ đếm hàng đã điền). */
function mergeDraft(view: GarageReconWebView, draft: GarageReconDraftRow[]) {
  const drafts = new Map(draft.map((d) => [d.id, d]));
  const make = (
    id: string,
    base: GarageReconCells,
    cells: GarageReconCells,
    added: boolean,
  ): GarageReconRecord => ({ id, base, cells, added, groupVerdict: "" });
  const work = rowsOf(view, "work");
  const rows = work.map((base, i) => {
    const id = view.rowIds[i];
    return make(id, base, withDraft(base, drafts.get(id)?.cells), false);
  });
  let stt = work.length;
  for (const d of draft.filter(isAddedDraftRow)) {
    const { caseCode, category, party } = d;
    const filled = hasFills(d);
    rows.push(
      make(
        d.id,
        {},
        {
          stt: filled ? ++stt : null,
          caseCode,
          category,
          party,
          amount: null,
          ...d.cells,
        },
        true,
      ),
    );
  }
  return rows;
}

function groupVerdict(cells: GarageReconCells, g: Group): string {
  if (!str(cells.category) || !str(cells.party)) {
    return "Điền hạng mục và đối tượng. ";
  }
  if (g.need === 0 && g.cash === 0) return GARAGE_RECON_NO_DEBT;
  const isIn = isReceivable(cells.category);
  const left = num(cells.left);
  return (
    [
      left > TOLERANCE ? (isIn ? "Còn phải thu. " : "Còn phải trả. ") : "",
      left < -TOLERANCE ? (isIn ? "Thu dư. " : "Chi dư. ") : "",
      g.noStatement > TOLERANCE ? "Thiếu sao kê. " : "",
      num(cells.noInvoice) > TOLERANCE ? "Thiếu hóa đơn. " : "",
    ].join("") || GARAGE_RECON_MATCHED
  );
}

/** Việc sẽ làm khi ghi; ô cạnh Kết luận để người dùng thấy thiếu gì trước khi bấm Kiểm tra. */
function uploadNote(cells: GarageReconCells): string {
  if (cells.newAmount === null || str(cells.newAmount) === "") return "";
  if (str(cells.voucherCode)) return "Đã có mã, bỏ qua số mới";
  if (!str(cells.newDate) || !str(cells.newMethod)) {
    return "Thiếu ngày hoặc phương thức";
  }
  return isReceivable(cells.category) ? "Tạo phiếu thu" : "Tạo phiếu chi";
}

const addUsage = (
  used: Used,
  code: unknown,
  amount: number,
  caseCode: string,
) => {
  const key = lower(code);
  if (!key) return;
  const now = used.get(key);
  if (now) now.amount += amount;
  else used.set(key, { amount, caseCode });
};

function computeWork(view: GarageReconWebView, draft: GarageReconDraftRow[]) {
  const rows = mergeDraft(view, draft);
  const cash = byCode(rowsOf(view, "cash"));
  const bank = byCode(rowsOf(view, "bank"));
  // Hóa đơn đầu ra được tìm trước, như công thức Excel.
  const invoices = byCode([...rowsOf(view, "out"), ...rowsOf(view, "in")]);
  const info = byCode(rowsOf(view, "info"), "caseCode");
  const groups = new Map<string, Group>();
  const used = { cash: new Map(), bank: new Map(), invoice: new Map() } as {
    cash: Used;
    bank: Used;
    invoice: Used;
  };

  for (const r of rows) {
    const key = garageGroupKey(r.cells);
    const g = groups.get(key);
    if (g) g.rows.push(r);
    else {
      groups.set(key, {
        need: 0,
        cash: 0,
        invoice: 0,
        noStatement: 0,
        first: r,
        rows: [r],
      });
    }
    groups.get(key)!.need += num(r.cells.amount);
    if (r.added) {
      const own = info.get(lower(r.cells.caseCode));
      r.cells.issues = own?.issues ?? "";
      r.cells.plate =
        own?.plate ?? (str(r.cells.caseCode) ? "Sai mã phiếu" : "");
    }
  }

  for (const g of groups.values()) {
    for (const { cells: c } of g.rows) {
      const voucher = str(c.voucherCode)
        ? cash.get(lower(c.voucherCode))
        : undefined;
      const amount = str(c.voucherCode)
        ? Math.min(num(voucher?.counted), limit(c.voucherShare))
        : Math.max(0, num(c.newAmount));
      const method = str(c.voucherCode)
        ? str(voucher?.method)
        : str(c.newMethod);
      const line = bank.get(lower(c.statementCode));
      const statement = line ? Math.min(amount, num(line.counted)) : 0;
      const doc = invoices.get(lower(c.invoiceCode));
      const invoice = doc
        ? Math.max(
            0,
            Math.min(
              g.need - g.invoice,
              num(doc.counted),
              limit(c.invoiceShare),
            ),
          )
        : 0;
      const noStatement =
        view.access.bank &&
        c.issues === "Có" &&
        method.toLowerCase() === BANK_METHOD
          ? amount - statement
          : 0;
      Object.assign(c, {
        cash: amount,
        method,
        statement,
        invoice,
        noStatement,
        paid: null,
        left: null,
        noInvoice: null,
        verdict: "",
        upload: uploadNote(c),
      });
      g.cash += amount;
      g.invoice += invoice;
      g.noStatement += noStatement;
      const caseCode = str(c.caseCode);
      addUsage(used.cash, c.voucherCode, amount, caseCode);
      addUsage(used.bank, c.statementCode, statement, caseCode);
      addUsage(used.invoice, c.invoiceCode, invoice, caseCode);
    }
    const c = g.first.cells;
    const noNeed =
      !view.access.invoices ||
      c.issues !== "Có" ||
      c.category === GARAGE_RECON_COMMISSION ||
      view.options.stockParties.includes(str(c.party));
    c.paid = g.cash;
    c.left = g.need - g.cash;
    c.noInvoice = noNeed ? 0 : g.need - g.invoice;
    const verdict = groupVerdict(c, g);
    c.verdict = verdict;
    for (const r of g.rows) r.groupVerdict = verdict;
  }
  return { rows, used };
}

const readOnly = (
  rows: GarageReconCells[],
  id: (row: GarageReconCells, i: number) => string,
  change: (row: GarageReconCells) => GarageReconCells,
): GarageReconRecord[] =>
  rows.map((base, i) => ({
    id: id(base, i),
    base,
    cells: { ...base, ...change(base) },
    added: false,
    groupVerdict: "",
  }));

function computeInfo(view: GarageReconWebView, work: GarageReconRecord[]) {
  const byCase = new Map<string, GarageReconRecord[]>();
  for (const r of work) {
    const key = lower(r.cells.caseCode);
    byCase.set(key, [...(byCase.get(key) ?? []), r]);
  }
  return readOnly(
    rowsOf(view, "info"),
    (r) => str(r.caseCode),
    (r) => {
      const own = byCase.get(lower(r.caseCode)) ?? [];
      const sum = (field: string, match: (category: string) => boolean) =>
        own.reduce(
          (s, x) =>
            match(str(x.cells.category)) ? s + num(x.cells[field]) : s,
          0,
        );
      const is = (label: string) => (category: string) => category === label;
      const isOut = (category: string) => category.startsWith("Chi");
      const receivableCustomer = sum("amount", is("Thu khách hàng"));
      const receivableInsurer = sum("amount", is("Thu bảo hiểm"));
      const received = sum("cash", isReceivable);
      const supplier = sum("amount", is("Chi nhà cung cấp"));
      const commission = sum("amount", is(GARAGE_RECON_COMMISSION));
      const payable = supplier + commission;
      const paid = sum("cash", isOut);
      const open = own.filter((x) =>
        isOpenVerdict(String(x.cells.verdict ?? "")),
      ).length;
      const none = ![
        receivableCustomer,
        receivableInsurer,
        payable,
        received,
        paid,
      ].some(Boolean);
      return {
        receivableCustomer,
        receivableInsurer,
        received,
        receivableLeft: sum("left", isReceivable),
        supplier,
        commission,
        payable,
        paid,
        payableLeft: sum("left", isOut),
        verdict: none
          ? GARAGE_RECON_NO_DEBT
          : open
            ? `Còn ${open} hạng mục chưa khớp`
            : GARAGE_RECON_MATCHED,
      };
    },
  );
}

export function computeGarageRecon(
  view: GarageReconWebView,
  draft: GarageReconDraftRow[],
): GarageReconComputed {
  const { rows, used } = computeWork(view, draft);
  const out: GarageReconComputed = { work: rows };
  for (const { key, rows: source } of view.sheets) {
    if (key === "work") continue;
    if (key === "info") {
      out.info = computeInfo(view, rows);
      continue;
    }
    const map = key === "cash" || key === "bank" ? used[key] : used.invoice;
    out[key] = readOnly(
      source,
      // Hai hóa đơn có thể trùng mã nên kèm vị trí.
      (r, i) => `${str(r.code)}#${i}`,
      (r) => {
        const own = map.get(lower(r.code));
        // Phần phiếu ngoài kỳ đang dùng do máy chủ tính, nháp không đổi được.
        const amount = (own?.amount ?? 0) + num(r.outsideUsed);
        const codes = [own?.caseCode, str(r.outsideBy)]
          .filter(Boolean)
          .join(", ");
        const none =
          key !== "cash"
            ? "Chưa gắn"
            : str(r.cases)
              ? "Chưa vào hạng mục"
              : "Chưa gắn phiếu";
        return {
          used: amount,
          left: num(r.counted) - amount,
          usedBy: codes || none,
          usedCodes: codes,
        };
      },
    );
  }
  return out;
}
