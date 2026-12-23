import React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Text } from "@/v2/shared/components/atoms";
import type { V2SearchSection } from "./V2UniversalSearchModal.type";

export interface V2UniversalSearchGroupHeaderProps {
  section: V2SearchSection;
}

/** Tiêu đề nhóm trong danh sách Ctrl+K: "Tab đang mở", "Menu" hoặc "Tôi muốn…" */
export const V2UniversalSearchGroupHeader: React.FC<
  V2UniversalSearchGroupHeaderProps
> = ({ section }) => {
  const { t } = useV2Translation();

  const label =
    section === "calculator"
      ? t("v2.universalSearch.groupCalculator", "Máy tính")
      : section === "open-tab"
        ? t("v2.universalSearch.groupOpenTabs", "Tab đang mở")
        : section === "intent"
          ? t("v2.universalSearch.groupIntents", "Tôi muốn…")
          : t("v2.universalSearch.groupMenu", "Menu");

  return (
    <div
      role="presentation"
      className="px-3 pt-2 pb-1"
      data-testid={`search-group-${section}`}
    >
      <V2Text
        as="span"
        variant="caption"
        className="text-[10px] uppercase tracking-wider font-semibold text-muted-fg"
      >
        {label}
      </V2Text>
    </div>
  );
};
