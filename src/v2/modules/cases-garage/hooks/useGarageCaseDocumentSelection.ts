import { useCallback, useState } from "react";
import type { GarageCaseDocumentRef } from "@/v2/core/cases-garage";

/** Chứng từ đang xem tóm tắt, gắn với phiếu đã chọn nó để đổi phiếu là tự đóng. */
export function useGarageCaseDocumentSelection(caseId: string) {
  const [selected, setSelected] = useState<{
    caseId: string;
    document: GarageCaseDocumentRef;
  } | null>(null);

  const open = useCallback(
    (document: GarageCaseDocumentRef) => setSelected({ caseId, document }),
    [caseId],
  );
  const close = useCallback(() => setSelected(null), []);

  return {
    document: selected?.caseId === caseId ? selected.document : null,
    open,
    close,
  };
}
