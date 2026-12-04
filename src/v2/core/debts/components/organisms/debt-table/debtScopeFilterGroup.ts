import type { V2FilterGroup } from "@/v2/shared/components";
import { parseDebtListScope } from "../../../domain/rules/debtListScope.rule";
import {
  DEBT_LIST_SCOPES,
  type DebtListScope,
} from "../../../domain/types/debtGroup.types";
import type { DebtTranslate } from "./debtTable.amounts";

/**
 * Nhóm lọc nhanh "Còn nợ | Tất cả" cho toolbar bảng công nợ. "Tất cả" là khóa gốc, nên khi đang
 * ở "Còn nợ" nút chế độ xem hiện thêm nhãn phạm vi.
 */
export function buildDebtScopeFilterGroup(
  t: DebtTranslate,
  scope: DebtListScope,
  onChange: (scope: DebtListScope) => void,
): V2FilterGroup {
  return {
    title: t("v2.debts.scopeTitle"),
    items: DEBT_LIST_SCOPES.map((key) => ({
      key,
      label: t(`v2.debts.scope.${key}`),
    })),
    activeKey: scope,
    allKey: "all",
    onChange: (key) => onChange(parseDebtListScope(key)),
  };
}
