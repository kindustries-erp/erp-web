import { useCallback, useEffect, useState } from "react";
import type { PageKey } from "@/shared/types";
import type { V2SearchItem } from "@/v2/shared/components";
import {
  openSectionProcess,
  openShellNavItem,
} from "../adapters/useV2ShellNavigate";

interface UseV2ShellSearchModalOptions {
  handleTabSelect: (instanceId: string) => void;
  navigate: (page: PageKey) => void;
}

/**
 * Trạng thái modal Ctrl+K của shell. Chọn tab đang mở thì chuyển đúng instance,
 * chọn mục menu thì điều hướng theo pageKey, chọn câu "Tôi muốn…" thì mở trang
 * quy trình và bung đúng câu; sau đó đóng modal.
 */
export function useV2ShellSearchModal({
  handleTabSelect,
  navigate,
}: UseV2ShellSearchModalOptions) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelect = useCallback(
    (item: V2SearchItem) => {
      if (item.section === "intent" && item.processGroup) {
        openSectionProcess(item.processGroup, item.intentId);
      } else if (item.section === "open-tab" && item.instanceId) {
        handleTabSelect(item.instanceId);
      } else {
        openShellNavItem(item.id, navigate);
      }
      setOpen(false);
    },
    [handleTabSelect, navigate],
  );

  return { open, setOpen, handleSelect };
}
