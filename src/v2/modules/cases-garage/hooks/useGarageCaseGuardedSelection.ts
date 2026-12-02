import * as React from "react";
import { GarageCaseOpenIntent } from "../components/garage-case-customer-panel";

interface GuardInput {
  currentId: string;
  editing: boolean;
  dirty: boolean;
  startEdit?: () => void;
  discardEdit: () => void;
  select: (caseId: string, intent: GarageCaseOpenIntent) => void;
}

/**
 * Chọn phiếu từ trong drawer khi đang sửa: sang phiếu khác mà còn thay đổi thì hỏi trước.
 * Chọn "sửa" chính phiếu đang mở thì mở form tại chỗ.
 */
export function useGarageCaseGuardedSelection({
  currentId,
  editing,
  dirty,
  startEdit,
  discardEdit,
  select,
}: GuardInput) {
  const [pending, setPending] = React.useState<{
    caseId: string;
    intent: GarageCaseOpenIntent;
  } | null>(null);

  const go = (caseId: string, intent: GarageCaseOpenIntent) => {
    if (editing) discardEdit();
    select(caseId, intent);
  };

  return {
    asking: Boolean(pending),
    selectCase: (caseId: string, intent: GarageCaseOpenIntent) => {
      if (caseId !== currentId) {
        if (dirty) setPending({ caseId, intent });
        else go(caseId, intent);
        return;
      }
      if (intent === GarageCaseOpenIntent.EDIT) {
        // Đang sửa thì giữ nguyên bản nháp.
        if (!editing) startEdit?.();
        return;
      }
      select(caseId, intent);
    },
    confirm: () => {
      if (pending) go(pending.caseId, pending.intent);
      setPending(null);
    },
    dismiss: () => setPending(null),
  };
}
