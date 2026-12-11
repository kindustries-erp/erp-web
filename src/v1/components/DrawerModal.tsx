import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils";
import { useT } from "@/core/i18n";
import { X, ChevronDown, Minus, PictureInPicture2 } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { ConfirmModal } from "./ConfirmModal";
import { useV2DrawerSlot } from "@/v2/shared/context/V2DrawerSlotContext";
import {
  useV2MiniViewStore,
  type MiniViewDrawerConfig,
} from "@/v2/shared/stores/useV2MiniViewStore";
import { V2DrawerResizeHandle } from "@/v2/shared/components/atoms/v2-drawer-resize-handle";
import { useDrawerResize } from "@/v2/shared/components/organisms/v2-standard-drawer/hooks/useDrawerResize";
import { useDrawerDockSync } from "@/v2/shared/components/organisms/v2-standard-drawer/hooks/useDrawerDockSync";

// ── Types ──────────────────────────────────────────────────────────────────

export interface DrawerAction {
  label: string;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
  loading?: boolean;
  /** When 'left', button is pushed to the left side of the footer */
  align?: "left" | "right";
  /** Visual variant — 'outline' renders a distinct outlined style */
  variant?: "danger" | "outline" | "secondary" | "ghost" | "link";
  type?: "button" | "submit" | "reset";
}

export const DEFAULT_STACK_OFFSET = -2;

let drawerStackSeq = 0;
let v1PinFrontSeq = 0;
const drawerStackOrder = new Map<number, number>();

export interface DrawerModalProps {
  /** Controls open/close */
  open: boolean;
  onClose: () => void;

  /** Header */
  icon?: React.ReactNode;
  title?: React.ReactNode;
  /** Inline element rendered right after the title text (e.g. status badge) */
  titleExtra?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Extra element rendered to the right of title+subtitle, before the × button */
  headerExtra?: React.ReactNode;

  /** Footer action buttons */
  actions?: DrawerAction[];
  /** Custom element on left side of footer (e.g. status indicator, delete button) */
  footerLeft?: React.ReactNode;

  /** Width / style overrides */
  panelClassName?: string;
  bodyClassName?: string;

  /** Confirm prompt before closing when form is dirty */
  confirmOnClose?: boolean;

  /** Disable open/close slide transition */
  noAnimation?: boolean;

  /**
   * Override stacking offset percentage (default: auto -2% per deeper drawer).
   * Set 0 to disable stacking shift.
   */
  stackOffset?: number;

  /** Custom z-index (default: 400) */
  zIndex?: number;

  /** Định danh ổn định để nhớ độ rộng kéo giãn trong phiên */
  drawerId?: string;
  /** Bật nút thu nhỏ vào góc dưới phải (mặc định true) */
  enableMinimize?: boolean;
  /** Bật nút ghim không khóa trang nền (mặc định true) */
  enablePin?: boolean;
  /** Bật kéo mép trái đổi chiều rộng (mặc định true) */
  enableResize?: boolean;
  /** Callback khi user bấm phóng to từ nút nổi thu nhỏ */
  onRestoreMaximize?: () => void;
  /** Bật nút chuyển sang Mini View (chỉ view, không gọi API nặng) */
  enableMiniView?: boolean;
  miniView?: MiniViewDrawerConfig;

  children: React.ReactNode;
}

// ── Btn helper ─────────────────────────────────────────────────────────────

function Btn({ action }: { action: DrawerAction }) {
  const variant = action.primary
    ? "primary"
    : action.variant
      ? action.variant
      : "secondary";

  return (
    <Button
      type={action.type || "button"}
      variant={variant}
      size="sm"
      disabled={action.disabled || action.loading}
      onClick={action.onClick}
      className="h-7 px-2.5 py-1 text-xs rounded-md"
    >
      {action.loading ? (
        <>
          <svg
            className="animate-spin w-3 h-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
          {action.label}
        </>
      ) : (
        action.label
      )}
    </Button>
  );
}

// ── DrawerModal ────────────────────────────────────────────────────────────

