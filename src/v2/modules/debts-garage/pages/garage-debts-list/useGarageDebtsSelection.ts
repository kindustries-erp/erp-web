import * as React from "react";
import type { DebtDirection } from "@/v2/core/debts";

interface DirectionSelection {
  /** Cách gộp + phạm vi lúc chọn; khác với hiện tại thì lựa chọn coi như rỗng */
  scopeKey: string;
  keys: string[];
}

type SelectionState = Record<DebtDirection, DirectionSelection>;

const EMPTY_KEYS: string[] = [];
const INITIAL: SelectionState = {
  RECEIVABLE: { scopeKey: "", keys: EMPTY_KEYS },
  PAYABLE: { scopeKey: "", keys: EMPTY_KEYS },
};
/** Lựa chọn dòng sống qua việc rời trang rồi quay lại: mảng khóa quá lớn để đưa lên URL nên lưu theo phiên trình duyệt. */
export const DEBTS_SELECTION_STORAGE_KEY = "v2.debtsGarage.selection";

const isDirectionSelection = (value: unknown): value is DirectionSelection =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as DirectionSelection).scopeKey === "string" &&
  Array.isArray((value as DirectionSelection).keys) &&
  (value as DirectionSelection).keys.every((k) => typeof k === "string");

const readSelection = (): SelectionState => {
  try {
    const raw = window.sessionStorage.getItem(DEBTS_SELECTION_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<SelectionState>) : {};
    return {
      RECEIVABLE: isDirectionSelection(parsed.RECEIVABLE)
        ? parsed.RECEIVABLE
        : INITIAL.RECEIVABLE,
      PAYABLE: isDirectionSelection(parsed.PAYABLE)
        ? parsed.PAYABLE
        : INITIAL.PAYABLE,
    };
  } catch {
    return INITIAL;
  }
};

const writeSelection = (state: SelectionState): void => {
  try {
    window.sessionStorage.setItem(
      DEBTS_SELECTION_STORAGE_KEY,
      JSON.stringify(state),
    );
  } catch {
    // Hết dung lượng hoặc bị chặn: chỉ mất khả năng khôi phục lựa chọn.
  }
};

/**
 * Dòng đã chọn của từng tab (phải thu / phải trả) trên trang công nợ.
 * Đổi cách gộp hoặc phạm vi (`scopeKey`) thì lựa chọn cũ không còn hiệu lực, không cần effect để xóa.
 */
export function useGarageDebtsSelection(scopeKey: string) {
  const [byDirection, setByDirection] =
    React.useState<SelectionState>(readSelection);
  React.useEffect(() => writeSelection(byDirection), [byDirection]);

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
