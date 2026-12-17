import { useCallback, useState } from "react";

export interface UseDrawerCancelEditParams {
  creating: boolean;
  dirty: boolean;
  onClose: () => void;
  onReset: () => void;
  onBackToView: () => void;
}

/** Điều phối hủy chỉnh sửa trên drawer V2: tạo mới thì đóng, sửa bản ghi có sẵn thì quay về view (có confirm nếu dirty). */
export function useDrawerCancelEdit({
  creating,
  dirty,
  onClose,
  onReset,
  onBackToView,
}: UseDrawerCancelEditParams) {
  const [discardOpen, setDiscardOpen] = useState(false);

  const confirmDiscard = useCallback(() => {
    setDiscardOpen(false);
    onReset();
    if (creating) onClose();
    else onBackToView();
  }, [creating, onClose, onReset, onBackToView]);

  const cancelEdit = useCallback(() => {
    if (dirty) {
      setDiscardOpen(true);
      return;
    }
    if (creating) onClose();
    else {
      onReset();
      onBackToView();
    }
  }, [creating, dirty, onClose, onReset, onBackToView]);

  const cancelDiscard = useCallback(() => setDiscardOpen(false), []);

  return { discardOpen, cancelEdit, confirmDiscard, cancelDiscard };
}
