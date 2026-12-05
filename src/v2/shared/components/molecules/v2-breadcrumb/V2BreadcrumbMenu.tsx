import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2TopNavLabel } from "@/v2/shared/types";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components/atoms";
import { V2Popover } from "../v2-popover";
import { V2TopNavMegaMenu } from "../v2-top-nav-mega-menu";
import { V2BreadcrumbCascade } from "./V2BreadcrumbCascade";
import type { V2BreadcrumbMenuProps } from "./V2Breadcrumb.type";

/**
 * Một cấp breadcrumb bấm được: mở popover các mục ngang hàng với cấp đó; cấp có
 * mục con thì hiện hai cột.
 */
export const V2BreadcrumbMenu: React.FC<V2BreadcrumbMenuProps> = ({
  label,
  menu,
  isCurrent = false,
  icon,
}) => {
  const [open, setOpen] = React.useState(false);
  const { t } = useV2Translation();
  const hasGroups = menu.section.items.some((item) => item.children?.length);
  const isCascade = menu.section.items.some(
    (item) => item.id === menu.activeId && item.children?.length,
  );
  const title =
    formatV2TopNavLabel(menu.section.label) ||
    (isCascade ? t("v2.topNav.sections", "Phân hệ") : label);

  return (
    <V2Popover
      open={open}
      onOpenChange={setOpen}
      align="start"
      arrow={false}
      glass={false}
      title={
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          className="block md:px-4 md:pt-3"
        >
          {title}
        </V2Text>
      }
      hideCloseButton
      className={cn(
        "max-w-[94vw] overflow-hidden border border-border bg-surface p-0 shadow-xl",
        hasGroups ? "w-[min(94vw,48rem)]" : "w-[min(94vw,36rem)]",
      )}
      content={
        isCascade ? (
          <V2BreadcrumbCascade menu={menu} onClose={() => setOpen(false)} />
        ) : (
          <V2TopNavMegaMenu
            section={menu.section}
            hideAside
            activeId={menu.activeId}
            onNavigate={menu.onNavigate}
            onClose={() => setOpen(false)}
            className="static max-h-[65vh] [&>div]:py-2 [&>div]:sm:py-3 [&>div]:lg:px-4 border-0 bg-transparent shadow-none dark:shadow-none backdrop-blur-none"
          />
        )
      }
      trigger={
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          title={label}
          aria-current={isCurrent ? "page" : undefined}
          className={cn(
            "h-auto min-w-0 p-0 gap-1 text-xs hover:bg-transparent hover:text-foreground dark:hover:text-zinc-100",
            isCurrent
              ? "font-semibold text-foreground dark:text-zinc-100"
              : "font-normal text-muted-fg dark:text-zinc-400",
          )}
        >
          {icon}
          <V2Text
            as="span"
            variant="body-sm"
            truncate
            className="text-inherit text-xs"
          >
            {label}
          </V2Text>
          {isCurrent && (
            <V2Icon
              icon={ChevronDown}
              size={12}
              className="shrink-0 opacity-60"
            />
          )}
        </V2Button>
      }
    />
  );
};
V2BreadcrumbMenu.displayName = "V2BreadcrumbMenu";
