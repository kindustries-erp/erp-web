import * as React from "react";
import { ArrowUpRight, Clock } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface HomeRecentItem {
  id: string;
  label: string;
  onOpen: () => void;
}

export interface HomeRecentStripProps {
  items: HomeRecentItem[];
}

export const HomeRecentStrip: React.FC<HomeRecentStripProps> = ({ items }) => {
  const { t } = useV2Translation();

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        <V2Text as="span" variant="caption" color="muted" weight="medium">
          {t("v2.home.recentLabel", "Đang mở gần đây:")}
        </V2Text>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {items.map((item) => (
          <V2Button
            key={item.id}
            type="button"
            variant="outline"
            size="xs"
            className="h-7 rounded-full border-border/70 bg-surface px-2.5 text-xs hover:border-border-hover hover:bg-surface-hover dark:border-white/[0.06]"
            rightIcon={
              <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
            }
            onClick={item.onOpen}
          >
            {item.label}
          </V2Button>
        ))}
      </div>
    </div>
  );
};