export function DrawerModal({
  open,
  onClose,
  icon,
  title,
  titleExtra,
  subtitle,
  headerExtra,
  actions,
  footerLeft,
  panelClassName,
  bodyClassName,
  confirmOnClose = false,
  noAnimation = false,
  stackOffset,
  zIndex = 400,
  drawerId,
  enableMinimize = false,
  enableResize = true,
  onRestoreMaximize,
  enableMiniView,
  miniView,
  children,
}: DrawerModalProps) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [pinFrontBoost, setPinFrontBoost] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isScrolledTop, setIsScrolledTop] = useState(false);
  const [isScrolledBottom, setIsScrolledBottom] = useState(false);

  const checkScrollState = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const hasScroll = el.scrollHeight > el.clientHeight;
    setIsScrolledTop(el.scrollTop > 0);
    setIsScrolledBottom(
      hasScroll && el.scrollTop + el.clientHeight < el.scrollHeight - 1,
    );
  }, []);

  useEffect(() => {
    if (!open) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    checkScrollState();
    el.addEventListener("scroll", checkScrollState, { passive: true });
    const ro = new ResizeObserver(checkScrollState);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", checkScrollState);
      ro.disconnect();
    };
  }, [open, checkScrollState]);

  // Mount/unmount lifecycle for CSS transitions
  useEffect(() => {
    if (open) {
      setMounted(true);
      if (noAnimation) {
        setVisible(true);
      } else {
        // Double RAF ensures browser has painted mounted DOM before transition starts
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setVisible(true);
          });
        });
      }
    } else {
      setVisible(false);
      if (noAnimation) {
        setMounted(false);
      } else {
        // Wait for exit animation before unmounting
        const timer = setTimeout(() => setMounted(false), 280);
        return () => clearTimeout(timer);
      }
    }
  }, [open, noAnimation]);

  const [instanceId] = useState(() => {
    drawerStackSeq += 1;
    return drawerStackSeq;
  });

  useEffect(() => {
    if (open && !drawerStackOrder.has(instanceId)) {
      drawerStackOrder.set(instanceId, drawerStackOrder.size + 1);
    }
    if (!open && drawerStackOrder.has(instanceId)) {
      drawerStackOrder.delete(instanceId);
    }
    return () => {
      drawerStackOrder.delete(instanceId);
    };
  }, [instanceId, open]);

  const order = drawerStackOrder.get(instanceId) || 1;

  const computedStackOffset = useMemo(() => {
    if (stackOffset !== undefined) return stackOffset;
    if (order <= 1) return 0;
    return (order - 1) * DEFAULT_STACK_OFFSET;
  }, [order, stackOffset]);

  const effectiveZIndex = useMemo(() => {
    return (zIndex || 400) + (order - 1) * 50;
  }, [zIndex, order]);

  const requestClose = useCallback(() => {
    if (confirmOnClose) setShowConfirm(true);
    else onClose();
  }, [confirmOnClose, onClose]);

  const isFullscreenPanel = Boolean(
    panelClassName?.includes("fullscreen-drawer"),
  );
  const resize = useDrawerResize({
    drawerId,
    enabled: enableResize && open && !isMinimized,
    isFullscreen: isFullscreenPanel,
  });

  const slotKey = useV2DrawerSlot();
  const dockEntryId = slotKey
    ? `v1:${slotKey}::${instanceId}`
    : `v1:${drawerId ?? "drawer"}:${instanceId}`;

  useDrawerDockSync({
    id: dockEntryId,
    open,
    title: typeof title === "string" ? title : "Ngăn kéo",
    subtitle: typeof subtitle === "string" ? subtitle : undefined,
    source: "v1",
    isMinimized,
    isPinned,
    isFullscreen: isFullscreenPanel,
    customWidthPx: resize.widthPx,
    restore: (maximize) => {
      setIsMinimized(false);
      if (maximize) onRestoreMaximize?.();
    },
    close: requestClose,
    togglePin: () => setIsPinned((prev) => !prev),
  });

  // Close on Escape. Bỏ qua khi drawer đang ghim/thu nhỏ hoặc có drawer V2 đang mở chồng lên
  useEffect(() => {
    if (!open || isMinimized || isPinned) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (
        document.querySelector(
          "[data-v2-standard-drawer]:not([data-v2-drawer-minimized='true'])",
        )
      ) {
        return;
      }
      requestClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, isMinimized, isPinned, requestClose]);

  // Don't render portal when not mounted (no DOM footprint when closed)
  if (!mounted) return null;

  return createPortal(
    <div
      className={cn(
        "slide-panel-overlay",
        visible && "open",
        isPinned && "pinned",
        isMinimized && "!hidden",
      )}
      style={{
        zIndex: effectiveZIndex + (isPinned ? pinFrontBoost : 0),
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isPinned) requestClose();
      }}
    >
      <div
        onPointerDown={() => {
          if (isPinned) {
            v1PinFrontSeq += 1;
            setPinFrontBoost(v1PinFrontSeq);
          }
        }}
        className={cn(
          "slide-panel min-h-0 min-[1024px]:min-w-[380px] flex flex-col",
          panelClassName,
        )}
        style={{
          ...(open && computedStackOffset !== 0 && !isFullscreenPanel
            ? { transform: `translateX(${computedStackOffset}%)` }
            : {}),
          ...(!isFullscreenPanel && resize.widthPx !== null
            ? {
                width: `${resize.widthPx}px`,
                maxWidth: "calc(100vw - 48px)",
              }
            : {}),
          ...(resize.isResizing ? { transition: "none" } : {}),
        }}
      >
        {enableResize && !isFullscreenPanel && (
          <V2DrawerResizeHandle
            isResizing={resize.isResizing}
            onPointerDown={resize.handlePointerDown}
            onDoubleClick={resize.handleDoubleClick}
            ariaLabel={t(
              "v2.drawer.resizeHandle",
              "Kéo để đổi chiều rộng (nhấp đúp để đặt lại)",
            )}
          />
        )}
        {/* ── Fixed Header at Top of Panel ── */}
        <div
          className={cn(
            "z-40 px-3 sm:px-4 min-h-[44px] py-1.5 border-b border-border/80 table-header-glass flex items-center gap-2 sm:gap-2.5 flex-shrink-0 transition-shadow duration-200",
            isScrolledTop
              ? "shadow-[0_4px_16px_-4px_rgba(15,23,42,0.08),0_2px_4px_-2px_rgba(15,23,42,0.04)]"
              : "shadow-none",
          )}
          style={{
            backgroundColor: isScrolledTop
              ? "var(--drawer-header-scrolled-bg, rgba(246, 248, 252, 0.90))"
              : "var(--drawer-header-bg, rgba(246, 248, 252, 0.75))",
          }}
        >
          {icon && (
            <div className="w-6 h-6 bg-[color:var(--muted)] rounded-md flex items-center justify-center flex-shrink-0 text-[color:var(--muted-fg)]">
              {icon}
            </div>
          )}
          <div className="flex-1 min-w-0 flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {title ? (
              <span className="text-sm font-semibold text-foreground leading-tight">
                {title}
              </span>
            ) : null}
            {titleExtra && (
              <div className="inline-flex items-center shrink-0">
                {titleExtra}
              </div>
            )}
            {subtitle && (
              <div className="w-full text-[11px] text-[color:var(--muted-fg)] truncate leading-tight">
                {subtitle}
              </div>
            )}
          </div>
          {headerExtra}
          {enableMinimize && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsMinimized(true)}
              aria-label={t("v2.drawer.minimize", "Thu nhỏ vào góc dưới phải")}
              title={t("v2.drawer.minimize", "Thu nhỏ vào góc dưới phải")}
              className="text-[color:var(--faint)] hover:text-foreground h-7 w-7 sm:h-6 sm:w-6 p-0 flex items-center justify-center"
            >
              <Minus className="w-3.5 h-3.5" />
            </Button>
          )}
          {(enableMiniView ?? Boolean(miniView)) && !confirmOnClose && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                useV2MiniViewStore.getState().openMiniView({
                  docType: miniView?.docType ?? "generic",
                  recordId: miniView?.recordId ?? (drawerId || "drawer"),
                  title:
                    miniView?.title ??
                    (typeof title === "string" ? title : "Chứng từ"),
                  subtitle:
                    miniView?.subtitle ??
                    (typeof subtitle === "string" ? subtitle : undefined),
                  statusLabel: miniView?.statusLabel,
                  isPinned: miniView?.isPinned ?? false,
                  snapshot: miniView?.snapshot,
                  tabs: miniView?.tabs,
                  extraProps: miniView?.extraProps,
                  renderStats: miniView?.renderStats,
                  renderPopover: miniView?.renderPopover,
                  statsLayout: miniView?.statsLayout,
                  onOpenFull: miniView?.onOpenFull,
                });
                onClose();
              }}
              aria-label={t("v2.miniView.openFromDrawer", "Thu sang Mini View")}
              title={t("v2.miniView.openFromDrawer", "Thu sang Mini View")}
              className="text-[color:var(--faint)] hover:text-foreground h-7 w-7 sm:h-6 sm:w-6 p-0 flex items-center justify-center"
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={requestClose}
            aria-label={t("common.close", "Đóng")}
            className="text-[color:var(--faint)] h-7 w-7 sm:h-6 sm:w-6 min-w-[28px] min-h-[28px] sm:min-w-0 sm:min-h-0 p-0 flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* ── Scrollable Body Container (Takes remaining height, scrolls cleanly) ── */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col min-h-0 relative"
        >
          <div
            className={cn(
              "flex flex-1 flex-col min-h-0 p-3 sm:p-4 md:p-[18px]",
              bodyClassName,
            )}
          >
            {children}
          </div>
        </div>

        {/* ── Fixed Footer at Bottom of Slide Panel (Always cleanly at bottom) ── */}
        {(footerLeft || (actions && actions.length > 0)) && (
          <div
            className={cn(
              "z-20 mt-auto px-3 sm:px-5 min-h-[44px] py-1.5 border-t border-border/80 table-footer-glass flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 flex-shrink-0 transition-shadow duration-200",
              isScrolledBottom
                ? "shadow-[0_-4px_16px_-4px_rgba(15,23,42,0.08),0_-2px_4px_-2px_rgba(15,23,42,0.04)]"
                : "shadow-none",
            )}
            style={{
              backgroundColor: isScrolledBottom
                ? "var(--drawer-footer-scrolled-bg, rgba(246, 248, 252, 0.90))"
                : "var(--drawer-footer-bg, rgba(246, 248, 252, 0.75))",
              paddingBottom:
                "max(0.375rem, env(safe-area-inset-bottom, 0.375rem))",
            }}
          >
            {/* Left-aligned actions or custom footerLeft */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap flex-1 min-w-0">
              {footerLeft}
              {actions
                ?.filter((a) => a.align === "left")
                .map((a) => (
                  <Btn key={a.label} action={a} />
                ))}
            </div>
            {/* Right-aligned actions (default) */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap ml-auto">
              {actions
                ?.filter((a) => a.align !== "left")
                .map((a) => (
                  <Btn key={a.label} action={a} />
                ))}
            </div>
          </div>
        )}

        {/* ── Confirm-before-close overlay ── */}
        <ConfirmModal
          open={showConfirm}
          title={t("voucher.drawer.closeConfirmTitle")}
          message={t("voucher.drawer.closeConfirmDesc")}
          confirmLabel={t("voucher.drawer.closeConfirmBtn")}
          cancelLabel={t("voucher.drawer.continueEdit")}
          onConfirm={() => {
            setShowConfirm(false);
            onClose();
          }}
          onCancel={() => setShowConfirm(false)}
          danger={true}
          zIndex={zIndex + 100}
        />
      </div>
    </div>,
    document.body,
  );
}

