import * as React from "react";
import { ExternalLink, Plus, RotateCcw, Unlink } from "lucide-react";
import {
  readSheetMemory,
  writeSheetMemory,
  type ReconciliationSheetGridProps,
  type ReconciliationTranslate,
  type useReconciliationDraft,
} from "@/v2/core/reconciliation";
import { FinanceReconRowCard } from "../../components/molecules/finance-recon-row-card";
import type {
  FinanceReconDraftRow,
  FinanceReconRecord,
} from "../../domain/financeRecon.type";
import {
  changeFinanceTarget,
  hasFinanceDraft,
  resetFinanceRow,
} from "../../domain/financeReconDraft.rule";
import type { FinanceReconModel } from "../../domain/financeReconModel.rule";
import { financeTargetKey } from "./financeReconCells";

const CARD_MEMORY = "finance-recon.card";

interface Input {
  model: FinanceReconModel;
  records: ReadonlyMap<string, FinanceReconRecord>;
  draft: ReturnType<typeof useReconciliationDraft<FinanceReconDraftRow>>;
  /** Đang ở sheet điền và điền được. */
  enabled: boolean;
  onAddPair: (record: FinanceReconRecord) => void;
  describeCell: NonNullable<ReconciliationSheetGridProps["describeCell"]>;
  k: ReconciliationTranslate;
}

const openTab = (url: string) => window.open(url, "_blank", "noopener");

/** Việc trên từng hàng: thêm, gỡ cặp cấn trừ, bỏ thay đổi, mở chứng từ gốc; và thẻ tóm tắt cạnh ô đang điền. */
export function useFinanceReconRowTools(input: Input) {
  const { model, records, draft, enabled, k } = input;
  const [card, setCard] = React.useState(() =>
    readSheetMemory(CARD_MEMORY, true),
  );

  const leftOf = (record: FinanceReconRecord) =>
    record.sheet === "statement"
      ? model.sourceLeft(model.index.sources.get(record.sourceId!)!)
      : model.invoiceLeft(model.index.invoices.get(record.invoiceId!)!);

  const getRowMenu: ReconciliationSheetGridProps["getRowMenu"] = (rowId) => {
    const record = records.get(rowId);
    if (!record) return [];
    const target = financeTargetKey(record);
    const { pair, sourceId } = record;
    return [
      {
        id: "addPair",
        label: k(`page.addPair.${target}`),
        icon: Plus,
        disabled: !pair || leftOf(record) <= 0,
        onClick: () => input.onAddPair(record),
      },
      {
        id: "unlink",
        label: k(`page.unlink.${target}`),
        icon: Unlink,
        disabled: !pair || pair.garage !== null,
        onClick: () =>
          draft.change(
            (current) =>
              changeFinanceTarget(current, model, record, null) ?? current,
          ),
      },
      {
        id: "resetRow",
        label: k(`page.resetRow.${record.sheet}`),
        icon: RotateCcw,
        disabled: !hasFinanceDraft(draft.draft, record),
        onClick: () =>
          draft.change((current) => resetFinanceRow(current, record)),
      },
      {
        id: "openSource",
        label: k("page.openSource"),
        icon: ExternalLink,
        disabled: !sourceId,
        onClick: () =>
          openTab(
            `/cashflow-management?tab=${model.view.sourceType.toLowerCase()}&open=${sourceId}`,
          ),
      },
    ];
  };

  return {
    getRowMenu: enabled ? getRowMenu : undefined,
    renderRowCard:
      enabled && card
        ? (rowId: string, key: string) => {
            const record = records.get(rowId);
            return record && input.describeCell(rowId, key)?.editable ? (
              <FinanceReconRowCard record={record} model={model} k={k} />
            ) : null;
          }
        : undefined,
    /** Có: hiện nút bật tắt thẻ. */
    cardToggle: enabled
      ? {
          on: card,
          toggle: () => {
            writeSheetMemory(CARD_MEMORY, !card);
            setCard(!card);
          },
        }
      : null,
  };
}
