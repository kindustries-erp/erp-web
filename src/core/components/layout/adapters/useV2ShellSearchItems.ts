import { createElement, useMemo } from "react";
import { ListChecks } from "lucide-react";
import type {
  V2SearchItem,
  V2SidebarSectionData,
  V2TabEntry,
} from "@/v2/shared/components";
import {
  appendIntentSearchItems,
  flattenNavSectionsToSearchItems,
  mergeOpenTabsFirst,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2TopNavLabel } from "@/v2/shared/types/v2-nav.type";
import { listHomeIntents } from "@/v2/modules/home";
import { useV2OpenTabSearchItems } from "./useV2OpenTabSearchItems";

const INTENT_ICON = createElement(ListChecks, { size: 18 });

/**
 * Danh sách mục cho Ctrl+K của shell: tab đang mở lên trước, rồi đến menu từ `useV2ShellNavSections` (SSOT),
 * cuối cùng là các câu "Tôi muốn…" của những phân hệ người dùng vào được.
 * Mục menu trùng trang đang mở sẽ bị ẩn (xem mergeOpenTabsFirst).
 */
export function useV2ShellSearchItems(
  tabs: V2TabEntry[],
  activeTabId: string,
  sections: V2SidebarSectionData[],
): V2SearchItem[] {
  const { locale } = useV2Translation();
  const navSearchItems = useMemo(
    () => flattenNavSectionsToSearchItems(sections),
    [sections],
  );
  const openTabSearchItems = useV2OpenTabSearchItems(tabs, activeTabId);

  const intents = useMemo(() => {
    const labels = new Map(
      sections.flatMap((sec) =>
        sec.processGroup
          ? [[sec.processGroup, formatV2TopNavLabel(sec.label)] as const]
          : [],
      ),
    );
    return listHomeIntents([...labels.keys()], locale).map((intent) => ({
      ...intent,
      category: labels.get(intent.group),
    }));
  }, [sections, locale]);

  return useMemo(
    () =>
      appendIntentSearchItems(
        mergeOpenTabsFirst(openTabSearchItems, navSearchItems),
        intents,
        INTENT_ICON,
      ),
    [openTabSearchItems, navSearchItems, intents],
  );
}
