import * as React from "react";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import type { GarageWorkshopBranchScope } from "../pages/GarageWorkshopProgressPage.filters";

/**
 * Khóa query của bộ lọc tiến độ xưởng. Tiền tố `workshop.` để khung tab của trang gộp
 * cất và trả lại khi chuyển tab (xem `useV2ModuleTabState`).
 */
export const WORKSHOP_SEARCH_PARAM = "workshop.q";
export const WORKSHOP_CLASSIFICATION_PARAM = "workshop.class";
export const WORKSHOP_SCOPE_PARAM = "workshop.scope";

/** Tìm kiếm và phân loại nằm trên URL để rời trang rồi quay lại vẫn còn. */
export function useWorkshopUrlFilters() {
  const [search, setSearchParam] = useV2UrlParam(WORKSHOP_SEARCH_PARAM);
  const [classification, setClassification] = useV2UrlParam(
    WORKSHOP_CLASSIFICATION_PARAM,
  );
  return {
    search: search ?? "",
    setSearch: setSearchParam,
    classification,
    setClassification,
  };
}

/** Phạm vi chi nhánh: mặc định "current", chỉ ghi URL khi chọn "all". */
export function useWorkshopUrlScope(): [
  GarageWorkshopBranchScope,
  (next: GarageWorkshopBranchScope) => void,
] {
  const [raw, setRaw] = useV2UrlParam(WORKSHOP_SCOPE_PARAM);
  const scope: GarageWorkshopBranchScope = raw === "all" ? "all" : "current";
  const setScope = React.useCallback(
    (next: GarageWorkshopBranchScope) => setRaw(next === "all" ? "all" : null),
    [setRaw],
  );
  return [scope, setScope];
}
