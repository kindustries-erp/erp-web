import type * as React from "react";
import { PencilLine } from "lucide-react";
import {
  V2Button,
  V2Combobox,
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components";
import type {
  GarageReconUiState,
  SetGarageReconUi,
} from "../../domain/garageReconUi.type";
import type {
  GarageReconDocumentScope,
  GarageReconVerdictFilter,
} from "../../domain/garageReconWebSheet.rule";

/** Sheet Đối soát lọc theo kết luận; ba sheet chứng từ chọn cả năm hay trong kỳ. */
export type GarageReconSheetFilterKind = "verdict" | "documents" | null;

export interface GarageReconSheetFilterProps {
  ui: GarageReconUiState;
  setUi: SetGarageReconUi;
  filter: GarageReconSheetFilterKind;
  /** Số hàng đã sửa. */
  edited: number;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

const VERDICTS: GarageReconVerdictFilter[] = ["all", "open", "matched"];
const DOCUMENTS: GarageReconDocumentScope[] = ["year", "period"];

/** Bộ lọc nhanh cạnh ô tìm, đổi theo sheet đang xem. */
export const GarageReconSheetFilter: React.FC<GarageReconSheetFilterProps> = ({
  ui,
  setUi,
  filter,
  edited,
  k,
}) => {
  if (filter === "verdict") {
    return (
      <>
        <V2Combobox
          className="w-40"
          searchable={false}
          aria-label={k("page.verdictFilter")}
          value={ui.verdict}
          options={VERDICTS.map((value) => ({
            value,
            label: k(`page.verdicts.${value}`),
          }))}
          onValueChange={(value) =>
            setUi({
              verdict: (value ?? "all") as GarageReconVerdictFilter,
              edited: false,
            })
          }
        />
        <V2Button
          size="sm"
          variant="outline"
          className={ui.edited ? "border-primary text-primary" : undefined}
          aria-pressed={ui.edited}
          disabled={!edited && !ui.edited}
          onClick={() => setUi({ edited: !ui.edited, highlight: null })}
          leftIcon={<PencilLine className="h-4 w-4" />}
        >
          {k("page.editedRows", { count: edited })}
        </V2Button>
      </>
    );
  }
  if (filter !== "documents") return null;
  return (
    <div className="w-fit shrink-0">
      <V2TabBar
        variant={V2TabBarVariant.SUB}
        className="pb-0"
        ariaLabel={k("page.documentsFilter")}
        activeTabKey={ui.documents}
        tabs={DOCUMENTS.map((key) => ({
          key,
          label: k(`page.documents.${key}`),
        }))}
        onTabChange={(key) =>
          setUi({
            documents: key as GarageReconDocumentScope,
            highlight: null,
          })
        }
      />
    </div>
  );
};
GarageReconSheetFilter.displayName = "GarageReconSheetFilter";
