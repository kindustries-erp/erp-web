import type {
  ReconciliationTranslate,
  SheetGridCellView,
  SheetGridEditor,
  SheetGridOption,
} from "@/v2/core/reconciliation";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  FinanceReconField,
  FinanceReconInvoiceField,
  FinanceReconRecord,
} from "../../domain/financeRecon.type";
import {
  fieldId,
  linkId,
  type FinanceReconModel,
} from "../../domain/financeReconModel.rule";
import { financeDocumentOptions } from "../../domain/financeReconPicker.rule";
import { financeVerdictBadge } from "../../domain/financeReconSheet.rule";

interface Input {
  model: FinanceReconModel;
  records: ReadonlyMap<string, FinanceReconRecord>;
  canFill: boolean;
  /** Có quyền sửa hóa đơn: điền được mục đích, ghi chú ở sheet Theo hóa đơn. */
  canFillInvoice: boolean;
  k: ReconciliationTranslate;
}

export const FINANCE_FIELD_COLUMNS: Record<string, FinanceReconField> = {
  partner: "partnerId",
  purpose: "purpose",
  branch: "branchIds",
  note: "note",
};
export const FINANCE_INVOICE_COLUMNS: Record<string, FinanceReconInvoiceField> =
  { purpose: "invoicePurpose", note: "invoiceNote" };
/** Cột thuộc về từng cặp cấn trừ; các cột còn lại thuộc chứng từ nên chỉ hiện ở hàng đầu. */
const PAIR_COLUMNS = new Set(["invoice", "statement", "amount"]);
const PAIR_DETAILS = new Set([...PAIR_COLUMNS, "description"]);

/** Cột chọn chứng từ của sheet điền. */
export const financeTargetKey = (record: FinanceReconRecord) =>
  record.sheet === "statement" ? "invoice" : "statement";

