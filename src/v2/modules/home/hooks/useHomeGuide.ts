import { useMemo, useState } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { HomeResolvedCard } from "../home.type";
import { buildHomeGuides } from "../guide/buildHomeGuide";
import type { HomePageProps } from "../pages/HomePage.type";

/** Hướng dẫn của mọi thẻ và thẻ đang mở trong drawer. */
export function useHomeGuide(
  { sections, isAdmin }: Pick<HomePageProps, "sections" | "isAdmin">,
  cards: HomeResolvedCard[],
) {
  const { t, locale } = useV2Translation();
  const [cardId, setCardId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [isMinimized, setMinimized] = useState(false);

  const guides = useMemo(
    () => buildHomeGuides({ sections, cards, locale, isAdmin, t }),
    [sections, cards, locale, isAdmin, t],
  );

  const openGuide = async (id: string) => {
    // Drawer nằm ngoài khung sơ đồ nên không hiện được khi khung đang toàn màn hình.
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
    }
    setCardId(id);
    setMinimized(false);
    setOpen(true);
  };

  return {
    guides,
    open,
    isMinimized,
    setMinimized,
    cardId,
    /** Giữ thẻ cuối khi đóng để nội dung không biến mất giữa hiệu ứng. */
    guide: guides.find((guide) => guide.id === cardId) ?? null,
    openGuide,
    closeGuide: () => setOpen(false),
  };
}