// ── Section / Row helpers (re-exported for use inside drawers) ─────────────

export interface DrawerSectionProps {
  title?: React.ReactNode;
  titleExtra?: React.ReactNode;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onToggleCollapse?: () => void;
  fitViewportHeight?: boolean;
  peekRelatedDeck?: boolean;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  /** When true, omits the section header bar (title, collapsible chevron, and titleExtra) */
  hideHeader?: boolean;
  /** Alias for hideHeader */
  hideTitle?: boolean;
}

export function DrawerSection({
  title,
  titleExtra,
  collapsible = true,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onToggleCollapse,
  fitViewportHeight,
  peekRelatedDeck,
  children,
  className,
  bodyClassName,
  hideHeader = false,
  hideTitle = false,
}: DrawerSectionProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

  const handleToggle = () => {
    if (collapsible) {
      if (onToggleCollapse) {
        onToggleCollapse();
      } else {
        setInternalCollapsed((prev) => !prev);
      }
    }
  };

  const isFitHeight = fitViewportHeight || peekRelatedDeck;
  const heightClass = peekRelatedDeck
    ? "max-h-none lg:max-h-[calc(100vh-260px)]"
    : isFitHeight
      ? "max-h-none lg:max-h-[calc(100vh-210px)]"
      : undefined;

  const shouldHideHeader =
    hideHeader || hideTitle || (!title && !titleExtra && !collapsible);

  return (
    <div
      className={cn(
        "mb-3 rounded-xl border border-border/80 dark:border-white/[0.06] p-2.5 sm:p-3 shadow-[0_2px_8px_-1px_rgba(0,0,0,0.06),0_1px_4px_-1px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.03)_inset] transition-all duration-200",
        isFitHeight && !isCollapsed && cn("flex flex-col", heightClass),
        className,
        isCollapsed && "!h-auto !flex-none !min-h-0 !flex-initial",
      )}
      style={{
        background: "var(--drawer-section-bg, rgba(255,255,255,0.65))",
        backdropFilter: "blur(12px) saturate(180%)",
        WebkitBackdropFilter: "blur(12px) saturate(180%)",
      }}
    >
      {!shouldHideHeader && (
        <div
          className={cn(
            "text-[11px] font-bold text-foreground/80 dark:text-zinc-200 uppercase tracking-[0.06em] pb-[6px] border-b border-border dark:border-white/[0.06] flex justify-between items-center flex-shrink-0",
            !isCollapsed && "mb-[10px]",
          )}
        >
          <div className="flex items-center gap-1.5 sm:gap-2">
            {collapsible && (
              <button
                type="button"
                aria-label={isCollapsed ? "Mở rộng" : "Thu gọn"}
                onClick={handleToggle}
                className="p-1 -ml-1 sm:p-0.5 sm:-ml-0.5 min-w-[28px] min-h-[28px] rounded hover:bg-surface-hover text-muted-foreground hover:text-foreground transition-colors cursor-pointer inline-flex items-center justify-center focus-visible:outline-none"
              >
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-200",
                    isCollapsed ? "-rotate-90" : "rotate-0",
                  )}
                />
              </button>
            )}
            <span>{title}</span>
          </div>
          {titleExtra && (
            <div className="text-foreground normal-case font-semibold text-sm">
              {titleExtra}
            </div>
          )}
        </div>
      )}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
          isCollapsed
            ? "grid-rows-[0fr] opacity-0 pointer-events-none"
            : "grid-rows-[1fr] opacity-100",
          isFitHeight && !isCollapsed && "flex-1 flex flex-col min-h-0",
        )}
      >
        <div
          className={cn(
            "overflow-hidden min-h-0",
            isFitHeight && !isCollapsed && "flex-1 overflow-y-auto pr-1",
            !isCollapsed && bodyClassName,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function DrawerRow({
  label,
  value,
  cls = "",
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  cls?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start py-[7px] border-b border-[color:var(--border-light)] text-xs last:border-b-0 gap-0.5 sm:gap-3">
      <span className="text-[color:var(--muted-fg)] shrink-0">{label}</span>
      <span
        className={cn(
          "text-foreground font-medium text-left sm:text-right min-w-0 break-words",
          cls,
        )}
      >
        {value ?? "—"}
      </span>
    </div>
  );
}

export function DrawerField({
  label,
  required,
  labelExtra,
  children,
}: {
  label: React.ReactNode;
  required?: boolean;
  /** Optional node rendered at the right side of the label row (e.g. action buttons) */
  labelExtra?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-[10px]">
      <div className="text-[11px] font-medium text-[color:var(--muted-fg)] mb-1 flex items-center gap-[3px]">
        <span className="flex items-center gap-[3px] flex-1 min-w-0">
          {label}
          {required && <span className="text-[#e24b4a]">*</span>}
        </span>
        {labelExtra}
      </div>
      {children}
    </div>
  );
}

export const inputCls =
  "w-full text-xs text-foreground bg-[color:var(--muted)] border border-[color:var(--border)] rounded-lg px-3 py-2 outline-none focus:border-primary transition-colors";

export const selectCls =
  "form-select w-full text-xs text-foreground bg-[color:var(--muted)] border border-[color:var(--border)] rounded-lg px-3 py-2 outline-none focus:border-primary transition-colors";
