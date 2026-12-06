import * as React from "react";
import type { DebtDirection } from "@/v2/core/debts";

interface DirectionSelection {
  /** Cách gộp + phạm vi lúc chọn; khác với hiện tại thì lựa chọn coi như rỗng */
  scopeKey: string;
  keys: string[];
}

const EMPTY_KEYS: string[] = [];
const INITIAL: Record<DebtDirection, DirectionSelection> = {
  RECEIVABLE: { scopeKey: "", keys: EMPTY_KEYS },
  PAYABLE: { scopeKey: "", keys: EMPTY_KEYS },
};

/**
 * Dòng đã chọn của từng tab (phải thu / phải trả) trên trang công nợ.
 * Đổi cách gộp hoặc phạm vi (`scopeKey`) thì lựa chọn cũ không còn hiệu lực, không cần effect để xóa.
 */
export function useGarageDebtsSelection(scopeKey: string) {
  const [byDirection, setByDirection] =
    React.useState<Record<DebtDirection, DirectionSelection>>(INITIAL);

  const keysOf = React.useCallback(
    (direction: DebtDirection): string[] => {
      const current = byDirection[direction];
      return current.scopeKey === scopeKey ? current.keys : EMPTY_KEYS;
    },
    [byDirection, scopeKey],
  );

  const setKeysOf = React.useCallback(
    (direction: DebtDirection, keys: string[]) =>
      setByDirection((prev) => ({
        ...prev,
        [direction]: { scopeKey, keys },
      })),
    [scopeKey],
  );

  return { keysOf, setKeysOf };
}