/** Cách hiện và cách điền từng ô của sheet đang xem. */
export function createFinanceReconCells(input: Input) {
  const { model, records, canFill, k } = input;
  const { index, draft } = model;
  const beforeEdit = (value: unknown) =>
    k("page.beforeEdit", { value: String(value ?? "") || k("page.blank") });

  const suggestionOf = (record: FinanceReconRecord) => {
    const { suggestion } = record;
    if (!suggestion) return undefined;
    const code =
      record.sheet === "statement"
        ? index.invoices.get(suggestion.invoiceId)?.code
        : index.sources.get(suggestion.sourceId)?.code;
    const level = k(suggestion.strong ? "page.strong" : "page.weak");
    return {
      hint: k("page.suggestionHint", {
        amount: formatNumber(suggestion.amount),
        reasons: suggestion.reasons
          .map((r) => k(`page.reasons.${r}`))
          .join(", "),
      }),
      suggestion: {
        text: `${code} · ${level}`,
        strong: suggestion.strong,
        acceptLabel: k("page.accept", { code }),
      },
    };
  };

  const describePair = (
    record: FinanceReconRecord,
    key: string,
  ): SheetGridCellView | undefined => {
    const { pair } = record;
    const isTarget = key === financeTargetKey(record);
    if (pair?.garage) {
      const { caseCode } = pair.garage;
      return {
        hint: k("page.garageLocked", { code: caseCode }),
        ...(isTarget && { link: true, lockedBy: caseCode }),
      };
    }
    if (!canFill) return isTarget && pair ? { link: true } : undefined;
    const closed =
      !pair &&
      (record.verdict === "pending"
        ? "pending"
        : index.sources.get(record.sourceId ?? "")?.loan && "loan");
    if (closed) return { hint: k(`page.closed.${closed}`) };
    if (!pair && !isTarget) return { hint: k("page.closed.pickFirst") };
    if (!pair) {
      return {
        editable: true,
        placeholder: k("page.choose"),
        ...suggestionOf(record),
      };
    }
    const own = draft.get(linkId(pair.sourceId, pair.invoiceId));
    const before = pair.saved?.amount;
    const filled =
      own !== undefined && (isTarget ? !pair.saved : before !== pair.amount);
    const left =
      record.sheet === "statement"
        ? model.sourceLeft(index.sources.get(pair.sourceId)!)
        : model.invoiceLeft(index.invoices.get(pair.invoiceId)!);
    return {
      editable: true,
      filled,
      plain: !filled && Boolean(pair.saved),
      // Số đã ghi: dán hay xóa cả vùng thì bỏ qua, chỉ đổi khi chọn đúng một ô.
      guarded: Boolean(pair.saved),
      link: isTarget,
      add: isTarget
        ? {
            label: k(`page.${left > 0 ? "addNext" : "addFull"}.${key}`, {
              left: formatNumber(left),
            }),
            disabled: left <= 0,
          }
        : undefined,
      changed: filled
        ? beforeEdit(
            !isTarget && before !== undefined ? formatNumber(before) : null,
          )
        : undefined,
    };
  };

  const describeField = (
    record: FinanceReconRecord,
    column: string,
  ): SheetGridCellView | undefined => {
    if (!canFill) return undefined;
    const field = FINANCE_FIELD_COLUMNS[column];
    const source = index.sources.get(record.sourceId!)!;
    const filled = draft.has(fieldId(source.id, field));
    const labels = {
      partnerId: index.partnerLabels.get(source.partnerId ?? ""),
      purpose: index.purposes.label(source.purpose, source.direction),
      branchIds: source.branchIds
        .map((id) => index.branchLabels.get(id))
        .join(", "),
      note: source.note,
    };
    return {
      editable: true,
      filled,
      changed: filled ? beforeEdit(labels[field]) : undefined,
      placeholder: field === "note" ? undefined : k("page.choose"),
    };
  };

  const describeInvoiceField = (
    record: FinanceReconRecord,
    column: string,
  ): SheetGridCellView | undefined => {
    if (!canFill) return undefined;
    if (!input.canFillInvoice) return { hint: k("page.closed.invoiceRight") };
    const invoice = index.invoices.get(record.invoiceId!)!;
    const isPurpose = column === "purpose";
    const filled = draft.has(
      fieldId(invoice.id, FINANCE_INVOICE_COLUMNS[column]),
    );
    const before = isPurpose
      ? index.purposes.invoiceLabel(invoice.purposeId, invoice.direction)
      : invoice.note;
    return {
      editable: true,
      filled,
      changed: filled ? beforeEdit(before) : undefined,
      placeholder: isPurpose ? k("page.choose") : undefined,
    };
  };

  const describeCell = (
    rowId: string,
    key: string,
  ): SheetGridCellView | undefined => {
    const record = records.get(rowId);
    if (!record) return undefined;
    if (!record.first && !PAIR_COLUMNS.has(key)) {
      const own = record.sheet === "invoice" && PAIR_DETAILS.has(key);
      if (!own) return { repeat: key === "code" ? "code" : "blank" };
    }
    if (key === "verdict") return { badge: financeVerdictBadge(record) };
    if (record.sheet !== "statement" && record.sheet !== "invoice") {
      return undefined;
    }
    if (PAIR_COLUMNS.has(key)) return describePair(record, key);
    if (key === "memo") {
      return canFill
        ? {
            editable: true,
            plain: true,
            placeholder: k("page.memoPlaceholder"),
          }
        : undefined;
    }
    if (record.sheet === "invoice") {
      return key in FINANCE_INVOICE_COLUMNS
        ? describeInvoiceField(record, key)
        : undefined;
    }
    return key in FINANCE_FIELD_COLUMNS
      ? describeField(record, key)
      : undefined;
  };

  const getEditor = (rowId: string, key: string): SheetGridEditor => {
    const record = records.get(rowId);
    if (!record) return { type: "text" };
    if (key === "amount") return { type: "money" };
    if (record.sheet === "invoice" && key === "purpose") {
      const invoice = index.invoices.get(record.invoiceId!)!;
      const current = model.invoiceFieldOf(invoice, "invoicePurpose");
      return {
        type: "select",
        current,
        options: index.purposes.invoiceOptions(invoice.direction, current),
        clearLabel: k("page.clearValue"),
      };
    }
    const field = FINANCE_FIELD_COLUMNS[key];
    if (record.sheet === "statement" && field && field !== "note") {
      const source = index.sources.get(record.sourceId!)!;
      const plain = (list: { id: string; label: string }[]) =>
        list.map(({ id, label }) => ({ value: id, label }));
      const options: SheetGridOption[] =
        field === "purpose"
          ? index.purposes.options(source.direction)
          : plain(
              field === "partnerId" ? model.view.partners : model.view.branches,
            );
      return {
        type: "select",
        current: model.fieldOf(source, field),
        options,
        clearLabel: k("page.clearValue"),
      };
    }
    if (key === financeTargetKey(record)) {
      return {
        type: "select",
        current:
          record.sheet === "statement"
            ? record.pair?.invoiceId
            : record.pair?.sourceId,
        searchPlaceholder: k("page.findDocument"),
        emptyLabel: k("page.noDocument"),
        moreLabel: k("page.usedUpDocuments"),
        clearLabel: k(`page.unlink.${key}`),
        options: financeDocumentOptions(model, record, k),
      };
    }
    return { type: "text" };
  };

  return { describeCell, getEditor };
}
