import type { SheetGridViewState } from "@/v2/core/reconciliation";
import type { GarageReconSheetKey } from "./garageReconWeb.type";
import type {
  GarageReconDocumentScope,
  GarageReconVerdictFilter,
} from "./garageReconWebSheet.rule";

/** Phần người dùng đang xem; giữ nguyên khi lấy số liệu mới. */
export interface GarageReconUiState {
  sheet: GarageReconSheetKey;
  query: string;
  verdict: GarageReconVerdictFilter;
  /** Chỉ xem các hàng đã sửa. */
  edited: boolean;
  documents: GarageReconDocumentScope;
  views: Partial<Record<GarageReconSheetKey, SheetGridViewState>>;
  highlight: string | null;
}

export const INITIAL_GARAGE_RECON_UI: GarageReconUiState = {
  sheet: "work",
  query: "",
  verdict: "all",
  edited: false,
  documents: "year",
  views: {},
  highlight: null,
};

export type SetGarageReconUi = (patch: Partial<GarageReconUiState>) => void;
