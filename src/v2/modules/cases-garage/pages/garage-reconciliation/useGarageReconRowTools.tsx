import * as React from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import {
  readSheetMemory,
  writeSheetMemory,
  type useReconciliationDraft,
  type ReconciliationSheetGridProps,
} from "@/v2/core/reconciliation";
import { GarageReconRowCard } from "../../components/garage-recon-row-card";
import type {
  GarageReconComputed,
  GarageReconDraftRow,
  GarageReconRecord,
} from "../../domain/garageReconWeb.type";
import {
  hasFills,
  isAddedDraftRow,
  resetDraftRow,
} from "../../domain/garageReconWebDraft.rule";

const CARD_MEMORY = "garage-recon.card";

interface Input {
  computed: GarageReconComputed;
  draft: ReturnType<typeof useReconciliationDraft<GarageReconDraftRow>>;
  /** Đang ở sheet Đối soát và điền được. */
  enabled: boolean;
  describeCell: NonNullable<ReconciliationSheetGridProps["describeCell"]>;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

const sameCase = (rows: GarageReconRecord[], record: GarageReconRecord) =>
  rows.filter((r) => r.cells.caseCode === record.cells.caseCode);

/** Mở phiếu dịch vụ ở tab mới để sửa số tiền, ngày, phương thức. */
const openCase = (caseId: string) =>
  window.open(
    `/cases-garage?open=${encodeURIComponent(caseId)}`,
    "_blank",
    "noopener",
  );

/** Việc trên từng hàng: chuột phải mở phiếu hoặc bỏ thay đổi, và thẻ tóm tắt cạnh ô đang điền. */
export function useGarageReconRowTools(input: Input) {
  const { computed, draft, enabled, describeCell, k } = input;
  const [card, setCard] = React.useState(() =>
    readSheetMemory(CARD_MEMORY, true),
  );
  const rows = computed.work ?? [];
  const find = (id: string) => rows.find((r) => r.id === id);

  const getRowMenu: ReconciliationSheetGridProps["getRowMenu"] = (rowId) => {
    const record = find(rowId);
    if (!record) return [];
    // Khóa hàng có sẵn bắt đầu bằng id phiếu; hàng thêm mượn của hàng cùng phiếu.
    const source = sameCase(rows, record).find((r) => !isAddedDraftRow(r));
    const own = draft.draft.find((d) => d.id === rowId);
    return [
      {
        id: "openCase",
        label: k("page.openCase"),
        icon: ExternalLink,
        disabled: !source,
        onClick: () => source && openCase(source.id.split(":")[0]),
      },
      ...(record.added
        ? []
        : [
            {
              id: "resetRow",
              label: k("page.resetRow"),
              icon: RotateCcw,
              disabled: !own || !hasFills(own),
              onClick: () =>
                draft.change((current) => resetDraftRow(current, rowId)),
            },
          ]),
    ];
  };

  return {
    getRowMenu: enabled ? getRowMenu : undefined,
    renderRowCard:
      enabled && card
        ? (rowId: string, key: string) => {
            const record = find(rowId);
            return record && describeCell(rowId, key)?.editable ? (
              <GarageReconRowCard
                record={record}
                caseRows={sameCase(rows, record)}
                k={k}
              />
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
