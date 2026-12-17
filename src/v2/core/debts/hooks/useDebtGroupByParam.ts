import { useCallback } from "react";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import {
  DEFAULT_DEBT_GROUP_BY,
  parseDebtGroupBy,
} from "../domain/rules/debtGroupBy.rule";
import type { DebtGroupBy } from "../domain/types/debtGroup.types";

export const DEBT_GROUP_BY_PARAM = "groupBy";

/**
 * Cách gộp công nợ ("Xem theo") nằm trên URL (`?groupBy=customer`) để tải lại hoặc gửi link
 * vẫn giữ. Mặc định (theo xe) thì bỏ tham số; giá trị lạ đọc thành mặc định.
 */
export function useDebtGroupByParam() {
  const params = useV2SearchParams();
  const groupBy = parseDebtGroupBy(params.get(DEBT_GROUP_BY_PARAM));

  const setGroupBy = useCallback((next: DebtGroupBy) => {
    updateV2SearchParams((search) => {
      if (next === DEFAULT_DEBT_GROUP_BY) search.delete(DEBT_GROUP_BY_PARAM);
      else search.set(DEBT_GROUP_BY_PARAM, next);
    });
  }, []);

  return { groupBy, setGroupBy };
}
