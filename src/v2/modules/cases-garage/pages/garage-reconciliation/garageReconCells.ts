import type {
  SheetGridCellView,
  SheetGridEditor,
} from "@/v2/core/reconciliation";
import { formatDisplayDate } from "@/v2/shared/components";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  GarageReconComputed,
  GarageReconDraftRow,
  GarageReconSheetKey,
  GarageReconWebView,
} from "../../domain/garageReconWeb.type";
import {
  canFillCell,
  isDraftKey,
  isIdentityKey,
} from "../../domain/garageReconWebDraft.rule";
import { listDocumentCandidates } from "../../domain/garageReconWebPicker.rule";
import {
  linkTarget,
  verdictBadge,
} from "../../domain/garageReconWebSheet.rule";

interface Input {
  view: GarageReconWebView;
  computed: GarageReconComputed;
  sheet: GarageReconSheetKey;
  draft: GarageReconDraftRow[];
  canFill: boolean;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

const LINKS = new Set([
  "caseCode",
  "voucherCode",
  "statementCode",
  "invoiceCode",
  "usedBy",
]);
const SELECTS = new Set([
  "newMethod",
  "category",
  "statementCode",
  "invoiceCode",
]);

/** Cách hiện và cách điền từng ô của sheet đang xem. */
export function createGarageReconCells(input: Input) {
  const { view, computed, sheet, canFill, k } = input;
  const records = new Map(computed[sheet]?.map((r) => [r.id, r]));
  const drafts = new Map(input.draft.map((d) => [d.id, d]));
  const allowed = (key: string) =>
    key === "invoiceCode"
      ? view.access.invoices
      : key !== "statementCode" || view.access.bank || view.access.cash;

  const describeCell = (
    rowId: string,
    key: string,
  ): SheetGridCellView | undefined => {
    const record = records.get(rowId);
    if (!record) return undefined;
    const value = record.cells[key];
    if (key === "verdict") return { badge: verdictBadge(String(value ?? "")) };
    if (sheet === "work") {
      if (key === "stt" && record.added && canFill) {
        return { removeLabel: k("page.removeRow") };
      }
      const own = drafts.get(rowId);
      const filled = isIdentityKey(key)
        ? record.added && Boolean(own?.[key])
        : isDraftKey(key) && own?.cells[key] !== undefined;
      if (canFill && allowed(key) && canFillCell(record, key)) {
        return {
          editable: true,
          filled,
          placeholder: SELECTS.has(key) ? k("page.choose") : undefined,
        };
      }
      if (filled) return { filled };
    }
    // Mã phiếu ở sheet Thông tin phiếu là chính hàng đó, không cần liên kết.
    const isLink =
      LINKS.has(key) && !(sheet === "info" && key === "caseCode") && value;
    return isLink && linkTarget(computed, key, String(value))
      ? { link: true }
      : undefined;
  };

  const getEditor = (rowId: string, key: string): SheetGridEditor => {
    const plain = (values: string[]): SheetGridEditor => ({
      type: "select",
      options: values.map((value) => ({ value, label: value })),
    });
    if (key === "newDate") return { type: "date" };
    if (key === "newAmount") return { type: "money" };
    if (key === "newMethod") return plain(view.options.methods);
    if (key === "category") return plain(view.options.categories);
    if (key === "caseCode") {
      return {
        type: "select",
        options: (computed.info ?? []).map(({ cells: c }) => ({
          value: String(c.caseCode),
          label: String(c.caseCode),
          description: [c.plate, c.customer].filter(Boolean).join(" · "),
        })),
      };
    }
    const record = records.get(rowId);
    if (record && (key === "statementCode" || key === "invoiceCode")) {
      const list = listDocumentCandidates(computed, record, key);
      return {
        type: "select",
        searchPlaceholder: k("page.findDocument"),
        emptyLabel: k("page.noDocument"),
        options: list.map((c) => ({
          value: c.code,
          label: c.code,
          description: [c.party, c.content].filter(Boolean).join(" · "),
          detail: k("page.documentLeft", {
            left: formatNumber(c.left),
            date: formatDisplayDate(c.date),
          }),
          group: k(c.sameParty ? "page.sameParty" : "page.otherParty"),
          search: `${c.left} ${c.amount}`,
        })),
      };
    }
    return { type: "text" };
  };

  return { describeCell, getEditor };
}
