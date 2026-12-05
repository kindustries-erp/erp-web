import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2TopNavLabel, type V2NavItem } from "@/v2/shared/types";
import {
  V2Button,
  V2Text,
  V2Icon,
  ArrowRight,
} from "@/v2/shared/components/atoms";
import {
  V2TopNavMegaMenuVariant,
  type V2TopNavMegaMenuProps,
} from "./V2TopNavMegaMenu.type";
import {
  MegaMenuLeafItem,
  MegaMenuGroupCard,
  getFirstMegaMenuLeaf,
  resolveMegaMenuGridVariant,
} from "./V2TopNavMegaMenu.parts";

export const V2TopNavMegaMenu: React.FC<V2TopNavMegaMenuProps> = ({
  section,
  overflowSections,
  activeId,
  variant = V2TopNavMegaMenuVariant.AUTO,
  seamless = true,
  onNavigate,
  onItemContextMenu,
  onClose,
  className,
  hideAside = false,
}) => {
  const { t } = useV2Translation();
  const isOverflow = Boolean(overflowSections && overflowSections.length > 0);
  if (!section && !isOverflow) return null;

  const title = isOverflow
    ? t("v2.topNav.more", "Thêm phân hệ")
    : formatV2TopNavLabel(section?.label);
  const firstLeaf = section ? getFirstMegaMenuLeaf(section.items) : undefined;
  const directItems = section
    ? section.items.filter((it) => !it.children || it.children.length === 0)
    : [];
  const groupItems = section
    ? section.items.filter((it) => it.children && it.children.length > 0)
    : [];
  const resolvedGridVariant = resolveMegaMenuGridVariant(
    variant,
    isOverflow ? (overflowSections?.length ?? 0) : directItems.length,
  );
  const directGridClass =
    resolvedGridVariant === V2TopNavMegaMenuVariant.COMPACT
      ? "grid grid-cols-1 sm:grid-cols-2 max-w-2xl gap-x-4 gap-y-0.5"
      : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl gap-x-4 gap-y-0.5";

  const handleSelect = (item: V2NavItem) => {
    onNavigate?.(item);
    onClose?.();
  };

  return (
    <div
      data-testid="v2-top-nav-mega-menu"
      role="region"
      aria-label={title}
      className={cn(
        "absolute left-0 right-0 top-full z-50 border-b border-[color:var(--popup-border,var(--border))] bg-[color:var(--popup-bg,var(--surface))] text-foreground shadow-[0_16px_32px_-4px_rgba(15,23,42,0.14),0_6px_14px_-2px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_40px_-4px_rgba(0,0,0,0.65)] backdrop-blur-xl rounded-none max-h-[calc(100vh-4.5rem)] overflow-y-auto",
        seamless ? "border-x-0" : "border-x",
        className,
      )}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col lg:flex-row gap-6 lg:gap-8">
        <div
          className={cn(
            "hidden w-64 shrink-0 flex-col justify-between gap-4 pr-6 border-r border-[color:var(--item-border,var(--border))]",
            !hideAside && "lg:flex",
          )}
        >
          <div className="space-y-2">
            <V2Text
              as="h3"
              variant="h4"
              weight="semibold"
              className="text-lg leading-snug tracking-tight"
            >
              {title}
            </V2Text>
            <V2Text
              variant="body-sm"
              color="muted"
              className="block text-[13px] leading-relaxed"
            >
              {isOverflow
                ? t("v2.topNav.overflowHint", "Các phân hệ khác trong hệ thống")
                : t(
                    "v2.topNav.sectionHint",
                    "Truy cập nhanh các nghiệp vụ thuộc phân hệ",
                  )}
            </V2Text>
          </div>
          {firstLeaf && (
            <V2Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSelect(firstLeaf)}
              className="self-start gap-1.5"
              rightIcon={<V2Icon icon={ArrowRight} size={15} />}
            >
              <V2Text
                as="span"
                variant="body-sm"
                className="text-[13px] text-inherit font-medium"
              >
                {t("v2.topNav.openSection", "Mở phân hệ")}
              </V2Text>
            </V2Button>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {isOverflow ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {overflowSections!.map((sec) => (
                <MegaMenuGroupCard
                  key={sec.id}
                  title={sec.label}
                  items={sec.items.flatMap((it) =>
                    it.children?.length ? it.children : [it],
                  )}
                  activeId={activeId}
                  onSelect={handleSelect}
                  onContextMenu={onItemContextMenu}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {directItems.length > 0 && (
                <div className={directGridClass}>
                  {directItems.map((it) => (
                    <MegaMenuLeafItem
                      key={it.id}
                      item={it}
                      isActive={activeId === it.id}
                      onSelect={handleSelect}
                      onContextMenu={onItemContextMenu}
                    />
                  ))}
                </div>
              )}
              {groupItems.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                  {groupItems.map((group) => (
                    <MegaMenuGroupCard
                      key={group.id}
                      title={group.label}
                      items={group.children ?? []}
                      activeId={activeId}
                      onSelect={handleSelect}
                      onContextMenu={onItemContextMenu}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

V2TopNavMegaMenu.displayName = "V2TopNavMegaMenu";
