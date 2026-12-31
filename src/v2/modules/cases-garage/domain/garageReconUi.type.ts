import type { SheetGridViewState } from "@/v2/core/reconciliation";
import type { GarageReconSheetKey } from "./garageReconWeb.type";
import type { GarageReconVerdictFilter } from "./garageReconWebSheet.rule";

/** Phần người dùng đang xem; giữ nguyên khi lấy số liệu mới. */
export interface GarageReconUiState {
  sheet: GarageReconSheetKey;
  query: string;
  verdict: GarageReconVerdictFilter;
  views: Partial<Record<GarageReconSheetKey, SheetGridViewState>>;
  highlight: string | null;
}

export const INITIAL_GARAGE_RECON_UI: GarageReconUiState = {
  sheet: "work",
  query: "",
  verdict: "all",
  views: {},
  highlight: null,
};

export type SetGarageReconUi = (patch: Partial<GarageReconUiState>) => void;
