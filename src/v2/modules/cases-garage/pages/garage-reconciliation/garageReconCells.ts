import type {
  SheetGridCellView,
  SheetGridEditor,
} from "@/v2/core/reconciliation";
import { formatDisplayDate } from "@/v2/shared/components";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import {
  GARAGE_RECON_MEMO_KEY,
  type GarageReconComputed,
  type GarageReconDraftRow,
  type GarageReconLinkKey,
  type GarageReconRecord,
  type GarageReconSheetKey,
  type GarageReconWebView,
} from "../../domain/garageReconWeb.type";
import {
  canFillCell,
  hasSavedLink,
  isLinkKey,
  isDraftKey,
  isIdentityKey,
} from "../../domain/garageReconWebDraft.rule";
import { flowKey, flowOf } from "../../domain/garageReconWebFlow.rule";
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
  /** Được đổi, gỡ chứng từ đã ghi. */
  canRelink: Record<GarageReconLinkKey, boolean>;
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
  const { view, computed, sheet, canFill, canRelink, k } = input;
  const records = new Map(computed[sheet]?.map((r) => [r.id, r]));
  const drafts = new Map(input.draft.map((d) => [d.id, d]));
  const allowed = (key: string) =>
    key === "invoiceCode"
      ? view.access.invoices
      : key !== "statementCode" || view.access.bank || view.access.cash;

  const isLinked = (key: string, value: unknown) =>
    Boolean(value) && linkTarget(computed, key, String(value)) !== null;
  const beforeEdit = (record: GarageReconRecord, key: string) =>
    k("page.beforeEdit", {
      value: String(record.base[key] ?? "") || k("page.blank"),
    });

  /** Vì sao ô ở cột điền lại khóa. */
  const closedReason = (record: GarageReconRecord, key: string) => {
    if (isIdentityKey(key)) return record.added ? null : "addedOnly";
    if (!isDraftKey(key)) return null;
    return isLinkKey(key) ? "right" : "hasVoucher";
  };

  const describeCell = (
    rowId: string,
    key: string,
  ): SheetGridCellView | undefined => {
    const record = records.get(rowId);
    if (!record) return undefined;
    const value = record.cells[key];
    if (key === "verdict") return { badge: verdictBadge(String(value ?? "")) };
    const flow =
      key === flowKey(sheet) ? flowOf(sheet, record.cells) : undefined;
    if (sheet === "work") {
      if (key === "stt" && record.added && canFill) {
        return { removeLabel: k("page.removeRow") };
      }
      const own = drafts.get(rowId);
      const filled = isIdentityKey(key)
        ? record.added && Boolean(own?.[key])
        : isDraftKey(key) && own?.cells[key] !== undefined;
      const changed = filled ? beforeEdit(record, key) : undefined;
      const saved = hasSavedLink(record, key);
      const mayEdit = !isLinkKey(key) || !saved || canRelink[key];
      if (canFill && allowed(key) && mayEdit && canFillCell(record, key)) {
        return {
          editable: true,
          filled,
          changed,
          flow,
          // Chứng từ đã ghi: nền như ô thường, đổi được khi bấm đúp.
          ...(saved && {
            guarded: true,
            plain: !filled,
            link: isLinked(key, value),
          }),
          ...(!saved && { plain: key === GARAGE_RECON_MEMO_KEY }),
          placeholder:
            key === GARAGE_RECON_MEMO_KEY
              ? k("page.memoPlaceholder")
              : SELECTS.has(key)
                ? k("page.choose")
                : undefined,
        };
      }
      if (filled) {
        return { filled, changed, flow, plain: key === GARAGE_RECON_MEMO_KEY };
      }
      const closed = canFill && closedReason(record, key);
      if (closed) {
        return {
          flow,
          hint: k(`page.closed.${closed}`),
          link: isLinked(key, value),
        };
      }
    }
    if (flow) return { flow };
    // Mã phiếu ở sheet Thông tin phiếu là chính hàng đó, không cần liên kết.
    const isLink =
      LINKS.has(key) && !(sheet === "info" && key === "caseCode") && value;
    return isLink && isLinked(key, value) ? { link: true } : undefined;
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
        moreLabel: k("page.usedUpDocuments"),
        clearLabel: k(`page.unlink.${key}`),
        options: list.map((c) => ({
          value: c.code,
          label: c.code,
          description: [c.party, c.content].filter(Boolean).join(" · "),
          detail: [
            k("page.documentLeft", {
              left: formatNumber(c.left),
              date: formatDisplayDate(c.date),
            }),
            c.usedBy && k("page.documentUsedBy", { codes: c.usedBy }),
          ]
            .filter(Boolean)
            .join(" · "),
          extra: c.usedUp,
          group: k(c.sameParty ? "page.sameParty" : "page.otherParty"),
          search: `${c.left} ${c.amount}`,
        })),
      };
    }
    return { type: "text" };
  };

  return { describeCell, getEditor };
}
